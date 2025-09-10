import React, { useEffect, useState } from "react";
import {
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  IconButton,
  Tooltip,
  Paper,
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
  PersonAdd as PersonAddIcon,
} from "@mui/icons-material";
import { HelpOutline as MenuBookIcon } from "@mui/icons-material";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { getUserRole } from "../../../API/Auth";
import CreateStudentForm from "../Teacher/CreateStudent";
import StudentTableList from "../Teacher/StudentList";
import AdminDashboard from "../Admin/AdminDashbaord";
import Profile from "./Profile";
import Questions from "../Admin/Questions";
import ExamDashboard from "../Admin/ExamDashboard";
import Swal from "sweetalert2";
import AssignmentIcon from "@mui/icons-material/Assignment";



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

  const loadUserDataFromsessionStorage = () => {
    setUserData({
      firstName: sessionStorage.getItem("firstName") || "",
      lastName: sessionStorage.getItem("lastName") || "",
      emailAddress: sessionStorage.getItem("emailAddress") || "",
      phoneNumber: sessionStorage.getItem("phoneNumber") || "",
    });
  };

  useEffect(() => {
    loadUserDataFromsessionStorage();

    const handleUserDataUpdated = (e) => {
      if (e.detail?.type === "PROFILE_UPDATED") {
        loadUserDataFromsessionStorage();
      }
    };

    window.addEventListener("userDataUpdated", handleUserDataUpdated);
    return () => {
      window.removeEventListener("userDataUpdated", handleUserDataUpdated);
    };
  }, []);

  useEffect(() => {
    if (!role) {
      navigate("/login");
    }
  }, [role, navigate]);

  useEffect(() => {
    const fullPath = location.pathname;

    // Manually assign 'exams' as selected if we are on assigned-questions route
    if (fullPath.startsWith("/dashboard/assigned-questions")) {
      setSelectedMenu("exams");
    }
    if (fullPath.startsWith("/dashboard/assign-questions")) {
      setSelectedMenu("exams");
    } else {
      const path = fullPath.split("/")[2];
      setSelectedMenu(path || "home");
    }
  }, [location]);


  const handleMenuItemClick = async (menuKey) => {
    setSelectedMenu(menuKey);

    // if (menuKey === "logout") {
    //   const confirmLogout = window.confirm("Are you sure you want to logout?");
    //   if (!confirmLogout) return;
    //   sessionStorage.clear();
    //   navigate(role !== "ADMIN" ? "/" : "/login");
    //   window.location.reload();
    //   return;
    // }


    if (menuKey === "logout") {
      Swal.fire({
        title: "Are you sure?",
        text: "You will be logged out from your account.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, logout",
        cancelButtonText: "Cancel"
      }).then((result) => {
        if (result.isConfirmed) {
          sessionStorage.clear();
          navigate(role !== "ADMIN" ? "/" : "/login");
          window.location.reload();
        }
      });
    }

    switch (menuKey) {
      case "home":
        if (role === "ADMIN") navigate("/admin-dashboard");
        else if (role === "TEACHER") navigate("/teacher-dashboard");
        else if (role === "STUDENT") navigate("/student-dashboard");
        break;
      case "profile":
        navigate("/dashboard/profile");
        break;
      case "students":
        navigate("/dashboard/students");
        break;
      // case "createStudent":
      //   navigate("/dashboard/create-student");
      //   break;
      case "teachers":
        navigate("/dashboard/teachers");
        break;
      case "exams":
        navigate("/dashboard/exams");
        break;
      case "questions":
        navigate("/dashboard/questions");
        break;
      case "assignments":
        navigate("/dashboard/assignments");
        break;
      default:
        break;
    }
  };

  const homeItem = { text: "Home", icon: <HomeIcon />, key: "home" };
  const commonItems = [
    { text: "Profile", icon: <ProfileIcon />, key: "profile" },
    { text: "Logout", icon: <LogoutIcon />, key: "logout" },
  ];
  const adminItems = [
    { text: "Teachers", icon: <TeachersIcon />, key: "teachers" },
    { text: "Exams", icon: <ExamsIcon />, key: "exams" },
    { text: "Questions", icon: <MenuBookIcon />, key: "questions" },
    // { text: "Assignments", icon: <AssignmentIcon />, key: "assignments" },

  ];
    const studentItems = [
    { text: "Assignments", icon: <AssignmentIcon />, key: "assignments" },
        { text: "Exams", icon: <ExamsIcon />, key: "exams" },
    { text: "Questions", icon: <MenuBookIcon />, key: "questions" },

  ];
  const teacherItems = [
    // { text: "Create Student", icon: <PersonAddIcon />, key: "createStudent" },
    { text: "Students", icon: <StudentsIcon />, key: "students" },
    { text: "Exams", icon: <ExamsIcon />, key: "exams" },
    { text: "Questions", icon: <MenuBookIcon />, key: "questions" },
    { text: "Assignments", icon: <AssignmentIcon />, key: "assignments" },

  ];

  const roleItems = role === "ADMIN" ? adminItems : role === "STUDENT" ? studentItems : teacherItems;

  return (
    <>
      {/* Sidebar */}
      <Box
        component="nav"
        sx={{
          width: currentDrawerWidth,
          flexShrink: 0,
          borderRight: "1px solid #ccc",
          backgroundColor: "#fff",
          transition: "width 0.3s",
          position: "fixed",
          height: "81vh",
          overflow: "hidden",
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
                    {userData.firstName || "John"} {userData.lastName || "Doe"}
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
                sx={{
                  backgroundColor:
                    selectedMenu === item.key ? "#e0f7fa" : "transparent",
                  color: selectedMenu === item.key ? "#007c91" : "inherit",
                  fontWeight: selectedMenu === item.key ? "bold" : "normal",
                  "&:hover": {
                    backgroundColor: "#b2ebf2",
                  },
                  borderLeft:
                    selectedMenu === item.key
                      ? "4px solid #008ac1ff"
                      : "4px solid transparent",
                  pl: collapsed ? 1 : 2,
                  transition: "all 0.3s ease",
                }}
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
        sx={{
          flexGrow: 1,
          p: 2,
          marginLeft: `${currentDrawerWidth}px`,
          transition: "margin-left 0.3s",
        }}
      >
        {location.pathname === "/admin-dashboard" && (
          <Paper elevation={3} sx={{ p: 3, mb: 2 }}>
            <Typography variant="h5" fontWeight="bold" color="primary">
              Welcome to the Admin Dashboard
            </Typography>
          </Paper>
        )}
        {location.pathname === "/teacher-dashboard" && (
          <Paper elevation={3} sx={{ p: 3, mb: 2 }}>
            <Typography variant="h5" fontWeight="bold" color="secondary">
              Welcome to the Teacher Dashboard
            </Typography>
          </Paper>
        )}
        {location.pathname === "/student-dashboard" && (
          <Paper elevation={3} sx={{ p: 3, mb: 2 }}>
            <Typography variant="h5" fontWeight="bold" color="success.main">
              Welcome to the Student Dashboard
            </Typography>
          </Paper>
        )}

        <Outlet />
      </Box>
    </>
  );
}

export default Dashboard;
