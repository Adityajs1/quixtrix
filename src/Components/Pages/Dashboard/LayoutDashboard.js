import React, { useEffect, useState } from "react";
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  IconButton,
  AppBar,
  Toolbar,
  CssBaseline,
  useTheme,
  useMediaQuery,
  Paper,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import {
  Home as HomeIcon,
  People as TeachersIcon,
  Group as StudentsIcon,
  AccountCircle as UserIcon,
  Person as ProfileIcon,
  ExitToApp as LogoutIcon,
} from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";
import { getAccessToken, getUserRole } from "../../../API/Auth";
import CreateStudentForm from "../Teacher/CreateStudent";
import StudentTableList from "../Teacher/StudentList";
import AdminDashboard from "../Admin/AdminDashbaord";
import Profile from "./Profile";

const drawerWidth = 240;

function Dashboard({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const role = getUserRole();
  const [selectedMenu, setSelectedMenu] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userData, setUserData] = useState({
    firstName: "",
    lastName: "",
    emailAddress: "",
    phoneNumber: "",
  });

  useEffect(() => {
    if (!role) {
      navigate("/");
    }
  }, [role, navigate]);

  useEffect(() => {
    const path = location.pathname.split("/")[1];
    setSelectedMenu(path);
  }, [location]);

  const toggleDrawer = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuItemClick = async (menuKey) => {
    setSelectedMenu(menuKey);
    if (isMobile) toggleDrawer();

    if (menuKey === "logout") {
      localStorage.clear();
      navigate("/");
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
      localStorage.setItem("emailAddress", data?.principal?.claims?.emailAddress);
      localStorage.setItem("phoneNumber", data?.principal?.claims?.phoneNumber);
      return;
    }

    if (menuKey === "students") {
      try {
        const accessToken = localStorage.getItem("accessToken");
        if (!accessToken) return;

        let apiUrl = "";
        if (role === "ADMIN") {
          apiUrl =
            "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/students?pageNumber=1&pageSize=50";
        } else if (role === "TEACHER") {
          const teacherId = localStorage.getItem("teacherAccountId");
          if (!teacherId) return;
          apiUrl = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students?pageNumber=1&pageSize=50`;
        }

        const response = await fetch(apiUrl, {
          method: "GET",
          headers: {
            accept: "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (!response.ok) {
          console.error("Failed to fetch students");
        } else {
          const data = await response.json();
          console.log("Students:", data);
        }
      } catch (error) {
        console.error("Error:", error);
      }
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

  const drawerContent = (
    <Box>
      <List>
        <ListItem>
          <ListItemIcon>
            <img
              src="https://images.surferseo.art/b83a6c68-59ac-433d-8f04-beb0bae881cf.jpeg"
              alt="User"
              style={{ width: 40, height: 40, borderRadius: "50%" }}
            />
          </ListItemIcon>
          <ListItemText
            primary={
              <Typography variant="subtitle1" fontWeight="bold">
                {userData?.firstName || "John"} {userData?.lastName || "Doe"}
              </Typography>
            }
          />
        </ListItem>

        <Divider sx={{ my: 1 }} />

        <ListItem
          button
          selected={selectedMenu === "home"}
          onClick={() => handleMenuItemClick("home")}
        >
          <ListItemIcon>
            <HomeIcon />
          </ListItemIcon>
          <ListItemText primary="Home" />
        </ListItem>

        {role === "ADMIN" && (
          <ListItem
            button
            selected={selectedMenu === "teachers"}
            onClick={() => handleMenuItemClick("teachers")}
          >
            <ListItemIcon>
              <TeachersIcon />
            </ListItemIcon>
            <ListItemText primary="Teachers" />
          </ListItem>
        )}

        {role === "TEACHER" && (
          <>
            <ListItem
              button
              selected={selectedMenu === "createStudent"}
              onClick={() => handleMenuItemClick("createStudent")}
            >
              <ListItemIcon>
                <StudentsIcon />
              </ListItemIcon>
              <ListItemText primary="Create Student" />
            </ListItem>

            <ListItem
              button
              selected={selectedMenu === "students"}
              onClick={() => handleMenuItemClick("students")}
            >
              <ListItemIcon>
                <StudentsIcon />
              </ListItemIcon>
              <ListItemText primary="Students" />
            </ListItem>
          </>
        )}

        <Divider sx={{ my: 1 }} />

        <ListItem
          button
          selected={selectedMenu === "profile"}
          onClick={() => handleMenuItemClick("profile")}
        >
          <ListItemIcon>
            <ProfileIcon />
          </ListItemIcon>
          <ListItemText primary="Profile" />
        </ListItem>

        <ListItem
          button
          selected={selectedMenu === "logout"}
          onClick={() => handleMenuItemClick("logout")}
        >
          <ListItemIcon>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItem>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />

      {/* Top AppBar for mobile */}
      {isMobile && (
        <AppBar position="fixed" sx={{ zIndex: theme.zIndex.drawer + 1 }}>
          <Toolbar>
            <IconButton
              color="inherit"
              edge="start"
              onClick={toggleDrawer}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" noWrap>
              Dashboard
            </Typography>
          </Toolbar>
        </AppBar>
      )}

      {/* Sidebar Drawer */}
      <Drawer
        variant={isMobile ? "temporary" : "permanent"}
        open={isMobile ? mobileOpen : true}
        onClose={toggleDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: isMobile ? 8 : 0,
        }}
      >
        {role === "ADMIN" && selectedMenu === "teachers" && (
          <AdminDashboard selectedMenu={selectedMenu} />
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
          children}
      </Box>
    </Box>
  );
}

export default Dashboard;
