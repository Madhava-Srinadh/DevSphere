const express = require("express");
const router = express.Router();
const { userAuth } = require("../middlewares/auth");
const MongoClient = require("mongodb").MongoClient;
const { recommendJobs } = require("../utils/jobRecommender");

router.get("/recommended", userAuth, async (req, res) => {
  try {
    const userSkills = req.user.skills || [];
    const jobs = await recommendJobs(userSkills);
    res.json(jobs);
  } catch (err) {
    res.status(500).send("ERROR: " + err.message);
  }
});

router.get("/search", userAuth, async (req, res) => {
  try {
    const { query } = req.query;
    const userSkills = req.user.skills || [];
    const jobs = await recommendJobs(userSkills, query);
    res.json(jobs);
  } catch (err) {
    res.status(500).send("ERROR: " + err.message);
  }
});

router.get("/", userAuth, async (req, res) => {
  try {
    const client = new MongoClient(process.env.DB_CONNECTION_SECRET);
    await client.connect();
    const db = client.db("jobs");
    const jobs = await db
      .collection("jobs")
      .find({ expiresAt: { $gte: new Date() } })
      .toArray();
    await client.close();
    res.json(jobs);
  } catch (err) {
    res.status(500).send("ERROR: " + err.message);
  }
});

module.exports = router;
