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
import { useDispatch, useSelector } from "react-redux";
import { fetchProfile, fetchSubscription, fetchEligibility, updatePassword, selectProfileData, updateLocalSubscription } from "../../../store/profileSlice";
import { fetchPricing, upgradePlan, cancelSubscription, selectBillingData } from "../../../store/billingSlice";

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
  const dispatch = useDispatch();
  const { userData, subscriptionData, eligibilityData, loading, error } = useSelector(selectProfileData);
  const { plans, loadingPlans } = useSelector(selectBillingData);

  const [openPasswordModal, setOpenPasswordModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [openCancelDialog, setOpenCancelDialog] = React.useState(false);
  const [cancelLoading, setCancelLoading] = React.useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [openPricingDialog, setOpenPricingDialog] = useState(false);
  const [upgradingPlanId, setUpgradingPlanId] = useState(null);

  const teacherId = sessionStorage.getItem("teacherAccountId");
  const role = sessionStorage.getItem("userRole");

  const handleCancelSubscription = async () => {
    try {
      setCancelLoading(true);
      const res = await dispatch(cancelSubscription(subscriptionData.subscriptionId)).unwrap();
      
      setOpenCancelDialog(false);
      dispatch(updateLocalSubscription("CANCELED"));

      Swal.fire({
        title: "Subscription Cancelled",
        text: res.message,
        icon: "success",
        confirmButtonText: "OK",
      });

    } catch (err) {
      console.error(err);
      alert("Unable to cancel subscription. Please try again.");
    } finally {
      setCancelLoading(false);
    }
  };

  const handleUpgrade = async (plan, interval) => {
    try {
      const planKey = `${plan.title}-${interval}`;
      setUpgradingPlanId(planKey);

      const priceData = interval === "monthly" ? plan.monthly : plan.yearly;

      const body = {
        targetTier: plan.title,
        priceId: priceData.priceId,
        billingInterval: interval === "monthly" ? "Monthly" : "Yearly",
      };

      const res = await dispatch(upgradePlan({ 
        subscriptionId: subscriptionData.subscriptionId, 
        body 
      })).unwrap();

      Swal.fire({
        title: "Success",
        text: res.message || "Plan upgraded successfully",
        icon: "success",
        confirmButtonText: "OK",
      });

      setOpenPricingDialog(false);
      window.location.reload();

    } catch (err) {
      console.error(err);
      Swal.fire({
        title: "Error",
        text: "Failed to upgrade plan",
        icon: "error",
      });
    } finally {
      setUpgradingPlanId(null);
    }
  };

  const handleFetchPricing = () => {
    setOpenPricingDialog(true);
    dispatch(fetchPricing());
  };

  useEffect(() => {
    dispatch(fetchProfile({ role, teacherId }));
    if (role === "TEACHER") {
      dispatch(fetchSubscription(teacherId));
      dispatch(fetchEligibility(teacherId));
    }

    const handleUserDataUpdated = (event) => {
      if (event.detail?.type === "PROFILE_UPDATED") {
        dispatch(fetchProfile({ role, teacherId }));
      }
    };

    window.addEventListener("userDataUpdated", handleUserDataUpdated);
    return () =>
      window.removeEventListener("userDataUpdated", handleUserDataUpdated);
  }, [dispatch, role, teacherId]);

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      await dispatch(updatePassword(newPassword)).unwrap();
      alert("Password updated successfully!");
      setOpenPasswordModal(false);
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      alert("Failed to update password: " + err);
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
