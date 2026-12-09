/**
 * Analysis Controller
 * Gateway handler that validates incoming requests, forwards AI analysis
 * to the Python FastAPI backend service, and persists analyses & saved ideas in MongoDB.
 */

const mongoose = require("mongoose");
const Analysis = require("../models/Analysis");
const { isDbConnected } = require("../config/db");

const getFastApiBaseUrl = () => {
  return (
    process.env.FASTAPI_BASE_URL ||
    process.env.AI_SERVICE_URL ||
    "http://127.0.0.1:8000"
  ).replace(/\/+$/, "");
};

const getFastApiTimeout = () => {
  return parseInt(process.env.FASTAPI_TIMEOUT_MS || "120000", 10);
};

const truncateTitle = (text = "", max = 60) => {
  const trimmed = String(text).trim();
  return trimmed.length > max ? `${trimmed.slice(0, max - 1)}…` : trimmed;
};

const formatDisplayDate = (value) => {
  const d = value ? new Date(value) : new Date();
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const toFrontendAnalysisItem = (doc, { savedView = false } = {}) => {
  const id = doc._id.toString();
  const resultData =
    doc.resultData && typeof doc.resultData === "object"
      ? { ...doc.resultData, _id: id }
      : {};

  return {
    id,
    _id: id,
    title: doc.title,
    problemStatement: doc.problemStatement,
    mySolution: doc.mySolution || "",
    icon: savedView ? "bookmark" : doc.icon || "sparkles",
    iconBg: savedView
      ? "bg-[var(--success-bg)] text-[var(--success-text)]"
      : doc.iconBg || "bg-[var(--icon-tile)] text-[var(--ink)]",
    result:
      doc.resultBadge ||
      String(doc.overallResult || "").toUpperCase(),
    date: formatDisplayDate(savedView ? doc.savedAt || doc.createdAt : doc.createdAt),
    isSaved: Boolean(doc.isSaved),
    resultData,
  };
};

const analyzeProblem = async (req, res) => {
  try {
    const { ProblemStatement, MySolution } = req.body || {};

    // 1. Validate user input
    if (!ProblemStatement || typeof ProblemStatement !== "string" || !ProblemStatement.trim()) {
      return res.status(400).json({
        error: "ProblemStatement is required",
      });
    }

    const payload = {
      ProblemStatement: ProblemStatement.trim(),
      MySolution: typeof MySolution === "string" ? MySolution.trim() : "",
    };

    const fastApiBaseUrl = getFastApiBaseUrl();
    const timeoutMs = getFastApiTimeout();
    const targetUrl = `${fastApiBaseUrl}/api/analysis`;

    let response;
    try {
      response = await fetch(targetUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (fetchError) {
      if (fetchError.name === "TimeoutError") {
        console.error(`AI service timeout after ${timeoutMs}ms`);
        return res.status(504).json({
          error: "Gateway Timeout",
          message: "The AI analysis service timed out. Please try again.",
        });
      }

      console.error("Failed to connect to FastAPI AI backend:", fetchError.message);
      return res.status(502).json({
        error: "Bad Gateway",
        message: "Unable to connect to the AI analysis service. Please ensure the FastAPI backend is running.",
      });
    }

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: await response.text() };
      }

      console.error(`FastAPI returned HTTP ${response.status}:`, errorData);
      return res.status(response.status).json({
        error: "AI analysis failed",
        message: errorData?.detail || errorData?.message || "An error occurred during AI analysis",
      });
    }

    let result;
    try {
      result = await response.json();
    } catch (parseError) {
      console.error("Failed to parse response from FastAPI:", parseError.message);
      return res.status(502).json({
        error: "Bad Gateway",
        message: "Received invalid JSON from the AI analysis service.",
      });
    }

    // Persist analysis to MongoDB when connected
    if (isDbConnected()) {
      try {
        const overallResult = result.overallResult || "No Similar Solution";
        const savedDoc = await Analysis.create({
          title: truncateTitle(payload.ProblemStatement),
          problemStatement: payload.ProblemStatement,
          mySolution: payload.MySolution,
          overallResult,
          resultBadge: String(overallResult).toUpperCase(),
          icon: "sparkles",
          iconBg: "bg-[var(--icon-tile)] text-[var(--ink)]",
          isSaved: false,
          resultData: result,
        });
        result._id = savedDoc._id.toString();
      } catch (dbError) {
        console.error("[MongoDB] Failed to persist analysis:", dbError.message);
      }
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error("Unexpected error in analysis controller:", error.message);
    return res.status(500).json({
      error: "Internal Server Error",
      message: error.message,
    });
  }
};

const getAnalyses = async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.status(200).json({ connected: false, items: [] });
    }

    const docs = await Analysis.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const items = docs.map((doc) => toFrontendAnalysisItem(doc));
    return res.status(200).json({ connected: true, items });
  } catch (error) {
    console.error("[MongoDB] Failed to fetch analyses:", error.message);
    return res.status(500).json({
      error: "Database Error",
      message: "Could not retrieve analyses.",
    });
  }
};

const getSavedIdeas = async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.status(200).json({ connected: false, items: [] });
    }

    const docs = await Analysis.find({ isSaved: true })
      .sort({ savedAt: -1, createdAt: -1 })
      .limit(100)
      .lean();

    const items = docs.map((doc) => toFrontendAnalysisItem(doc, { savedView: true }));
    return res.status(200).json({ connected: true, items });
  } catch (error) {
    console.error("[MongoDB] Failed to fetch saved ideas:", error.message);
    return res.status(500).json({
      error: "Database Error",
      message: "Could not retrieve saved ideas.",
    });
  }
};

const saveIdea = async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({
        error: "Database unavailable",
        message: "MongoDB is not connected. Configure MONGODB_URI in Backend/.env.",
      });
    }

    const { analysisId, title, problemStatement, mySolution, resultData } = req.body || {};

    let updatedDoc = null;
    if (analysisId && mongoose.Types.ObjectId.isValid(analysisId)) {
      updatedDoc = await Analysis.findByIdAndUpdate(
        analysisId,
        { isSaved: true, savedAt: new Date() },
        { new: true }
      ).lean();
    }

    if (!updatedDoc) {
      const effectiveTitle = truncateTitle(
        title || resultData?.title || problemStatement || "Untitled Analysis"
      );
      if (!effectiveTitle || !resultData) {
        return res.status(400).json({
          error: "Validation Error",
          message: "analysisId or resultData is required to save an idea.",
        });
      }

      const existingByTitle = await Analysis.findOne({ title: effectiveTitle });
      if (existingByTitle) {
        existingByTitle.isSaved = true;
        existingByTitle.savedAt = new Date();
        existingByTitle.resultData = resultData;
        await existingByTitle.save();
        updatedDoc = existingByTitle.toObject();
      } else {
        const overallResult = resultData.overallResult || "No Similar Solution";
        const created = await Analysis.create({
          title: effectiveTitle,
          problemStatement: problemStatement || resultData.title || effectiveTitle,
          mySolution: mySolution || resultData.proposed || "",
          overallResult,
          resultBadge: String(overallResult).toUpperCase(),
          icon: "bookmark",
          iconBg: "bg-[var(--success-bg)] text-[var(--success-text)]",
          isSaved: true,
          savedAt: new Date(),
          resultData,
        });
        updatedDoc = created.toObject();
      }
    }

    return res.status(201).json({
      item: toFrontendAnalysisItem(updatedDoc, { savedView: true }),
    });
  } catch (error) {
    console.error("[MongoDB] Failed to save idea:", error.message);
    return res.status(500).json({
      error: "Database Error",
      message: "Could not save idea to MongoDB.",
    });
  }
};

const unsaveIdea = async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({
        error: "Database unavailable",
        message: "MongoDB is not connected.",
      });
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid analysis ID" });
    }

    const updated = await Analysis.findByIdAndUpdate(
      id,
      { isSaved: false, savedAt: null },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ error: "Analysis not found" });
    }

    return res.status(200).json({
      item: toFrontendAnalysisItem(updated),
    });
  } catch (error) {
    console.error("[MongoDB] Failed to unsave idea:", error.message);
    return res.status(500).json({ error: "Database Error", message: error.message });
  }
};

const deleteAnalysis = async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({
        error: "Database unavailable",
        message: "MongoDB is not connected.",
      });
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid analysis ID" });
    }

    const deleted = await Analysis.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ error: "Analysis not found" });
    }

    return res.status(200).json({ deletedId: id });
  } catch (error) {
    console.error("[MongoDB] Failed to delete analysis:", error.message);
    return res.status(500).json({ error: "Database Error", message: error.message });
  }
};

module.exports = {
  analyzeProblem,
  getAnalyses,
  getSavedIdeas,
  saveIdea,
  unsaveIdea,
  deleteAnalysis,
  getFastApiBaseUrl,
  getFastApiTimeout,
};
