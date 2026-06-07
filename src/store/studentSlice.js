import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { getAccessToken } from "../API/Auth";

export const fetchStudents = createAsyncThunk(
  "students/fetchStudents",
  async ({ teacherId, role }, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    const apiUrl = teacherId
      ? `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students?pageNumber=1&pageSize=50`
      : `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/students?pageNumber=1&pageSize=50`;

    try {
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          accept: "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch students");
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteStudent = createAsyncThunk(
  "students/deleteStudent",
  async ({ teacherId, studentId }, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      const response = await axios.delete(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students?ids=${studentId}`,
        {
          headers: {
            accept: "*/*",
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      if (response.status === 200 || response.status === 204) {
        return studentId;
      } else {
        throw new Error("Failed to delete student");
      }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  students: [],
  loading: false,
  error: null,
};

const studentSlice = createSlice({
  name: "students",
  initialState,
  reducers: {
    setStudents: (state, action) => {
      state.students = action.payload;
    },
    clearStudents: (state) => {
      state.students = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.loading = false;
        state.students = action.payload;
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(deleteStudent.fulfilled, (state, action) => {
        state.students = state.students.filter(
          (student) => student.studentId !== action.payload
        );
      });
  },
});

export const { setStudents, clearStudents } = studentSlice.actions;

export const selectAllStudents = (state) => state.students.students;
export const selectStudentsLoading = (state) => state.students.loading;
export const selectStudentsError = (state) => state.students.error;

export default studentSlice.reducer;
