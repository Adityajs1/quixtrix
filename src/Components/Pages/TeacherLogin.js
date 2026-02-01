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
  CircularProgress,
} from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";

function TeacherLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loginError, setLoginError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loginStatus, setLoginStatus] = useState("idle");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const rememberedEmail = sessionStorage.getItem("rememberedEmail");
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  // 🔹 SUBSCRIPTION CHECK
  const checkSubscription = async (accountId) => {
    try {
      const token = sessionStorage.getItem("accessToken");

      const res = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/billing/subscriptions/${accountId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) return false;

      const data = await res.json();
      return (
        data &&
        ["ACTIVE", "TRIALING"].includes(data.status?.toUpperCase())
      );
    } catch (error) {
      console.error("Subscription check failed:", error);
      return false;
    }
  };

  const handleLogin = async () => {
    setLoginError("");
    setLoginStatus("idle");

    let hasError = false;
    if (!email) {
      setEmailError("Email is required");
      hasError = true;
    } else setEmailError("");

    if (!password) {
      setPasswordError("Password is required");
      hasError = true;
    } else setPasswordError("");

    if (hasError) return;

    setLoading(true);

    try {
      // 🔹 LOGIN
      const res = await fetch(
        "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            emailAddress: email,
            password: password,
            accountType: "TEACHER",
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        Swal.fire("Unauthorized", "Incorrect username or password", "error");
        setLoading(false);
        return;
      }

      sessionStorage.setItem("accessToken", data.accessToken);

      if (rememberMe) {
        sessionStorage.setItem("rememberedEmail", email);
        sessionStorage.setItem("rememberMe", "true");
      } else {
        sessionStorage.removeItem("rememberedEmail");
        sessionStorage.removeItem("rememberMe");
      }

      // 🔹 AUTHENTICATE
      const authRes = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/authenticate?token=${data.accessToken}`,
        { method: "POST", headers: { "Content-Type": "application/json" } }
      );

      if (!authRes.ok) {
        Swal.fire("Unauthorized", "Access denied", "error");
        setLoading(false);
        return;
      }

      const result = await authRes.json();
      const authority = result.authorities?.[0]?.authority;
      const claims = result.principal?.claims || {};
      const accountId = claims?.accountId || "";

      sessionStorage.setItem("userRole", authority);
      sessionStorage.setItem("username", result.username || email);
      sessionStorage.setItem("emailAddress", claims?.emailAddress || email);
      sessionStorage.setItem("firstName", claims?.firstName || "");
      sessionStorage.setItem("lastName", claims?.lastName || "");
      sessionStorage.setItem("phoneNumber", claims?.phoneNumber || "");

      if (authority === "TEACHER" && accountId) {
        sessionStorage.setItem("teacherAccountId", accountId);

        // 🔴 SUBSCRIPTION CHECK
        const hasSubscription = await checkSubscription(accountId);

        if (!hasSubscription) {
          Swal.fire({
            title: "Subscription Required",
            text: "You need to buy a subscription to continue.",
            icon: "warning",
            confirmButtonText: "Buy Subscription",
            allowOutsideClick: false,
          }).then(() => navigate("/pricing"));

          setLoading(false);
          return;
        }
      }

      // ✅ SUCCESS
      Swal.fire({
        title: "Login Successful!",
        text: "You have successfully logged in.",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => {
            navigate("/teacher-dashboard");
            window.location.reload();
          });
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "82vh",
        backgroundColor: "#f5f5f5",
      }}
    >
      <Paper elevation={3} sx={{ p: 4, width: 400 }}>
        {loginError && <Alert severity="error">{loginError}</Alert>}

        <Typography variant="h5" align="center" gutterBottom>
          Login to Quixtrix
        </Typography>

        <Typography>Email</Typography>
        <TextField
          fullWidth
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Typography sx={{ mt: 2 }}>Password</Typography>
        <TextField
          fullWidth
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <FormControlLabel
          control={
            <Checkbox
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
          }
          label="Remember Me"
        />

        <Button
          fullWidth
          variant="contained"
          sx={{ mt: 3 }}
          onClick={handleLogin}
        >
          {loading ? <CircularProgress size={24} /> : "Login"}
        </Button>

        <Box sx={{ textAlign: "center", mt: 2 }}>
          <Link
            component="button"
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

export default TeacherLogin;
