import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { getAccessToken, handleSessionExpired } from "../API/Auth";

export const evaluateQuestion = createAsyncThunk(
  "attempt/evaluateQuestion",
  async ({ studentId, assignmentId, examId, questionId, submittedOption, index, options }, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      const response = await axios.post(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/students/${studentId}/exam-assignments/${assignmentId}/exams/${examId}/questions/${questionId}/evaluate`,
        { submittedAnswer: submittedOption },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      const correctRaw = response.data?.correctAnswerId;
      let tokens = [];
      if (Array.isArray(correctRaw)) tokens = correctRaw.map(String);
      else tokens = String(correctRaw).split(",").map((s) => s.trim());

      const matched = [];
      tokens.forEach((t) => {
        const byLetter = options.find(
          (opt) => String(opt.answerLetterNumber).trim() === String(t).trim()
        );
        if (byLetter) {
          matched.push(byLetter.answerId);
        } else {
          const byId = options.find(
            (opt) => String(opt.answerId).trim() === String(t).trim()
          );
          if (byId) matched.push(byId.answerId);
        }
      });

      return { index, correctIds: Array.from(new Set(matched)) };
    } catch (error) {
      if (error.response?.status === 401) {
        handleSessionExpired();
      }
      return rejectWithValue(error.message);
    }
  }
);

export const evaluateSingleQuestion = createAsyncThunk(
  "attempt/evaluateSingleQuestion",
  async ({ studentId, assignmentId, questionId, payload }, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      const response = await axios.post(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/students/${studentId}/question-assignments/${assignmentId}/questions/${questionId}/evaluate`,
        payload,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        handleSessionExpired();
      }
      return rejectWithValue(error.message);
    }
  }
);

export const submitExam = createAsyncThunk(
  "attempt/submitExam",
  async ({ studentId, assignmentId, examId, payload }, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      const response = await axios.post(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/students/${studentId}/exam-assignments/${assignmentId}/exams/${examId}/evaluate`,
        payload,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        handleSessionExpired();
      }
      return rejectWithValue(error.message);
    }
  }
);

export const updateAssignmentStatus = createAsyncThunk(
  "attempt/updateStatus",
  async ({ teacherId, studentId, assignmentId, status, examDuration, assignmentType = "EXAM" }, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      const url = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students/${studentId}/assignments/${assignmentId}`;
      const payload = {
        assignmentType,
        status,
        examDuration: String(examDuration),
      };

      await axios.patch(url, payload, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      return { status };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  currentQuestionIndex: 0,
  selectedAnswers: {},
  checkedQuestions: {},
  correctAnswers: {},
  loading: false,
  error: null,
  examSubmitted: false,
};

const attemptSlice = createSlice({
  name: "attempt",
  initialState,
  reducers: {
    setCurrentQuestion: (state, action) => {
      state.currentQuestionIndex = action.payload;
    },
    setAnswer: (state, action) => {
      const { index, answerId } = action.payload;
      state.selectedAnswers[index] = answerId;
    },
    resetAttempt: (state) => {
      return initialState;
    },
    setInitialAnswers: (state, action) => {
      state.selectedAnswers = { ...state.selectedAnswers, ...action.payload.selectedAnswers };
      state.checkedQuestions = { ...state.checkedQuestions, ...action.payload.checkedQuestions };
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(evaluateQuestion.fulfilled, (state, action) => {
        const { index, correctIds } = action.payload;
        state.correctAnswers[index] = correctIds;
        state.checkedQuestions[index] = true;
      })
      .addCase(submitExam.pending, (state) => {
        state.loading = true;
      })
      .addCase(submitExam.fulfilled, (state) => {
        state.loading = false;
        state.examSubmitted = true;
      })
      .addCase(submitExam.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(evaluateSingleQuestion.pending, (state) => {
        state.loading = true;
      })
      .addCase(evaluateSingleQuestion.fulfilled, (state) => {
        state.loading = false;
        state.examSubmitted = true;
      })
      .addCase(evaluateSingleQuestion.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setCurrentQuestion, setAnswer, resetAttempt, setInitialAnswers } = attemptSlice.actions;

export const selectAttemptState = (state) => state.attempt;

export default attemptSlice.reducer;
