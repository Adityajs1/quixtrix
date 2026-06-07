import { createSlice } from "@reduxjs/toolkit";

const readSessionValue = (key, fallback = "") => sessionStorage.getItem(key) || fallback;

const initialState = {
  accessToken: readSessionValue("accessToken"),
  refreshToken: readSessionValue("refreshToken"),
  userRole: readSessionValue("userRole"),
  username: readSessionValue("username"),
  emailAddress: readSessionValue("emailAddress"),
  firstName: readSessionValue("firstName"),
  lastName: readSessionValue("lastName"),
  phoneNumber: readSessionValue("phoneNumber"),
  teacherAccountId: readSessionValue("teacherAccountId"),
  studentAccountId: readSessionValue("studentAccountId"),
  accountId: readSessionValue("accountId"),
  rememberMe: sessionStorage.getItem("rememberMe") === "true",
  rememberedEmail: readSessionValue("rememberedEmail"),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthSession: (state, action) => ({
      ...state,
      ...action.payload,
    }),
    updateAuthProfile: (state, action) => ({
      ...state,
      ...action.payload,
    }),
    clearAuthSession: () => ({
      accessToken: "",
      refreshToken: "",
      userRole: "",
      username: "",
      emailAddress: "",
      firstName: "",
      lastName: "",
      phoneNumber: "",
      teacherAccountId: "",
      studentAccountId: "",
      accountId: "",
      rememberMe: false,
      rememberedEmail: "",
    }),
  },
});

export const { setAuthSession, updateAuthProfile, clearAuthSession } = authSlice.actions;

export const selectAuth = (state) => state.auth;
export const selectIsAuthenticated = (state) => Boolean(state.auth.accessToken);
export const selectUserRole = (state) => state.auth.userRole;

export default authSlice.reducer;
