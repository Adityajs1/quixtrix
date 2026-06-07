import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { getAccessToken, handleSessionExpired } from "../API/Auth";

export const fetchAssignments = createAsyncThunk(
  "assignments/fetchAssignments",
  async ({ role, teacherId, studentId, pageNumber = 1, pageSize = 25, subject, assignmentType = "exams" }, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    let url = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1`;

    if (role === "TEACHER") {
      url += `/teachers/${teacherId}/assignments/${assignmentType}?pageNumber=${pageNumber}&pageSize=${pageSize}`;
    } else if (role === "STUDENT") {
      url += `/teachers/${teacherId}/students/${studentId}/assignments/${assignmentType}?pageNumber=${pageNumber}&pageSize=${pageSize}`;
    }

    if (subject) {
      url += `&subject=${encodeURIComponent(subject)}`;
    }

    try {
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      return response.data;
    } catch (error) {
      if (error.response && error.response.status === 401) {
        handleSessionExpired();
        return rejectWithValue("Session expired");
      }
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  assignments: [],
  totalElements: 0,
  loading: false,
  error: null,
};

const assignmentSlice = createSlice({
  name: "assignments",
  initialState,
  reducers: {
    clearAssignments: (state) => {
      state.assignments = [];
      state.totalElements = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssignments.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAssignments.fulfilled, (state, action) => {
        state.loading = false;
        state.assignments = action.payload.content || [];
        state.totalElements = action.payload.totalElements || 0;
      })
      .addCase(fetchAssignments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearAssignments } = assignmentSlice.actions;

export const selectAllAssignments = (state) => state.assignments.assignments;
export const selectAssignmentsTotal = (state) => state.assignments.totalElements;
export const selectAssignmentsLoading = (state) => state.assignments.loading;

export default assignmentSlice.reducer;
