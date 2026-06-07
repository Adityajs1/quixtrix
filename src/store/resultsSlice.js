import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getAccessToken, handleSessionExpired } from "../API/Auth";

export const fetchMergedExamResults = createAsyncThunk(
  "results/fetchMergedExamResults",
  async ({ studentDetails }, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      const promises = studentDetails.map(async (q) => {
        const res = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions/${q.questionId}/answers`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );

        if (res.status === 401) {
          handleSessionExpired();
          return null;
        }

        const questionData = await res.json();

        return {
          ...q,
          questionText: questionData.questionText,
          answers: questionData.answers,
          imageGuid: questionData.imageGuid,
        };
      });

      const results = await Promise.all(promises);
      return results.filter(Boolean);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchSingleQuestionResult = createAsyncThunk(
  "results/fetchSingleQuestionResult",
  async ({ questionId, resultData }, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      const res = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions/${questionId}/answers`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      if (res.status === 401) {
        handleSessionExpired();
        return rejectWithValue("Session expired");
      }

      const data = await res.json();
      return {
        questionId: data.questionId,
        questionText: data.questionText,
        answers: data.answers || [],
        selectedOption: resultData?.selectedOption,
        correctAnswerId: resultData?.correctAnswerId,
        imageGuid: data.imageGuid,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  mergedQuestions: [],
  singleQuestionData: null,
  loading: false,
  error: null,
};

const resultsSlice = createSlice({
  name: "results",
  initialState,
  reducers: {
    clearResults: (state) => {
      state.mergedQuestions = [];
      state.singleQuestionData = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMergedExamResults.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMergedExamResults.fulfilled, (state, action) => {
        state.loading = false;
        state.mergedQuestions = action.payload;
      })
      .addCase(fetchMergedExamResults.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchSingleQuestionResult.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSingleQuestionResult.fulfilled, (state, action) => {
        state.loading = false;
        state.singleQuestionData = action.payload;
      })
      .addCase(fetchSingleQuestionResult.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearResults } = resultsSlice.actions;

export const selectMergedQuestions = (state) => state.results.mergedQuestions;
export const selectSingleQuestionResult = (state) => state.results.singleQuestionData;
export const selectResultsLoading = (state) => state.results.loading;

export default resultsSlice.reducer;
