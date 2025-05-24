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
import ForgotPassword from "./Components/Pages/ForgotPassword";

import Header from "./Components/Header";
import Footer from "./Components/Footer";

import Dashboard from "./Components/Pages/Dashboard/LayoutDashboard";
import AdminDashboard from "./Components/Pages/Admin/AdminDashbaord";
import StudentDashboard from "./Components/Pages/Student/StudentDashboard";
import TeacherDashboard from "./Components/Pages/Teacher/TeacherDashboard";
import TeacherDetails from "./Components/Pages/Admin/TeacherDetail";

// Utility to check if logged in
const isAuthenticated = () => {
  return !!localStorage.getItem("accessToken");
};

// Get the user's role from localStorage
const getUserRole = () => {
  const authData = JSON.parse(localStorage.getItem("authData"));
  return authData?.authorities?.[0]?.authority || null;
};

// Component to redirect based on role
const RedirectToRoleDashboard = () => {
  const role = getUserRole();
  if (role === "ADMIN") return <Navigate to="/admin-dashboard" />;
  if (role === "TEACHER") return <Navigate to="/teacher-dashboard" />;
  if (role === "STUDENT") return <Navigate to="/student-dashboard" />;
  return <Navigate to="/login" />;
};

// Custom Protected Route per role
const ProtectedRoute = ({ children, expectedRole, redirectTo }) => {
  if (!isAuthenticated()) return <Navigate to={redirectTo} />;
  const role = getUserRole();
  return role === expectedRole ? children : <Navigate to="/login" />;
};

// Layout Wrapper
const WithDashboardLayout = ({ children }) => (
  <Dashboard>{children}</Dashboard>
);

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
            {/* Public Pages */}
            <Route path="/" element={<RoleSelection />} />
            <Route path="/login" element={<Login />} />
            <Route path="/teacher-login" element={<TeacherLogin />} />
            <Route path="/student-login" element={<StudentLogin />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* After login, redirect to correct dashboard */}
            <Route path="/redirect" element={<RedirectToRoleDashboard />} />

            {/* Admin Dashboard (redirect to /login if not authenticated) */}
            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute expectedRole="ADMIN" redirectTo="/login">
                  <WithDashboardLayout>
                    <AdminDashboard />
                  </WithDashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Teacher Dashboard (redirect to /teacher-login if not authenticated) */}
            <Route
              path="/teacher-dashboard"
              element={
                <ProtectedRoute expectedRole="TEACHER" redirectTo="/teacher-login">
                  <WithDashboardLayout>
                    <TeacherDashboard />
                  </WithDashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Student Dashboard (redirect to /student-login if not authenticated) */}
            <Route
              path="/student-dashboard"
              element={
                <ProtectedRoute expectedRole="STUDENT" redirectTo="/student-login">
                  <WithDashboardLayout>
                    <StudentDashboard />
                  </WithDashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Teacher Detail (admin-only) */}
            <Route
              path="/teacher-details/:teacherId"
              element={
                <ProtectedRoute expectedRole="ADMIN" redirectTo="/login">
                  <WithDashboardLayout>
                    <TeacherDetails />
                  </WithDashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
