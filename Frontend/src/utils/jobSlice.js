// src/utils/jobSlice.js
import { createSlice } from "@reduxjs/toolkit";

const jobSlice = createSlice({
  name: "jobs",
  initialState: [],
  reducers: {
    setJobs: (state, action) => {
      return action.payload;
    },
    clearJobs: () => {
      return [];
    },
  },
});

export const { setJobs, clearJobs } = jobSlice.actions;
export default jobSlice.reducer;
