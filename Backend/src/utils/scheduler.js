const { spawn } = require("child_process");
const path = require("path");

const scheduleJobs = () => {
  const scheduleJob = () => {
    console.log("Running job API fetcher...");
    const pythonExecutable = path.join(
      process.cwd(),
      "backend_venv",
      "Scripts",
      "python.exe"
    );
    const pythonScriptPath = path.join(__dirname, "jobFetcherApi.py");

    console.log(`Python executable: ${pythonExecutable}`);
    console.log(`Script path: ${pythonScriptPath}`);

    const pythonProcess = spawn(pythonExecutable, [pythonScriptPath], {
      env: {
        ...process.env,
        DB_CONNECTION_SECRET: process.env.DB_CONNECTION_SECRET,
        ADZUNA_APP_ID: process.env.ADZUNA_APP_ID,
        ADZUNA_APP_KEY: process.env.ADZUNA_APP_KEY,
      },
    });

    pythonProcess.stdout.on("data", (data) => {
      console.log(`Fetcher output: ${data.toString()}`);
    });

    pythonProcess.stderr.on("data", (data) => {
      console.error(`Fetcher error: ${data.toString()}`);
    });

    pythonProcess.on("close", (code) => {
      console.log(`Fetcher exited with code ${code}`);
    });
  };

  scheduleJob();
  setInterval(scheduleJob, 24 * 60 * 60 * 1000);
};

module.exports = { scheduleJobs };
