import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { getAccessToken, handleSessionExpired } from "../API/Auth";

export const fetchQuestions = createAsyncThunk(
  "questions/fetchQuestions",
  async (filters, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    const role = sessionStorage.getItem("userRole");
    
    const queryParams = {
      pageNumber: 1,
      pageSize: 100,
    };

    if (filters.gradeLevel) queryParams.gradeLevel = parseInt(filters.gradeLevel, 10);
    if (filters.subject) queryParams.subject = filters.subject;

    if (role === "ADMIN") {
      if (filters.status && filters.status !== "All") {
        queryParams.questionStatus = filters.status;
      }
    } else if (role === "TEACHER") {
      queryParams.questionStatus = "PUBLISHED";
    }

    const query = new URLSearchParams(queryParams).toString();
    
    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions?${query}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (response.status === 401) {
        handleSessionExpired();
        return rejectWithValue("Session expired");
      }

      if (!response.ok) throw new Error("Failed to fetch questions");

      const data = await response.json();
      return data.questionResponse || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteQuestion = createAsyncThunk(
  "questions/deleteQuestion",
  async (questionId, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions/${questionId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (response.status === 401) {
        handleSessionExpired();
        return rejectWithValue("Session expired");
      }

      if (!response.ok) throw new Error("Failed to delete question");

      return questionId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  questions: [],
  loading: false,
  error: null,
};

const questionSlice = createSlice({
  name: "questions",
  initialState,
  reducers: {
    clearQuestions: (state) => {
      state.questions = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchQuestions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchQuestions.fulfilled, (state, action) => {
        state.loading = false;
        state.questions = action.payload;
      })
      .addCase(fetchQuestions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteQuestion.fulfilled, (state, action) => {
        state.questions = state.questions.filter(
          (q) => q.questionId !== action.payload
        );
      });
  },
});

export const { clearQuestions } = questionSlice.actions;

export const selectAllQuestions = (state) => state.questions.questions;
export const selectQuestionsLoading = (state) => state.questions.loading;
export const selectQuestionsError = (state) => state.questions.error;

export default questionSlice.reducer;
