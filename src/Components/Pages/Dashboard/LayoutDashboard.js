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
} from "@mui/material";
import {
  Home as HomeIcon,
  Class as ClassIcon,
  MenuBook as SubjectsIcon,
  People as TeachersIcon,
  Group as StudentsIcon,
  Notifications as NoticesIcon,
  ReportProblem as ComplainsIcon,
  AccountCircle as UserIcon,
  Person as ProfileIcon,
  ExitToApp as LogoutIcon,
} from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";
import { getAccessToken, getUserRole } from "../../../API/Auth"; // Adjust path if needed
import CreateStudentForm from "../Teacher/CreateStudent"; // Adjust path for CreateStudentForm
import StudentTableList from "../Teacher/StudentList"; // Adjust path for StudentTableList
import AdminDashboard from "../Admin/AdminDashbaord"; // Import AdminDashboard
import Profile from "./Profile"; // ⭐ Import Profile page

const drawerWidth = 240;

function Dashboard({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const role = getUserRole(); // Get the user's role
  const [selectedMenu, setSelectedMenu] = useState("home");
  const [userData, setUserData] = useState({
    firstName: "",
    lastName: "",
    emailAddress: "",
    phoneNumber: "",
  });

  // Redirect to login if the user is not authenticated
  useEffect(() => {
    if (!role) {
      navigate("/login"); // Redirect to login if no role is found
    }
  }, [role, navigate]);

  // Sync selectedMenu with route
  useEffect(() => {
    const path = location.pathname.split("/")[1]; // Extract first part of path
    setSelectedMenu(path);
  }, [location]);

  const handleMenuItemClick = async (menuKey) => {
    setSelectedMenu(menuKey);

    if (menuKey === "logout") {
      localStorage.clear(); // Clear local storage
      navigate("/login");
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
          body: JSON.stringify({ token: accessToken }), // Add token to the body
        }
      );

      const data = await response.json();
      console.log("FYT ::: ", data);
      console.log("Profile data:", data?.principal?.claims?.phoneNumber);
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
      const accessToken = localStorage.getItem("accessToken");
      if (!accessToken) {
        console.error("Access token not found in localStorage.");
        return;
      }

      if (menuKey === "students") {
        console.log("Fetching students data...");
        let apiUrl = "";

        if (role === "ADMIN") {
          apiUrl =
            "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/account-management?pageNumber=1&pageSize=50";
        } else if (role === "TEACHER") {
          const teacherId = localStorage.getItem("accountId");
          if (!teacherId) {
            console.error("Teacher ID not found in localStorage.");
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
          console.log("Fetched students data:", data);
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
        console.log("API Response:", data);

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
        setUserData({
  firstName: data?.principal?.claims?.firstName,
  lastName: data?.principal?.claims?.lastName,
  emailAddress: data?.principal?.claims?.emailAddress,
  phoneNumber: data?.principal?.claims?.phoneNumber,
});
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
  ];

  const roleItems = role === "ADMIN" ? adminItems : teacherItems;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        overflow: "hidden",
      }}
    >
      {/* Sidebar */}
      <Box
        component="nav"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          borderRight: "1px solid #ddd",
          backgroundColor: "#fff",
          overflow: "auto",
        }}
      >
        <List>
          {/* Home always at top */}
          <ListItem>
            <ListItemIcon>
              <img
                src="https://images.surferseo.art/b83a6c68-59ac-433d-8f04-beb0bae881cf.jpeg" // You can replace this with a user-uploaded image URL or stored avatar
                alt="User"
                style={{ width: 40, height: 40, borderRadius: "50%" }}
              />
            </ListItemIcon>
            <ListItemText
              primary={
                <Typography variant="subtitle1" fontWeight="bold">
                  {userData?.firstName || "John Doe"} 
                </Typography>
              }
            />
          </ListItem>

          <Divider sx={{ my: 1 }} />
          <ListItem
            button
            selected={selectedMenu === homeItem.key}
            onClick={() => handleMenuItemClick(homeItem.key)}
          >
            <ListItemIcon>{homeItem.icon}</ListItemIcon>
            <ListItemText primary={homeItem.text} />
          </ListItem>

          {/* Role-based items */}
          {roleItems.map((item, index) => (
            <React.Fragment key={index}>
              {item.key === "user" && (
                <Divider sx={{ my: 1, bgcolor: "#ccc" }} />
              )}
              <ListItem
                sx={{ mt: 1 }}
                button
                selected={selectedMenu === item.key}
                onClick={() => handleMenuItemClick(item.key)}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItem>
            </React.Fragment>
          ))}

          {/* Common items */}
          {commonItems.map((item, index) => (
            <ListItem
              sx={{ mt: 1 }}
              button
              key={index}
              selected={selectedMenu === item.key}
              onClick={() => handleMenuItemClick(item.key)}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItem>
          ))}
        </List>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          overflow: "auto",
        }}
      >
        {/* Admin: Render AdminDashboard for Teachers */}
        {role === "ADMIN" && selectedMenu === "teachers" && (
          <AdminDashboard selectedMenu={selectedMenu} />
        )}

        {/* Admin: Render Students List */}
        {role === "ADMIN" && selectedMenu === "students" && (
          <Paper elevation={3} sx={{ p: 4 }}>
            <Typography variant="h5" gutterBottom>
              Students List
            </Typography>
            <StudentTableList />
          </Paper>
        )}

        {/* Teacher: Render Student List Table */}
        {role === "TEACHER" && selectedMenu === "students" && (
          <StudentTableList />
        )}

        {/* Teacher: Render Create Student Form */}
        {role === "TEACHER" && selectedMenu === "createStudent" && (
          <Paper elevation={3} sx={{ p: 4 }}>
            <Typography variant="h5" gutterBottom>
              Create Student
            </Typography>
            <CreateStudentForm />
          </Paper>
        )}

        {/* Common: Render Profile Page */}
        {selectedMenu === "profile" && <Profile />}

        {/* Fallback for other children */}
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
