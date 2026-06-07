import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import studentReducer from "./studentSlice";
import questionReducer from "./questionSlice";
import examReducer from "./examSlice";
import assignmentReducer from "./assignmentSlice";
import attemptReducer from "./attemptSlice";
import resultsReducer from "./resultsSlice";
import profileReducer from "./profileSlice";
import billingReducer from "./billingSlice";

const authStorageKeys = [
  "accessToken",
  "refreshToken",
  "userRole",
  "username",
  "emailAddress",
  "firstName",
  "lastName",
  "phoneNumber",
  "teacherAccountId",
  "studentAccountId",
  "accountId",
  "rememberedEmail",
];

const persistAuthState = (auth) => {
  authStorageKeys.forEach((key) => {
    const value = auth[key];
    if (value === undefined || value === null || value === "") {
      sessionStorage.removeItem(key);
    } else {
      sessionStorage.setItem(key, value);
    }
  });

  if (auth.rememberMe) {
    sessionStorage.setItem("rememberMe", "true");
  } else {
    sessionStorage.removeItem("rememberMe");
  }
};

export const store = configureStore({
  reducer: {
    auth: authReducer,
    students: studentReducer,
    questions: questionReducer,
    exams: examReducer,
    assignments: assignmentReducer,
    attempt: attemptReducer,
    results: resultsReducer,
    profile: profileReducer,
    billing: billingReducer,
  },
});

let previousAuth = store.getState().auth;

store.subscribe(() => {
  const currentAuth = store.getState().auth;
  if (currentAuth !== previousAuth) {
    persistAuthState(currentAuth);
    previousAuth = currentAuth;
  }
});
