import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getAccessToken, handleSessionExpired } from "../API/Auth";

export const fetchExams = createAsyncThunk(
  "exams/fetchExams",
  async (filters, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    const queryParams = {
      pageNumber: 1,
      pageSize: 50,
    };

    if (filters.gradeLevel) queryParams.gradeLevel = parseInt(filters.gradeLevel, 10);
    if (filters.subject) queryParams.subject = filters.subject;
    if (filters.state) queryParams.state = filters.state;

    const query = new URLSearchParams(queryParams).toString();
    
    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams?${query}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (response.status === 401) {
        handleSessionExpired();
        return rejectWithValue("Session expired");
      }

      if (!response.ok) throw new Error("Failed to fetch exams");

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchExamById = createAsyncThunk(
  "exams/fetchExamById",
  async (examId, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (response.status === 401) {
        handleSessionExpired();
        return rejectWithValue("Session expired");
      }

      if (!response.ok) throw new Error("Failed to fetch exam details");

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchExamQuestions = createAsyncThunk(
  "exams/fetchExamQuestions",
  async (examId, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}/questions`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (response.status === 401) {
        handleSessionExpired();
        return rejectWithValue("Session expired");
      }

      if (!response.ok) throw new Error("Failed to fetch exam questions");

      const data = await response.json();
      return data.examQuestions || [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  exams: [],
  currentExam: null,
  currentExamQuestions: [],
  loading: false,
  error: null,
};

const examSlice = createSlice({
  name: "exams",
  initialState,
  reducers: {
    clearCurrentExam: (state) => {
      state.currentExam = null;
      state.currentExamQuestions = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExams.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchExams.fulfilled, (state, action) => {
        state.loading = false;
        state.exams = action.payload;
      })
      .addCase(fetchExams.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchExamById.fulfilled, (state, action) => {
        state.currentExam = action.payload;
      })
      .addCase(fetchExamQuestions.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchExamQuestions.fulfilled, (state, action) => {
        state.loading = false;
        state.currentExamQuestions = action.payload;
      })
      .addCase(fetchExamQuestions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCurrentExam } = examSlice.actions;

export const selectAllExams = (state) => state.exams.exams;
export const selectCurrentExam = (state) => state.exams.currentExam;
export const selectCurrentExamQuestions = (state) => state.exams.currentExamQuestions;
export const selectExamsLoading = (state) => state.exams.loading;

export default examSlice.reducer;
