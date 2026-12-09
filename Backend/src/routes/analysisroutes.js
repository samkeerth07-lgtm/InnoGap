const express = require("express");

const router = express.Router();

const {
  analyzeProblem,
  getAnalyses,
  getSavedIdeas,
  saveIdea,
  unsaveIdea,
  deleteAnalysis,
} = require("../controllers/analysisController");
const {
  rateLimiter,
} = require("../middlewares/rateLimiter");

router.post("/analysis", rateLimiter(), analyzeProblem);
router.get("/analyses", getAnalyses);
router.delete("/analyses/:id", deleteAnalysis);
router.get("/saved-ideas", getSavedIdeas);
router.post("/saved-ideas", saveIdea);
router.delete("/saved-ideas/:id", unsaveIdea);

module.exports = router;
