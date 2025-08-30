from dotenv import load_dotenv
import os
import requests
from pymongo import MongoClient
from datetime import datetime, timedelta, timezone

def fetch_jobs():
    # Load .env file
    load_dotenv()
    
    # Adzuna API credentials
    app_id = os.getenv("ADZUNA_APP_ID")
    app_key = os.getenv("ADZUNA_APP_KEY")
    
    # Debug: Log credentials
    print(f"Using ADZUNA_APP_ID: {app_id}")
    print(f"Using ADZUNA_APP_KEY: {app_key}")
    
    if not app_id or not app_key:
        print("Error: ADZUNA_APP_ID or ADZUNA_APP_KEY not set in .env")
        return
    
    # MongoDB connection with database 'jobs'
    try:
        client = MongoClient(os.getenv("DB_CONNECTION_SECRET", "mongodb://localhost:27017/"))
        db_name = "jobs"
        db = client[db_name]
        collection = db["jobs"]
        print(f"Connected to MongoDB database: {db_name}")
    except Exception as e:
        print(f"Error connecting to MongoDB: {e}")
        return
    
    # API parameters for software engineer jobs in India
    url = "https://api.adzuna.com/v1/api/jobs/in/search/1"  # Reverted to working endpoint
    params = {
        "app_id": app_id,
        "app_key": app_key,
        "what": "software engineer",
        "where": "India",
        "max_days_old": 30,
        "sort_by": "date",
        "results_per_page": 20
    }
    
    try:
        response = requests.get(url, params=params)
        print(f"Request URL: {response.url}")
        response.raise_for_status()
        data = response.json()
        jobs = data.get("results", [])
        
        print(f"Fetched {len(jobs)} jobs from Adzuna")
        for job in jobs:
            job_data = {
                "title": job.get("title", ""),
                "company": job.get("company", {}).get("display_name", ""),
                "location": job.get("location", {}).get("display_name", ""),
                "description": job.get("description", ""),
                "skills": extract_skills(job.get("description", "")),
                "jobType": job.get("contract_type", ""),
                "salary": job.get("salary_max", ""),
                "jobUrl": job.get("redirect_url", ""),
                "source": "Adzuna",
                "datePosted": datetime.now(timezone.utc),
                "expiresAt": datetime.now(timezone.utc) + timedelta(days=2)
            }
            
            # Append-only: Skip duplicates
            if not collection.find_one({"jobUrl": job_data["jobUrl"]}):
                collection.insert_one(job_data)
                print(f"Inserted new job: {job_data['title']}")
            # Optional: Overwrite duplicates (uncomment to enable)
            # collection.replace_one({"jobUrl": job_data["jobUrl"]}, job_data, upsert=True)
            # print(f"Inserted/Updated job: {job_data['title']}")
        
        print(f"Total jobs fetched and inserted: {len(jobs)}")
    
    except requests.RequestException as e:
        print(f"Error fetching jobs: {e}")
        if e.response:
            print(f"Response status: {e.response.status_code}")
            print(f"Response content: {e.response.text}")
        return

def extract_skills(description):
    if not description:
        return []
    skill_keywords = ["python", "javascript", "java", "sql", "react", "node.js", "aws", "docker"]
    return [skill for skill in skill_keywords if skill.lower() in description.lower()]

if __name__ == "__main__":
    fetch_jobs()