import React, { useState } from "react";
import axios from "axios";
import {
  TextField,
  Button,
  Typography,
  Box,
  Stepper,
  Step,
  StepLabel,
} from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";

const steps = ["Request Code", "Verify Code", "Reset Password"];

const ForgotPassword = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [token, setToken] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/login";
  const handlePrevStep = () => {
    setActiveStep((prev) => prev - 1);
  };


  const handleSendCode = async () => {
    try {
      setActiveStep(1);
      await axios.post(
        "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exactTarget/shortcodes",
        {},
        {
          params: {
            notificationType: "PASSWORD_RESET",
            target: email,
          },
        }
      );
      setSuccess("Code sent to your email.");
      setError("");
      
    } catch (err) {
      setError("Failed to send code.");
      setSuccess("");
    }
  };

  const handleVerifyCode = async () => {
    try {
      const response = await axios.post(
        "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exactTarget/shortcodes/verify",
        {},
        {
          params: {
            notificationType: "PASSWORD_RESET",
            target: email,
            code,
          },
        }
      );
      setToken(response.data.id);
      setSuccess("Code verified.");
      setError("");
      setActiveStep(2);
    } catch (err) {
      setError("Invalid code.");
      setSuccess("");
    }
  };

  const handleResetPassword = async () => {
    try {
      await axios.put(
        "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/account-management/accounts/password-resets",
        {
          newPassword,
          passwordResetToken: token,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      setSuccess("Password has been reset successfully.");
      setError("");
      setActiveStep(3);
    } catch (err) {
      setError("Failed to reset password.");
      setSuccess("");
    }
  };


  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        backgroundColor: "#f4f4f4",
        p: 2,
      }}
    >
      <Box
        sx={{
          maxWidth: 500,
          width: "100%",
          p: 3,
          boxShadow: 3,
          borderRadius: 2,
          backgroundColor: "#fff",
        }}
      >
        <Typography variant="h5" gutterBottom>
          Forgot Password
        </Typography>
        <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 3 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {activeStep === 0 && (
          <>
            <TextField
              label="Email"
              fullWidth
              margin="normal"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button variant="contained" fullWidth onClick={handleSendCode}>
              Send Code
            </Button>
          </>
        )}

        {activeStep === 1 && (
          <>
            <TextField
              label="Verification Code"
              fullWidth
              margin="normal"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <Button variant="contained" fullWidth onClick={handleVerifyCode}>
              Verify Code
            </Button>
          </>
        )}

        {activeStep === 2 && (
          <>
            <TextField
              label="New Password"
              fullWidth
              type="password"
              margin="normal"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Button
              variant="contained"
              fullWidth
              onClick={handleResetPassword}
            >
              Reset Password
            </Button>
          </>
        )}

        {activeStep === 3 && (
          <Typography variant="h6" color="success.main" align="center" mt={2}>
            Your password has been successfully changed.
          </Typography>
        )}
        {activeStep > 0 && activeStep < 3 && (
          <Button
            variant="outlined"
            fullWidth
            sx={{ mt: 2 }}
            onClick={handlePrevStep}
          >
            Previous Step
          </Button>
        )}
        {error && (
          <Typography color="error" mt={2}>
            {error}
          </Typography>
        )}
        {success && (
          <Typography color="success.main" mt={2}>
            {success}
          </Typography>
        )}

        <Button
          variant="text"
          fullWidth
          sx={{ mt: 2 }}
          onClick={() => navigate(from)}
        >
          Back to Login
        </Button>
      </Box>
    </Box>
  );
};

export default ForgotPassword;
