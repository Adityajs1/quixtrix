import React, { useState, useEffect } from "react";
import {
  TextField,
  Button,
  Alert,
  Typography,
  Box,
  Paper,
  Link,
  FormControlLabel,
  Checkbox,
  CircularProgress
} from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";

function StudentLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loginError, setLoginError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [inputStatus, setInputStatus] = useState("default"); // "default", "error", "success"
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const rememberedEmail = sessionStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = async () => {
    setLoginError("");
    setInputStatus("default");
    let hasError = false;

    if (!email) {
      setEmailError("Email is required");
      hasError = true;
    } else {
      setEmailError("");
    }

    if (!password) {
      setPasswordError("Password is required");
      hasError = true;
    } else {
      setPasswordError("");
    }

    if (hasError) return;
    setLoading(true);
    try {
      const res = await fetch(
        "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            emailAddress: email,
            password: password,
            accountType: "STUDENT",
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setInputStatus("error");
        Swal.fire({
          title: "Unauthorized",
          text: "Incorrect username or password",
          icon: "error",
          confirmButtonText: "Try Again",
        });
        return;
      }

      if (rememberMe) {
        sessionStorage.setItem("rememberedEmail", email);
        sessionStorage.setItem("rememberMe", "true");
        sessionStorage.setItem("accessToken", data.accessToken);
      } else {
        sessionStorage.removeItem("rememberedEmail");
        sessionStorage.removeItem("rememberedPassword");
        sessionStorage.removeItem("rememberMe");
        sessionStorage.setItem("accessToken", data.accessToken);
      }
      const authRes = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/authenticate?token=${data.accessToken}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        }
      );

      if (authRes.ok) {
        const result = await authRes.json();

        const authority = result.authorities?.[0]?.authority;
        const claims = result.principal?.claims || {};
        const accountId = claims?.accountId || "";
        const studentID = claims?.studentId || "";
        const username = result.username || email;

        sessionStorage.setItem("userRole", authority);
        sessionStorage.setItem("username", username);
        sessionStorage.setItem("emailAddress", claims?.emailAddress || email); // fallback to login email
        sessionStorage.setItem("firstName", claims?.firstName || "");
        sessionStorage.setItem("lastName", claims?.lastName || "");
        sessionStorage.setItem("phoneNumber", claims?.phoneNumber || "");
        if (authority === "TEACHER" || authority === "STUDENT") {
          sessionStorage.setItem("teacherAccountId", accountId || null);
        }
        if (authority === "STUDENT") {
        sessionStorage.setItem("studentAccountId", studentID || null);
        }
        sessionStorage.setItem("accountId", accountId || null);

        setInputStatus("success");

        Swal.fire({
          title: "Login Successful!",
          text: "You have successfully logged in.",
          icon: "success",
          // confirmButtonText: "OK",
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true,
          customClass: {popup: "swal-custom"},
          didOpen: (popup) => {
            popup.style.minHeight = "350px";
            popup.style.padding = "2rem";
            }
        }).then(() => {
          // setTimeout(() => {
            navigate("/student-dashboard");
            window.location.reload();
        //   }, 500);
        });
      } else {
        Swal.fire({
          title: "Unauthorized",
          text: "You are not authorized to access this resource.",
          icon: "error",
          confirmButtonText: "Try Again",
        });
        navigate("/unauthorized");
      }
    } catch (err) {
      setLoginError(err.message);
      setInputStatus("error");
      Swal.fire({
        title: "Error",
        text: err.message,
        icon: "error",
        confirmButtonText: "Close",
      });
    } finally {
      setLoading(false);
    }
  };

  const getInputBorderColor = () => {
    switch (inputStatus) {
      case "error":
        return "red";
      case "success":
        return "green";
      default:
        return "rgba(0, 0, 0, 0.23)";
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "82.3vh",
        overflow: "hidden",
        backgroundColor: "#f5f5f5",
      }}
    >
      <Paper elevation={3} sx={{ p: 4, width: 400, border: "1px solid #ccc" }}>
        {loginError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {loginError}
          </Alert>
        )}

        <Typography variant="h5" align="center" gutterBottom>
          Login to Quixtrix
        </Typography>

        <Typography variant="subtitle1" sx={{ mt: 2, fontWeight: "bold" }}>
          Email
        </Typography>
        <TextField
          placeholder="Enter your email"
          fullWidth
          margin="dense"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setEmailError("");
            setLoginError("");
            setInputStatus("default");
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              "& fieldset": {
                borderColor: getInputBorderColor(),
              },
            },
          }}
        />
        {emailError && (
          <Typography variant="body2" color="error">
            {emailError}
          </Typography>
        )}

        <Typography variant="subtitle1" sx={{ mt: 2, fontWeight: "bold" }}>
          Password
        </Typography>
        <TextField
          type="password"
          placeholder="Enter your password"
          fullWidth
          margin="dense"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setPasswordError("");
            setLoginError("");
            setInputStatus("default");
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              "& fieldset": {
                borderColor: getInputBorderColor(),
              },
            },
          }}
        />
        {passwordError && (
          <Typography variant="body2" color="error">
            {passwordError}
          </Typography>
        )}

        <Box sx={{ display: "flex", justifyContent: "flex-start", mt: 2 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
            }
            label="Remember Me"
          />
        </Box>

        <Button
          variant="contained"
          color="primary"
          fullWidth
          sx={{ mt: 3 }}
          onClick={handleLogin}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : "Login"}
        </Button>

        <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
          <Link
            component="button"
            variant="body2"
            onClick={() =>
              navigate("/forgot-password", {
                state: { from: location.pathname },
              })
            }
          >
            Forgot Password?
          </Link>
        </Box>

        {location.pathname === "/teacher-login" && (
          <Box sx={{ mt: 2, textAlign: "center" }}>
            <Typography variant="body2">
              Don’t have an account?{" "}
              <Link component="button" onClick={() => navigate("/signup")}>
                Sign Up for Quixtrix
              </Link>
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
}

export default StudentLogin;
