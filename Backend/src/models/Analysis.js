const mongoose = require("mongoose");

const analysisSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    problemStatement: {
      type: String,
      required: true,
      trim: true,
    },
    mySolution: {
      type: String,
      default: "",
      trim: true,
    },
    overallResult: {
      type: String,
      default: "No Similar Solution",
    },
    resultBadge: {
      type: String,
      default: "NO SIMILAR SOLUTION",
    },
    icon: {
      type: String,
      default: "sparkles",
    },
    iconBg: {
      type: String,
      default: "bg-[var(--icon-tile)] text-[var(--ink)]",
    },
    isSaved: {
      type: Boolean,
      default: false,
      index: true,
    },
    savedAt: {
      type: Date,
      default: null,
    },
    resultData: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

analysisSchema.index({ createdAt: -1 });
analysisSchema.index({ isSaved: 1, savedAt: -1 });

module.exports =
  mongoose.models.Analysis || mongoose.model("Analysis", analysisSchema);
