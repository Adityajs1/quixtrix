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

import Dashboard from "./Components/Pages/Dashboard/LayoutDashboard"; // Dashboard layout
import AdminDashboard from "./Components/Pages/Admin/AdminDashbaord"; // AdminDashboard
import StudentDashboard from "./Components/Pages/Student/StudentDashboard"; // StudentDashboard
import TeacherDashboard from "./Components/Pages/Teacher/TeacherDashboard"; // TeacherDashboard
import TeacherDetails from "./Components/Pages/Admin/TeacherDetail"; // TeacherDetails for detailed view
import ForgotPassword from "./Components/Pages/ForgotPassword";

// Authentication check function
const isAuthenticated = () => {
  const token = sessionStorage.getItem("accessToken") ||
  sessionStorage.getItem("accessToken");
  console.log("Token:", token); // Debug: check if the token exists
  return token;
};

// Function to get user role from sessionStorage
const getUserRole = () => {
  const authData = JSON.parse(sessionStorage.getItem("authData"));
  if (authData && authData.authorities && authData.authorities.length > 0) {
    return authData.authorities[0].authority; // Extract role from authorities
  }
  return null;
};

// Redirect based on user role
const RedirectToRoleDashboard = () => {
  const role = getUserRole();
  if (role === "ADMIN") {
    return <Navigate to="/admin-dashboard" />;
  } else if (role === "TEACHER") {
    return <Navigate to="/teacher-dashboard" />;
  } else if (role === "STUDENT") {
    return <Navigate to="/student-dashboard" />;
  } else {
    return <Navigate to="/login" />;
  }
};

function App() {
  return (
    <Router>
      <CssBaseline />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100vh", // Full viewport height
        }}
      >
        <Header />
        <div
          style={{
            flex: 1, // Take all space between header and footer
            overflowY: "auto", // Scroll only this content area if needed
            backgroundColor: "#f2f2f2",
          }}
        >
          <Routes>
            {/* Public Routes 
            <Route path="/" element={<RoleSelection />} />
            */}
            <Route path="/" element={<RoleSelection />} />
            <Route path="/" element={
                isAuthenticated() ? (
                  <Dashboard>
                    <AdminDashboard />
                  </Dashboard>
                ) : (
                  <Navigate to="/login" />
                )
              } />
            <Route path="/login" element={
                isAuthenticated() ? (
                  <Dashboard>
                    <AdminDashboard />
                  </Dashboard>
                ) : (
                  <Login />
                )
              } />
            <Route path="/student-login" element={
                isAuthenticated() ? (
                  <Dashboard>
                   <StudentDashboard />
                  </Dashboard>
                ) : (
                  <StudentLogin />
                )
              } />
            <Route path="/teacher-login" element={
              isAuthenticated() ? (
                  <Dashboard>
                    <TeacherDashboard />
                  </Dashboard>
                ) : (
                  <TeacherLogin />
                )
              } />
            <Route path="/signup" element={
              isAuthenticated() ? (
                  <Dashboard>
                    <AdminDashboard />
                  </Dashboard>
                ) : (
                  <Signup />
                )
              } />
            <Route path="/forgot-password" element={
              isAuthenticated() ? (
                  <Dashboard>
                    <AdminDashboard />
                  </Dashboard>
                ) : (
                  <ForgotPassword />
                )
              } />

            {/* Redirect based on role after login */}
            <Route path="/redirect" element={<RedirectToRoleDashboard />} />

            {/* Protected Routes */}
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

            {/* Teacher Details Page */}
            <Route
              path="/teacher-details/:teacherId"
              element={
                isAuthenticated() ? (
                  <Dashboard>
                    <TeacherDetails />
                  </Dashboard>
                ) : (
                  <Navigate to="/login" />
                )
              }
            />

            {/* Catch-all Route */}
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </Router>
  );
}

export default App;