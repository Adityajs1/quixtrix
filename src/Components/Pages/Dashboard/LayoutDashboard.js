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
import { HelpOutline as MenuBookIcon } from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";
import { getAccessToken, getUserRole } from "../../../API/Auth";
import CreateStudentForm from "../Teacher/CreateStudent";
import StudentTableList from "../Teacher/StudentList";
import AdminDashboard from "../Admin/AdminDashbaord";
import Profile from "./Profile";
import Questions from "../Admin/Questions";
import ExamDashboard from "../Admin/ExamDashboard";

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
    const loadUserDataFromsessionStorage = () => {
      setUserData({
        firstName: sessionStorage.getItem("firstName") || "",
        lastName: sessionStorage.getItem("lastName") || "",
        emailAddress: sessionStorage.getItem("emailAddress") || "",
        phoneNumber: sessionStorage.getItem("phoneNumber") || "",
      });
    };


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

  // useEffect(() => {
  //   const path = location.pathname.split("/")[1];
  //   setSelectedMenu(path);
  // }, [location]);

  useEffect(() => {
  const path = location.pathname.split("/")[1];
  if (
    path === "admin-dashboard" ||
    path === "teacher-dashboard" ||
    path === "student-dashboard"
  ) {
    setSelectedMenu("home");
  } else {
    setSelectedMenu(path);
  }
}, [location]);

  useEffect(() => {
    loadUserDataFromsessionStorage();
  }, []);

  const handleMenuItemClick = async (menuKey) => {
    setSelectedMenu(menuKey);

    if (menuKey === "logout") {
      const confirmLogout = window.confirm("Are you sure you want to logout?");
      if (!confirmLogout) return;
      sessionStorage.clear();
      if (role !== "ADMIN") {
        navigate("/");
      } else {
        navigate("/login");
      }
      window.location.reload();
      return;
    }

      if (menuKey === "profile") {
      // const accessToken = getAccessToken();
      // const response = await fetch(
      //   `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/authenticate?token=${accessToken}`,
      //   {
      //     method: "POST",
      //     headers: {
      //       Authorization: `Bearer ${accessToken}`,
      //       "Content-Type": "application/json",
      //     },
      //     body: JSON.stringify({ token: accessToken }),
      //   }
      // );
      // const data = await response.json();
      // const claims = data?.principal?.claims || {};
      //sessionStorage.getItem("firstName");
      sessionStorage.getItem("firstName");
      sessionStorage.getItem("lastName");
      sessionStorage.getItem("emailAddress");
      sessionStorage.getItem("phoneNumber");
      //loadUserDataFromsessionStorage();
      return;
    }

    // Agar students ka menu click hua, fetch data
    if (menuKey === "students") {
      try {
        const accessToken =
          sessionStorage.getItem("accessToken") ||
          sessionStorage.getItem("accessToken");

        if (!accessToken) {
          console.error("Access token not found.");
          return;
        }

        let apiUrl = "";

        if (role === "ADMIN") {
          apiUrl =
            "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/students?pageNumber=1&pageSize=50";
        } else if (role === "TEACHER") {
          const teacherId = sessionStorage.getItem("teacherAccountId");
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
      } catch (error) {
        console.error("Error during menu item handling:", error);
      }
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
  ];
  const teacherItems = [
    { text: "Create Student", icon: <StudentsIcon />, key: "createStudent" },
    { text: "Students", icon: <StudentsIcon />, key: "students" },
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
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                {!collapsed && <ListItemText primary={item.text} />}
              </ListItem>
            </Tooltip>
          ))}
        </List>
      </Box>

      {/* Main Content */}
      <Box sx={{ flexGrow: 1, p: 2 }}>
        {role === "ADMIN" && selectedMenu === "teachers" && (
          <AdminDashboard selectedMenu={selectedMenu} />
        )}
        {role === "ADMIN" && selectedMenu === "exams" && <ExamDashboard />}
        {role === "ADMIN" && selectedMenu === "questions" && <Questions />}
        {role === "ADMIN" && selectedMenu === "students" && (
          <StudentTableList />
        )}
        {role === "TEACHER" && selectedMenu === "students" && (
          <StudentTableList />
        )}
        {role === "TEACHER" && selectedMenu === "createStudent" && (
          <CreateStudentForm />
        )}
        {selectedMenu === "profile" && <Profile />}
        {/* Children (Home page content etc.) */}
       {selectedMenu === "home" && children ? children : <Typography>No content available</Typography>}
      </Box>
    </Box>
  );
}

export default Dashboard;



