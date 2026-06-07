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
  Drawer,
  useMediaQuery,
} from "@mui/material";

import {
  Home as HomeIcon,
  People as TeachersIcon,
  Note as ExamsIcon,
  Group as StudentsIcon,
  ExitToApp as LogoutIcon,
  Person as ProfileIcon,
  Menu as MenuIcon,
  ChevronLeft,
} from "@mui/icons-material";

import { HelpOutline as MenuBookIcon } from "@mui/icons-material";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import Swal from "sweetalert2";
import AssignmentIcon from "@mui/icons-material/Assignment";
import { useTheme } from "@mui/material/styles";
import { useDispatch, useSelector } from "react-redux";
import { clearAuthSession, selectAuth } from "../../../store/authSlice";

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const auth = useSelector(selectAuth);
  const role = auth.userRole;

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const currentDrawerWidth = collapsed ? 70 : 240;

  const [selectedMenu, setSelectedMenu] = useState("home");
  const [userData, setUserData] = useState({
    firstName: "",
    lastName: "",
    emailAddress: "",
    phoneNumber: "",
  });

  useEffect(() => {
    setUserData({
      firstName: auth.firstName || "",
      lastName: auth.lastName || "",
      emailAddress: auth.emailAddress || "",
      phoneNumber: auth.phoneNumber || "",
    });
  }, [auth.firstName, auth.lastName, auth.emailAddress, auth.phoneNumber]);

  useEffect(() => {
    const fullPath = location.pathname;

    if (fullPath.includes("assigned-questions") || fullPath.includes("assign-questions")) {
      setSelectedMenu("exams");
      return;
    }

    const path = fullPath.split("/")[2];
    setSelectedMenu(path || "home");
  }, [location]);

  const handleMenuItemClick = (menuKey) => {
    setSelectedMenu(menuKey);

    if (menuKey === "logout") {
      Swal.fire({
        title: "Logout?",
        text: "You will be logged out.",
        icon: "warning",
        showCancelButton: true,
      }).then((result) => {
        if (result.isConfirmed) {
          const redirectRole = role;
          dispatch(clearAuthSession());
          if(redirectRole === 'TEACHER')
          {
            navigate("/teacher-login");
            window.location.reload();
          }
          else if(redirectRole === 'STUDENT')
          {
            navigate("/student-login");
            window.location.reload();
          }
          else
          {
            navigate("/login");
            window.location.reload();
          }
        }
      });
      return;
    }

    const routes = {
      home:
        role === "ADMIN"
          ? "/admin-dashboard"
          : role === "TEACHER"
          ? "/teacher-dashboard"
          : "/student-dashboard",

      profile: "/dashboard/profile",
      students: "/dashboard/students",
      teachers: "/dashboard/teachers",
      exams: "/dashboard/exams",
      questions: "/dashboard/questions",
      assignments: "/dashboard/assignments",
    };

    const route = routes[menuKey];
    if (route) navigate(route);

    if (isMobile) setDrawerOpen(false);
  };

  const homeItem = { text: "Home", icon: <HomeIcon />, key: "home" };

  const roleItems =
    role === "ADMIN"
      ? [
          { text: "Teachers", icon: <TeachersIcon />, key: "teachers" },
          { text: "Exams", icon: <ExamsIcon />, key: "exams" },
          { text: "Questions", icon: <MenuBookIcon />, key: "questions" },
        ]
      : role === "STUDENT"
      ? [
          { text: "Assignments", icon: <AssignmentIcon />, key: "assignments" },
          { text: "Exams", icon: <ExamsIcon />, key: "exams" },
          { text: "Questions", icon: <MenuBookIcon />, key: "questions" },
        ]
      : [
          { text: "Students", icon: <StudentsIcon />, key: "students" },
          { text: "Exams", icon: <ExamsIcon />, key: "exams" },
          { text: "Questions", icon: <MenuBookIcon />, key: "questions" },
          { text: "Assignments", icon: <AssignmentIcon />, key: "assignments" },
        ];

  const commonItems = [
    { text: "Profile", icon: <ProfileIcon />, key: "profile" },
    { text: "Logout", icon: <LogoutIcon />, key: "logout" },
  ];

  const fullMenu = [homeItem, ...roleItems, ...commonItems];

  /* ---------------- Sidebar Content ---------------- */
  const SidebarContent = (
    <Box sx={{ width: currentDrawerWidth }}>
      {!isMobile && (
        <Box sx={{ display: "flex", justifyContent: collapsed ? "center" : "flex-end" }}>
          <IconButton onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <MenuIcon /> : <ChevronLeft />}
          </IconButton>
        </Box>
      )}

      <List>
        <ListItem>
          <ListItemIcon>
            <img
              src="https://images.surferseo.art/b83a6c68-59ac-433d-8f04-beb0bae881cf.jpeg"
              alt="User avatar"
              style={{ width: 40, height: 40, borderRadius: "50%" }}
            />
          </ListItemIcon>

          {!collapsed && !isMobile && (
            <ListItemText
              primary={
                <Typography fontWeight="bold">
                  {userData.firstName} {userData.lastName}
                </Typography>
              }
            />
          )}
        </ListItem>

        <Divider />

        {fullMenu.map((item, index) => (
          <Tooltip key={index} title={collapsed ? item.text : ""} placement="right">
            <ListItem
              button
              selected={selectedMenu === item.key}
              onClick={() => handleMenuItemClick(item.key)}
              sx={{
                backgroundColor: selectedMenu === item.key ? "#e0f7fa" : "transparent",
                borderLeft:
                  selectedMenu === item.key ? "4px solid #008ac1" : "4px solid transparent",
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              {!collapsed && <ListItemText primary={item.text} />}
            </ListItem>
          </Tooltip>
        ))}
      </List>
    </Box>
  );

  return (
    <>
      {/* MOBILE TOP BAR */}
      {isMobile && (
        <Box
          sx={{
            height: 60,
            background: "#1976d2",
            color: "#fff",
            px: 2,
            display: "flex",
            alignItems: "center",
          }}
        >
          <IconButton onClick={() => setDrawerOpen(true)} sx={{ color: "#fff" }}>
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" sx={{ ml: 2 }}>
            Dashboard
          </Typography>
        </Box>
      )}

      {/* MOBILE DRAWER */}
      {isMobile && (
        <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
          {SidebarContent}
        </Drawer>
      )}

      {/* DESKTOP SIDEBAR */}
      {!isMobile && (
        <Box
          sx={{
            width: currentDrawerWidth,
            position: "fixed",
            height: "100vh",
            borderRight: "1px solid #ddd",
            transition: "width 0.3s",
            background: "#fff",
          }}
        >
          {SidebarContent}
        </Box>
      )}

      {/* ------------------------------------
          MAIN CONTENT (YOUR ORIGINAL LOGIC)
      ------------------------------------- */}
      <Box
        sx={{
          p: 2,
          ml: !isMobile ? `${currentDrawerWidth}px` : 0,
          transition: "margin-left 0.3s",
        }}
      >
        {/* Admin Welcome */}
        {location.pathname === "/admin-dashboard" && (
          <Paper elevation={3} sx={{ p: 3, mb: 2 }}>
            <Typography variant="h5" fontWeight="bold" color="primary">
              Welcome to the Admin Dashboard
            </Typography>
          </Paper>
        )}

        {/* Teacher Welcome */}
        {location.pathname === "/teacher-dashboard" && (
          <Paper elevation={3} sx={{ p: 3, mb: 2 }}>
            <Typography variant="h5" fontWeight="bold" color="secondary">
              Welcome to the Teacher Dashboard
            </Typography>
          </Paper>
        )}

        {/* Student Welcome */}
        {location.pathname === "/student-dashboard" && (
          <Paper elevation={3} sx={{ p: 3, mb: 2 }}>
            <Typography variant="h5" fontWeight="bold" color="success.main">
              Welcome to the Student Dashboard
            </Typography>
          </Paper>
        )}

        {/* Dynamic Page Content */}
        <Outlet />
      </Box>
    </>
  );
}

export default Dashboard;
