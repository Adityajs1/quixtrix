import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { CssBaseline } from "@mui/material";

import Login from "./Components/Pages/Login";
import TeacherLogin from "./Components/Pages/TeacherLogin";
import StudentLogin from "./Components/Pages/StudentLogin";
import Signup from "./Components/Pages/SignUp";
import RoleSelection from "./Components/Pages/RoleSections";
import Header from "./Components/Header";
import Footer from "./Components/Footer";
import Dashboard from "./Components/Pages/Dashboard/LayoutDashboard";
import AdminDashboard from "./Components/Pages/Admin/AdminDashbaord";
import StudentDashboard from "./Components/Pages/Student/StudentDashboard";
import TeacherDashboard from "./Components/Pages/Teacher/TeacherDashboard";
import TeacherDetails from "./Components/Pages/Admin/TeacherDetail";
import AssignQuestions from './Components/Pages/Admin/AssignQuestions';
import ForgotPassword from "./Components/Pages/ForgotPassword";
import Profile from "./Components/Pages/Dashboard/Profile";
import StudentTableList from "./Components/Pages/Teacher/StudentList";
import CreateStudentForm from "./Components/Pages/Teacher/CreateStudent";
import Questions from "./Components/Pages/Admin/Questions";
import AssignedQuestionsPage from "./Components/Pages/Admin/AssignedQuestionsPage";
import ViewQuestions from "./Components/Pages/Admin/ViewQuestions";
import ViewQuestion from "./Components/Pages/Admin/ViewQuestion";
import ExamDashboard from "./Components/Pages/Admin/ExamDashboard";
import Assignments from "./Components/Pages/Admin/Assignments";
import ViewExamResults from "./Components/Pages/ViewExamResults/ViewExamResults";
import ViewQuestionResult from "./Components/Pages/ViewQuestionResult/ViewQuestionResult";
import PricingPlans from "./Components/Pages/Pricing/PricingPlans";

const isAuthenticated = () => {
  const token = sessionStorage.getItem("accessToken");
  return !!token;
};

const getUserRole = () => {
  const authData = JSON.parse(sessionStorage.getItem("authData"));
  if (authData && authData.authorities && authData.authorities.length > 0) {
    return authData.authorities[0].authority;
  }
  return null;
};

const RedirectToRoleDashboard = () => {
  const role = getUserRole();
  if (role === "ADMIN") return <Navigate to="/admin-dashboard" />;
  if (role === "TEACHER") return <Navigate to="/teacher-dashboard" />;
  if (role === "STUDENT") return <Navigate to="/student-dashboard" />;
  return <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <CssBaseline />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100vh",
        }}
      >
        <Header />
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            backgroundColor: "#f2f2f2",
          }}
        >
          <Routes>
            <Route path="/" element={<RoleSelection />} />

            <Route
              path="/login"
              element={
                isAuthenticated() ? (
                  <RedirectToRoleDashboard />
                ) : (
                  <Login />
                )
              }
            />
            <Route
              path="/student-login"
              element={
                isAuthenticated() ? (
                  <Navigate to="/student-dashboard" />
                ) : (
                  <StudentLogin />
                )
              }
            />
            <Route
              path="/teacher-login"
              element={
                isAuthenticated() ? (
                  <Navigate to="/teacher-dashboard" />
                ) : (
                  <TeacherLogin />
                )
              }
            />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/pricing" element={<PricingPlans />} />

            <Route path="/redirect" element={<RedirectToRoleDashboard />} />

            <Route
              path="/dashboard"
              element={
                isAuthenticated() ? (
                  <Dashboard />
                ) : (
                  <Navigate to="/login" />
                )
              }
            >

              <Route path="profile" element={<Profile />} />
              <Route path="students" element={<StudentTableList />} />
              <Route path="create-student" element={<CreateStudentForm />} />
              <Route
                path="teachers"
                element={<AdminDashboard selectedMenu="teachers" />}
              />
              <Route path="exams" element={<ExamDashboard />} />
              <Route path="questions" element={<Questions />} />
              <Route path="/dashboard/assign-questions/:examId" element={<AssignQuestions />} />
              <Route
                path="/dashboard/assigned-questions/:examId"
                element={<AssignedQuestionsPage />}
              />
              <Route path="/dashboard/view-questions/:examId" element={<ViewQuestions />} />
              
              <Route path="/dashboard/view-question/:questionId" element={<ViewQuestion />} />
              <Route path="teacher-details/:teacherId" element={<TeacherDetails />} />
              <Route path="assignments" element={<Assignments />} />
              <Route path="/dashboard/exam-results" element={<ViewExamResults />} />
              <Route path="/dashboard/question-result" element={<ViewQuestionResult />} />
            </Route>

            <Route
              path="/admin-dashboard"
              element={
                isAuthenticated() ? (
                  <Dashboard>
                    <AdminDashboard />
                  </Dashboard>
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/teacher-dashboard"
              element={
                isAuthenticated() ? (
                  <Dashboard>
                    <TeacherDashboard />
                  </Dashboard>
                ) : (
                  <Navigate to="/teacher-login" />
                )
              }
            />
            <Route
              path="/student-dashboard"
              element={
                isAuthenticated() ? (
                  <Dashboard>
                    <StudentDashboard />
                  </Dashboard>
                ) : (
                  <Navigate to="/student-login" />
                )
              }
            />

            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
