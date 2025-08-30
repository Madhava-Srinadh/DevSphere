const groq = require("../config/groqcloud");
const MongoClient = require("mongodb").MongoClient;

async function recommendJobs(userSkills, query = null) {
  try {
    const client = new MongoClient(process.env.DB_CONNECTION_SECRET, { useUnifiedTopology: true });
    await client.connect();
    const db = client.db("jobs"); 
    const jobs = await db.collection("jobs").find({ expiresAt: { $gte: new Date() } }).limit(50).toArray();
    await client.close();

    let prompt = `You are a job recommendation assistant. Given a user's skills: ${userSkills.join(
      ", "
    )}, recommend the top 5 most relevant jobs from the following list. Match jobs based on skills and job description. Return a JSON array of job IDs.`;
    if (query) {
      prompt += `\nUser query: "${query}". Filter jobs to align with this query (e.g., job title, location, or type).`;
    }
    prompt += `\nJobs: ${JSON.stringify(
      jobs.map((job) => ({
        id: job._id,
        title: job.title,
        skills: job.skills,
        description: job.description,
        location: job.location,
        jobType: job.jobType,
      }))
    )}`;

    const response = await groq.chat.completions.create({
      model: "mixtral-8x7b-32768",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 500,
    });

    const jobIds = JSON.parse(response.choices[0].message.content);
    return jobs.filter((job) => jobIds.includes(job._id));
  } catch (err) {
    console.error("Recommendation error:", err);
    return [];
  }
}

module.exports = { recommendJobs };