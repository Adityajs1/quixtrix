import React, { useState, useEffect, lazy, Suspense } from "react";
import {
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Modal,
  Avatar,
} from "@mui/material";
import { getAccessToken, handleSessionExpired } from "../../../API/Auth";

// Dynamic imports
const EditProfileTeacher = lazy(() => import("../Teacher/editprofile"));
const EditProfileAdmin = lazy(() => import("../Admin/editprofile"));
const EditProfileStudent = lazy(() => import("../Student/editprofile"));

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  bgcolor: "background.paper",
  borderRadius: 2,
  boxShadow: 24,
  p: { xs: 2, sm: 3, md: 4 },
  width: { xs: "90%", sm: 400 },
};

function Profile() {
  const [userData, setUserData] = useState({});
  const [openPasswordModal, setOpenPasswordModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [subscriptionData, setSubscriptionData] = useState(null);


  const teacherId = sessionStorage.getItem("teacherAccountId");

  useEffect(() => {
    const fetchProfileData = async () => {
      const accessToken = getAccessToken();

      try {
        if (!accessToken) {
          console.error("Access token not found.");
          return;
        }

        let response;
        let data;

        if (sessionStorage.getItem("userRole") === "TEACHER") {
          response = await fetch(
            `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}`,
            {
              method: "GET",
              headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
              },
            }
          );

          if (response.status === 401) {
            handleSessionExpired();
            return;
          }

          data = await response.json();
          setUserData(data);
          sessionStorage.setItem(
            "userData",
            JSON.stringify({ principal: { claims: data } })
          );
          const subRes = await fetch(
              `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/billing/subscriptions/${teacherId}`,
              {
                method: "GET",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${accessToken}`,
                },
              }
            );

            if (subRes.ok) {
              const subData = await subRes.json();
              setSubscriptionData(subData);
            }
          
        } else {
          response = await fetch(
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

          if (response.status === 401) {
            handleSessionExpired();
            return;
          }

          data = await response.json();
          if (data?.principal?.claims) {
            setUserData(data.principal.claims);
          }
        }

        if (!response.ok) {
          const errorData = await response.json();
          setError(errorData.detail || "Failed to fetch user data");
        }
      } catch (error) {
        setError("An error occurred while fetching user data.");
      }
    };

    fetchProfileData();

    const handleUserDataUpdated = (event) => {
      if (event.detail?.type === "PROFILE_UPDATED") {
        fetchProfileData();
      }
    };

    window.addEventListener("userDataUpdated", handleUserDataUpdated);
    return () =>
      window.removeEventListener("userDataUpdated", handleUserDataUpdated);
  }, []);

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const accessToken = getAccessToken();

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

      if (response.status === 401) {
        handleSessionExpired();
        return;
      }

      if (response.ok) {
        alert("Password updated successfully!");
        setOpenPasswordModal(false);
        setNewPassword("");
        setConfirmPassword("");
      } else {
        const errorData = await response.json();
        alert(
          "Failed to update password: " +
            (errorData.message || "Unknown error")
        );
      }
    } catch (error) {
      alert("An error occurred while updating the password.");
    }
  };

  const renderEditProfileComponent = () => {
    switch (userData.personType) {
      case "teacher":
        return (
          <EditProfileTeacher
            userData={userData}
            accessToken={getAccessToken()}
            teacherId={userData.teacherId}
            onClose={() => setOpenEditModal(false)}
          />
        );
      case "ADMIN":
        return <EditProfileAdmin userData={userData} />;
      case "STUDENT":
        return <EditProfileStudent userData={userData} />;
      default:
        return <Typography>Invalid user type</Typography>;
    }
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 4 }, maxWidth: 900, mx: "auto" }}>
      <Paper
        elevation={3}
        sx={{
          p: { xs: 2, sm: 4 },
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          gap: 3,
        }}
      >
        <Avatar
          alt="Profile Picture"
          src="https://images.surferseo.art/b83a6c68-59ac-433d-8f04-beb0bae881cf.jpeg"
          sx={{
            width: { xs: 70, sm: 80 },
            height: { xs: 70, sm: 80 },
            alignSelf: { xs: "center", sm: "flex-start" },
          }}
        />

        <Box sx={{ width: "100%" }}>
          <Typography
            variant="h4"
            gutterBottom
            sx={{ fontSize: { xs: "1.5rem", sm: "2rem" } }}
          >
            My Profile
          </Typography>

          {error && <Typography color="error">{error}</Typography>}

          <Typography>
            <strong>Name:</strong>{" "}
            {userData.firstName
              ? `${userData.firstName} ${userData.lastName}`
              : "-"}
          </Typography>
          <Typography>
            <strong>Email:</strong> {userData.emailAddress}
          </Typography>
          <Typography>
            <strong>Phone Number:</strong> {userData.phoneNumber || "-"}
          </Typography>
          {subscriptionData && (
            <Paper
              elevation={2}
              sx={{
                mt: 3,
                p: 3,
                borderRadius: 2,
                background:
                  subscriptionData.status === "TRIALING"
                    ? "linear-gradient(135deg, #fff7e6, #ffffff)"
                    : "linear-gradient(135deg, #e3f2fd, #ffffff)",
                border: "1px solid",
                borderColor:
                  subscriptionData.status === "TRIALING"
                    ? "#ffcc80"
                    : "#90caf9",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Typography variant="h6" fontWeight={600}>
                  Subscription
                </Typography>

                <Box
                  sx={{
                    px: 2,
                    py: 0.5,
                    borderRadius: 5,
                    fontSize: 13,
                    fontWeight: 600,
                    color:
                      subscriptionData.status === "TRIALING"
                        ? "#e65100"
                        : "#0d47a1",
                    backgroundColor:
                      subscriptionData.status === "TRIALING"
                        ? "#ffe0b2"
                        : "#bbdefb",
                  }}
                >
                  {subscriptionData.status}
                </Box>
              </Box>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2,
                }}
              >
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Start Date
                  </Typography>
                  <Typography fontWeight={500}>
                    {new Date(
                      subscriptionData.currentPeriodStart
                    ).toLocaleDateString()}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="caption" color="text.secondary">
                    End Date
                  </Typography>
                  <Typography fontWeight={500}>
                    {new Date(
                      subscriptionData.currentPeriodEnd
                    ).toLocaleDateString()}
                  </Typography>
                </Box>
              </Box>

              {subscriptionData.status === "TRIALING" && (
                <Typography
                  sx={{ mt: 2, fontSize: 13, color: "#e65100" }}
                >
                  ⚠ Your trial will end soon. Please upgrade to avoid service interruption.
                </Typography>
              )}
            </Paper>
          )}

          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: 2,
              mt: 4,
            }}
          >
            <Button
              variant="contained"
              color="primary"
              onClick={() => setOpenPasswordModal(true)}
              fullWidth={!!true}
            >
              Change Password
            </Button>

            {(userData.accountType === "TEACHER" ||
              userData.personType === "teacher") && (
              <Button
                variant="outlined"
                color="secondary"
                onClick={() => setOpenEditModal(true)}
                fullWidth={!!true}
              >
                Edit Profile
              </Button>
            )}
          </Box>
        </Box>
      </Paper>

      {/* Change Password Modal */}
      <Modal open={openPasswordModal} onClose={() => setOpenPasswordModal(false)}>
        <Box sx={modalStyle}>
          <Typography variant="h6" sx={{ mb: 2 }}>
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
            fullWidth
            sx={{ mt: 2 }}
            variant="contained"
            onClick={handleChangePassword}
          >
            Update Password
          </Button>
        </Box>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal open={openEditModal} onClose={() => setOpenEditModal(false)}>
        <Box
          sx={{
            ...modalStyle,
            width: { xs: "95%", sm: "80%", md: 600 },
            maxHeight: "90vh",
            overflowY: "auto",
          }}
        >
          <Suspense fallback={<Typography>Loading...</Typography>}>
            {renderEditProfileComponent()}
          </Suspense>
        </Box>
      </Modal>
    </Box>
  );
}

export default Profile;
