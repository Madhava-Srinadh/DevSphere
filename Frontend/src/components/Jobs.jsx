// src/components/Jobs.jsx
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { setJobs } from "../utils/jobSlice";

const Jobs = () => {
  const dispatch = useDispatch();
  const user = useSelector((store) => store.user);
  const jobs = useSelector((store) => store.jobs);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch recommended jobs on mount
    const fetchRecommendedJobs = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${BASE_URL}/recommended`, {
          withCredentials: true,
        });
        dispatch(setJobs(response.data));
      } catch (err) {
        console.error("Error fetching jobs:", err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchRecommendedJobs();
  }, [user, dispatch]);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${BASE_URL}/search?query=${encodeURIComponent(searchQuery)}`, {
        withCredentials: true,
      });
      dispatch(setJobs(response.data));
    } catch (err) {
      console.error("Error searching jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Find Jobs</h1>
      <div className="mb-6">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search jobs (e.g., 'software engineer in New York')"
          className="input input-bordered w-full max-w-md mr-2"
        />
        <button
          onClick={handleSearch}
          className="btn btn-primary bg-blue-600 text-white hover:bg-blue-700"
        >
          Search
        </button>
      </div>
      {loading ? (
        <div className="text-center text-gray-600">Loading jobs...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <div key={job._id} className="card bg-white shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800">{job.title}</h2>
              <p className="text-gray-600">{job.company} - {job.location}</p>
              <p className="text-gray-500 text-sm mt-2">{job.description.substring(0, 150)}...</p>
              <p className="text-gray-500 text-sm">Skills: {job.skills.join(", ")}</p>
              <p className="text-gray-500 text-sm">Type: {job.jobType}</p>
              {job.salary && <p className="text-gray-500 text-sm">Salary: {job.salary}</p>}
              <a
                href={job.jobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-primary mt-4 bg-blue-600 text-white hover:bg-blue-700"
              >
                Apply Now
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Jobs;