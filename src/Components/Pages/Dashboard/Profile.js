import React, { useState, useEffect } from "react";
import {
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Modal,
  Avatar,
} from "@mui/material";
import { getAccessToken } from "../../../API/Auth";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  borderRadius: 2,
  boxShadow: 24,
  p: 4,
};

function Profile() {
  const [userData, setUserData] = useState({});
  const [openModal, setOpenModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfileData = async () => {
      const accessToken = getAccessToken();

      try {
        if (!accessToken) {
          console.error("Access token not found.");
          return;
        }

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

        if (!response.ok) {
          const errorData = await response.json();
          console.error("Error Response:", errorData);
          setError(errorData.detail || "Failed to fetch user data");
          return;
        }

        const data = await response.json();
        console.log("Profile data:", data?.principal?.claims);
        if (data?.principal?.claims) {
          setUserData(data?.principal?.claims);
        }
        // Save updated userData to localStorage too
        localStorage.setItem("userData", JSON.stringify(data));
      } catch (error) {
        console.error("Failed to fetch user data", error);
        setError("An error occurred while fetching user data.");
      }
    };

    fetchProfileData();
  }, []);

  const handleOpenModal = () => setOpenModal(true);
  const handleCloseModal = () => setOpenModal(false);

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const accessToken = getAccessToken(); // Ensure you are using the correct method to get the token
      if (!accessToken) {
        alert("User not authenticated!");
        return;
      }

      const response = await fetch(
        "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/update-password",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ password: newPassword }),
        }
      );

      if (response.ok) {
        alert("Password updated successfully!");
        handleCloseModal();
        setNewPassword("");
        setConfirmPassword("");
      } else {
        const errorData = await response.json();
        alert(
          "Failed to update password: " + (errorData.message || "Unknown error")
        );
      }
    } catch (error) {
      console.error("Error updating password:", error);
      alert("An error occurred while updating the password.");
    }
  };

  return (
    <Box sx={{ p: 4 }}>
      <Paper elevation={3} sx={{ p: 4, display: "flex", alignItems: "center" }}>
        {/* Profile Picture (Avatar) */}
        <Avatar
          alt="Profile Picture"
          src="https://images.surferseo.art/b83a6c68-59ac-433d-8f04-beb0bae881cf.jpeg"
          sx={{ width: 80, height: 80, marginRight: 2 }}
        />

        <Box>
          <Typography variant="h4" gutterBottom>
            My Profile
          </Typography>

          {error && (
            <Typography variant="body1" color="error" gutterBottom>
              {error}
            </Typography>
          )}

          <Typography variant="body1">
            <strong>Name:</strong>{" "}
            {userData.firstName
              ? `${userData.firstName} ${userData.lastName}`
              : "-"}
          </Typography>
          <Typography variant="body1">
            <strong>Email:</strong> {userData.emailAddress}
          </Typography>
          <Typography variant="body1">
            <strong>Phone Number:</strong> {userData.phoneNumber || "-"}
          </Typography>

          <Button
            variant="contained"
            color="primary"
            sx={{ mt: 4 }}
            onClick={handleOpenModal}
          >
            Change Password
          </Button>
        </Box>
      </Paper>

      {/* Change Password Modal */}
      <Modal
        open={openModal}
        onClose={handleCloseModal}
        aria-labelledby="change-password-modal-title"
        aria-describedby="change-password-modal-description"
      >
        <Box sx={style}>
          <Typography
            id="change-password-modal-title"
            variant="h6"
            component="h2"
            gutterBottom
          >
            Change Password
          </Typography>

          <TextField
            label="New Password"
            type="password"
            fullWidth
            margin="normal"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <TextField
            label="Confirm Password"
            type="password"
            fullWidth
            margin="normal"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <Button
            variant="contained"
            color="primary"
            sx={{ mt: 2 }}
            fullWidth
            onClick={handleChangePassword}
          >
            Update Password
          </Button>
        </Box>
      </Modal>
    </Box>
  );
}

export default Profile;
