import React, { useState, useEffect, lazy, Suspense } from "react";
import {
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Modal,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from "@mui/material";
import axios from "axios";
import { getAccessToken, handleSessionExpired } from "../../../API/Auth";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";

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
  const [eligibilityData, setEligibilityData] = useState(null);
  const [openCancelDialog, setOpenCancelDialog] = React.useState(false);
  const [cancelLoading, setCancelLoading] = React.useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [openPricingDialog, setOpenPricingDialog] = useState(false);
  const [plans, setPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [upgradingPlan, setUpgradingPlan] = useState(null);

  const teacherId = sessionStorage.getItem("teacherAccountId");
  const handleCancelSubscription = async () => {
  try {
    setCancelLoading(true);

    const token = sessionStorage.getItem("accessToken");

    const res = await fetch(
      `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/billing/subscriptions/${subscriptionData.subscriptionId}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!res.ok) {
      throw new Error("Failed to cancel subscription");
    }

    setOpenCancelDialog(false);

    // OPTIONAL: update UI
    setSubscriptionData({
      ...subscriptionData,
      status: "CANCELED",
    });
    let data = await res.json();
    Swal.fire({
      title: "Subscription Cancelled",
      text: data.message,
      icon: "success",
      confirmButtonText: "Subscription Cancelled",
      allowOutsideClick: false,
    }).then(() => navigate("/dashboard/profile"));

  } catch (err) {
    console.error(err);
    alert("Unable to cancel subscription. Please try again.");
  } finally {
    setCancelLoading(false);
  }
};
const handleUpgrade = async (plan, interval) => {
  try {
    setUpgradingPlan(`${plan.title}-${interval}`);

    const token = sessionStorage.getItem("accessToken");

    const priceData =
      interval === "monthly" ? plan.monthly : plan.yearly;

    const body = {
      targetTier: plan.title,
      priceId: priceData.priceId,
      billingInterval: interval === "monthly" ? "Monthly" : "Yearly",
    };

    const res = await fetch(
      `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/billing/subscriptions/${subscriptionData.subscriptionId}/upgrade`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      }
    );

    if (!res.ok) {
      throw new Error("Upgrade failed");
    }

    const data = await res.json();

    Swal.fire({
      title: "Success",
      text: data.message || "Plan upgraded successfully",
      icon: "success",
      confirmButtonText: "OK",
    });

    setOpenPricingDialog(false);

    // OPTIONAL: refresh subscription data
    window.location.reload();

  } catch (err) {
    console.error(err);

    Swal.fire({
      title: "Error",
      text: "Failed to upgrade plan",
      icon: "error",
    });
  } finally {
    setUpgradingPlan(null);
  }
};
const fetchPricing = async () => {
  try {
    setOpenPricingDialog(true);
    setLoadingPlans(true);

    const res = await axios.get(
      `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/billing/prices`
    );

    const activePrices = res.data.filter(
      (item) => item.active && item.interval
    );

    const groupedPlans = {};

    activePrices.forEach((item) => {
      if (!groupedPlans[item.planName]) {
        groupedPlans[item.planName] = {
          title: item.planName,
          monthly: null,
          yearly: null,
        };
      }

      const price = item.unitAmount / 100;

      const priceData = {
        price,
        priceId: item.priceId,
        maxPerPlan: Number(item.metadata?.maxPerPlan || 0),
        extraStudentPrice: item.metadata?.newAccount
          ? Number(item.metadata.newAccount)
          : null,
      };

      if (item.interval === "monthly") {
        groupedPlans[item.planName].monthly = priceData;
      }

      if (item.interval === "yearly") {
        groupedPlans[item.planName].yearly = priceData;
      }
    });

    setPlans(Object.values(groupedPlans));
    setOpenPricingDialog(true);
  } catch (error) {
    console.error("Failed to fetch pricing", error);
  } finally {
    setLoadingPlans(false);
  }
};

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
            const eligibilityResponse = await fetch(
              `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students/add-eligibility`,
              {
                headers: {
                  accept: 'application/json',
                  Authorization: `Bearer ${accessToken}`,
                },
              }
            );
            if (eligibilityResponse.ok) {
              const eligibilityData = await eligibilityResponse.json();
              console.log('eligibilityData ',eligibilityData);
              setEligibilityData(eligibilityData);
            } else {
              setError(`Failed to Add students: ${eligibilityResponse.statusText}`);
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
    <Box
  sx={{
    p: { xs: 2, sm: 4 },
    width: "100%",
    maxWidth: "100%",
  }}
>
      <Paper
        elevation={3}
        sx={{
          width: "100%",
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
    elevation={0}
    sx={{
      mt: 3,
      p: { xs: 2.5, sm: 3 },
      borderRadius: 3,
      backgroundColor: "#eef7fb",
      border: "1px solid #d6ecf5",
    }}
  >
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "2.2fr 1fr" },
        gap: 3,
        alignItems: "stretch",
      }}
    >
      {/* LEFT */}
      <Box>
        {/* Header */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Typography variant="h6" fontWeight={700}>
            {subscriptionData.planName}
          </Typography>

          <Box
            sx={{
              px: 1.5,
              py: 0.4,
              fontSize: 12,
              fontWeight: 600,
              borderRadius: 10,
              backgroundColor:
                subscriptionData.status === "TRIALING"
                  ? "#fff3cd"
                  : "#e6f4ea",
              color:
                subscriptionData.status === "TRIALING"
                  ? "#856404"
                  : "#1e7e34",
            }}
          >
            {subscriptionData.status}
          </Box>
        </Box>

        {/* Info */}
        <Box sx={{ mt: 1.5, fontSize: 14, color: "#1f2937" }}>
          <Typography>
            <strong>Started:</strong>{" "}
            {new Date(
              subscriptionData.currentPeriodStart
            ).toLocaleDateString()}
          </Typography>

          <Typography>
            <strong>Ends:</strong>{" "}
            {new Date(
              subscriptionData.currentPeriodEnd
            ).toLocaleDateString()}
          </Typography>

          <Typography>
            <strong>Added Students:</strong> {eligibilityData?.currentStudents}
          </Typography>
          <Typography>
            <strong>Students Limit:</strong> {eligibilityData?.baseLimit}
          </Typography>
          <Typography>
            <strong>Remaining Students:</strong> {eligibilityData?.remainingSlots}
          </Typography>
        </Box>

        {/* Actions */}
        <Box
          sx={{
            mt: 2.5,
            display: "flex",
            gap: 1.5,
            flexWrap: "wrap",
          }}
        >
          <Button
            size="small"
            variant="contained"
            onClick={fetchPricing}
            disabled={loadingPlans}
            sx={{
              px: 3,
              backgroundColor: "#f4b400",
              color: "#1f2937",
              fontWeight: 600,
              "&:hover": { backgroundColor: "#e0a800" },
            }}
          >
            {loadingPlans ? (
              <CircularProgress size={20} sx={{ color: "#1f2937" }} />
            ) : (
              "Upgrade"
            )}
          </Button>

          <Button
            size="small"
            variant="outlined"
            sx={{ px: 3, fontWeight: 500, backgroundColor: "#ff0000", color: "#ffffff" }}
            onClick={() => setOpenCancelDialog(true)}
          >
            Cancel Subscription
          </Button>
        </Box>
      </Box>

      {/* RIGHT */}
      <Box
        sx={{
          backgroundColor: "#a8ddeb",
          borderRadius: 3,
          p: 2.5,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 600,
            color: "#0b3c49",
          }}
        >
          Next payment
        </Typography>

        <Typography
          variant="h5"
          fontWeight={700}
          sx={{ my: 1, color: "#0b3c49" }}
        >
          After Trial
        </Typography>

        <Typography sx={{ fontSize: 13, color: "#0b3c49" }}>
          on{" "}
          {new Date(
            subscriptionData.currentPeriodEnd
          ).toLocaleDateString()}
        </Typography>

        <Button
          variant="outlined"
          size="small"
          sx={{
            mt: 2,
            fontWeight: 600,
            borderColor: "#0b3c49",
            color: "#0b3c49",
            "&:hover": {
              backgroundColor: "rgba(11,60,73,0.08)",
            },
          }}
        >
          Edit payment method
        </Button>
      </Box>
    </Box>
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
      <Dialog
  open={openCancelDialog}
  onClose={() => !cancelLoading && setOpenCancelDialog(false)}
  maxWidth="xs"
  fullWidth
>
  <DialogTitle sx={{ fontWeight: 700 }}>
    Cancel Subscription
  </DialogTitle>

  <DialogContent>
    <Typography sx={{ fontSize: 14, color: "text.secondary" }}>
      Are you sure you want to cancel your subscription?
      <br />
      This action cannot be undone.
    </Typography>
  </DialogContent>

  <DialogActions sx={{ px: 3, pb: 2 }}>
    <Button
      variant="outlined"
      disabled={cancelLoading}
      onClick={() => setOpenCancelDialog(false)}
    >
      No
    </Button>

    <Button
      variant="contained"
      color="error"
      disabled={cancelLoading}
      onClick={handleCancelSubscription}
      startIcon={
        cancelLoading ? <CircularProgress size={18} /> : null
      }
    >
      Yes, Cancel
    </Button>
  </DialogActions>
</Dialog>
<Dialog
  open={openPricingDialog}
  onClose={() => setOpenPricingDialog(false)}
  fullWidth
  maxWidth="md"
>
  <DialogTitle sx={{ fontWeight: 700 }}>
    Upgrade Plan
  </DialogTitle>

  <DialogContent>
    {loadingPlans ? (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px" py={4}>
        <CircularProgress />
      </Box>
    ) : (
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "1fr 1fr",
            md: "1fr 1fr 1fr",
          },
          gap: 2,
          mt: 1,
        }}
      >
        {plans.map((plan, index) => (
          <Paper
            key={index}
            sx={{
              p: 2,
              borderRadius: 3,
              border: "1px solid #e0e0e0",
              textAlign: "center",
            }}
          >
            <Typography fontWeight={700} mb={1}>
              {plan.title}
            </Typography>

            {plan.monthly && (
              <Typography variant="h6">
                ₹{plan.monthly.price}/mo
              </Typography>
            )}

            {plan.yearly && (
              <Typography variant="body2" color="text.secondary">
                ₹{plan.yearly.price}/yr
              </Typography>
            )}

            <Typography mt={1} fontSize={13}>
              Students Limit:{" "}
              {plan.monthly?.maxPerPlan || plan.yearly?.maxPerPlan}
            </Typography>

            <Button
  fullWidth
  variant="contained"
  sx={{ mt: 2 }}
  onClick={() => handleUpgrade(plan, "monthly")}
  disabled={upgradingPlan === `${plan.title}-monthly`}
>
  {upgradingPlan === `${plan.title}-monthly` ? (
    <CircularProgress size={20} color="inherit" />
  ) : (
    "Choose Monthly"
  )}
</Button>

{plan.yearly && (
  <Button
    fullWidth
    variant="outlined"
    sx={{ mt: 1 }}
    onClick={() => handleUpgrade(plan, "yearly")}
    disabled={upgradingPlan === `${plan.title}-yearly`}
  >
    {upgradingPlan === `${plan.title}-yearly` ? (
      <CircularProgress size={20} />
    ) : (
      "Choose Yearly"
    )}
  </Button>
)}
          </Paper>
        ))}
      </Box>
    )}
  </DialogContent>

  <DialogActions>
    <Button onClick={() => setOpenPricingDialog(false)}>
      Close
    </Button>
  </DialogActions>
</Dialog>

    </Box>
  );
}

export default Profile;
