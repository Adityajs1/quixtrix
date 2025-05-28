import React, { useEffect, useState } from "react";
import {
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  Paper,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  Home as HomeIcon,
  Class as ClassIcon,
  MenuBook as SubjectsIcon,
  People as TeachersIcon,
  Note as ExamsIcon,
  Group as StudentsIcon,
  Notifications as NoticesIcon,
  ReportProblem as ComplainsIcon,
  AccountCircle as UserIcon,
  Person as ProfileIcon,
  ExitToApp as LogoutIcon,
  ChevronLeft,
  Menu as MenuIcon,
} from "@mui/icons-material";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { getAccessToken, getUserRole } from "../../../API/Auth";
import CreateStudentForm from "../Teacher/CreateStudent";
import StudentTableList from "../Teacher/StudentList";
import AdminDashboard from "../Admin/AdminDashbaord";
import Profile from "./Profile";
import ExamDashboard from "../Teacher/ExamDashboard";


function Dashboard({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const role = getUserRole();
  const [selectedMenu, setSelectedMenu] = useState("home");
  const [collapsed, setCollapsed] = useState(false);
  const currentDrawerWidth = collapsed ? 70 : 240;
  const [userData, setUserData] = useState({
    firstName: "",
    lastName: "",
    emailAddress: "",
    phoneNumber: "",
  });

  useEffect(() => {
    if (!role) {
      navigate("/login");
    }
  }, [role, navigate]);

  useEffect(() => {
    const path = location.pathname.split("/")[1];
    setSelectedMenu(path);
  }, [location]);

  const handleMenuItemClick = async (menuKey) => {
    setSelectedMenu(menuKey);
if (menuKey === "logout") {
  const confirmLogout = window.confirm("Are you sure you want to logout?");
  
  if (!confirmLogout) {
    // User clicked "Cancel", do nothing
    return;
  }

  if (role === "ADMIN") {
    console.log('i am here');
    localStorage.clear();
    sessionStorage.clear();
    navigate("/login");
    window.location.reload();
  } else {
    console.log('i am there');
    localStorage.clear();
    sessionStorage.clear();
    navigate("/");
    window.location.reload();
  }

  return;
}

    if (menuKey === "profile") {
      const accessToken = getAccessToken();
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/authenticate?token=${accessToken}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token: accessToken }),
        }
      );

      const data = await response.json();
      localStorage.setItem("firstName", data?.principal?.claims?.firstName);
      localStorage.setItem("lastName", data?.principal?.claims?.lastName);
      localStorage.setItem(
        "emailAddress",
        data?.principal?.claims?.emailAddress
      );
      localStorage.setItem("phoneNumber", data?.principal?.claims?.phoneNumber);
      return;
    }

    try {
      const accessToken = localStorage.getItem("accessToken") ||
  sessionStorage.getItem("accessToken");
      if (!accessToken) {
        console.error("Access token not found.");
        return;
      }

      if (menuKey === "students") {
        let apiUrl = "";

        if (role === "ADMIN") {
          apiUrl =
            "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/students?pageNumber=1&pageSize=50";
        } else if (role === "TEACHER") {
          const teacherId = localStorage.getItem("teacherAccountId");
          if (!teacherId) {
            console.error("Teacher ID not found.");
            return;
          }
          apiUrl = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students?pageNumber=1&pageSize=50`;
        }

        const response = await fetch(apiUrl, {
          method: "GET",
          headers: {
            accept: "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          console.log("Fetched students:", data);
        } else {
          console.error("Failed to fetch students:", response.statusText);
        }
      }
    } catch (error) {
      console.error("Error during menu item handling:", error);
    }
  };

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const accessToken = getAccessToken();
        const response = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/authenticate?token=${accessToken}`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) throw new Error("Authentication failed");

        const data = await response.json();
        const claims = data?.principal?.claims || {};
        setUserData({
          firstName: claims?.firstName,
          lastName: claims?.lastName,
          emailAddress: claims?.emailAddress,
          phoneNumber: claims?.phoneNumber,
        });

        localStorage.setItem("firstName", claims.firstName);
        localStorage.setItem("lastName", claims.lastName);
        localStorage.setItem("emailAddress", claims.emailAddress);
        localStorage.setItem("phoneNumber", claims.phoneNumber);
      } catch (error) {
        console.error("Fetch error:", error);
      }
    };

    fetchUserData();
  }, []);

  const homeItem = { text: "Home", icon: <HomeIcon />, key: "home" };

  const commonItems = [
    { text: "Profile", icon: <ProfileIcon />, key: "profile" },
    { text: "Logout", icon: <LogoutIcon />, key: "logout" },
  ];

  const adminItems = [
    { text: "Teachers", icon: <TeachersIcon />, key: "teachers" },
    
  ];

  const teacherItems = [
    { text: "Create Student", icon: <StudentsIcon />, key: "createStudent" },
    { text: "Students", icon: <StudentsIcon />, key: "students" },
    { text: "Exams", icon: <ExamsIcon />, key: "exams" },
  ];

  const roleItems = role === "ADMIN" ? adminItems : teacherItems;

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <Box
        component="nav"
        sx={{
          width: currentDrawerWidth,
          flexShrink: 0,
          borderRight: "1px solid #ccc",
          backgroundColor: "#fff",
          transition: "width 0.3s",
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: collapsed ? "center" : "flex-end",
            alignItems: "center",
            p: 1,
          }}
        >
          <IconButton onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <MenuIcon /> : <ChevronLeft />}
          </IconButton>
        </Box>

        <List>
          <ListItem>
            <ListItemIcon>
              <img
                src="https://images.surferseo.art/b83a6c68-59ac-433d-8f04-beb0bae881cf.jpeg"
                alt="User"
                style={{ width: 40, height: 40, borderRadius: "50%" }}
              />
            </ListItemIcon>
            {!collapsed && (
              <ListItemText
                primary={
                  <Typography variant="subtitle1" fontWeight="bold">
                    {userData?.firstName || "John"} {userData?.lastName || "Doe"}
                  </Typography>
                }
              />
            )}
          </ListItem>

          <Divider sx={{ my: 1 }} />
          {[homeItem, ...roleItems, ...commonItems].map((item, index) => (
            <Tooltip
              key={index}
              title={collapsed ? item.text : ""}
              placement="right"
            >
              <ListItem
                button
                selected={selectedMenu === item.key}
                onClick={() => handleMenuItemClick(item.key)}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                {!collapsed && <ListItemText primary={item.text} />}
              </ListItem>
            </Tooltip>
          ))}
        </List>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 2,
          transition: "margin-left 0.3s",
        }}
      >
        {role === "ADMIN" && selectedMenu === "teachers" && (
          <AdminDashboard selectedMenu={selectedMenu} />
        )}

      {role === "TEACHER" && selectedMenu === "exams" && (
  <ExamDashboard />
)}
        {role === "ADMIN" && selectedMenu === "students" && (
          <Paper elevation={3} sx={{ p: 4 }}>
            <Typography variant="h5" gutterBottom>
              Students List
            </Typography>
            <StudentTableList />
          </Paper>
        )}

        {role === "TEACHER" && selectedMenu === "students" && (
          <StudentTableList />
        )}

        {role === "TEACHER" && selectedMenu === "createStudent" && (
          <CreateStudentForm />
        )}

        {selectedMenu === "profile" && <Profile />}

        {selectedMenu !== "teachers" &&
          selectedMenu !== "students" &&
          selectedMenu !== "createStudent" &&
          selectedMenu !== "profile" &&
          selectedMenu !== "exams" &&
          children}
      </Box>
    </Box>
  );
}

export default Dashboard;
