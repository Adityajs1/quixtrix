import React from "react";
import { AppBar, Toolbar, Typography, Box, Button } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";

function Header() {
  const navigate = useNavigate();

  // Check login and role
const token = sessionStorage.getItem("accessToken");

const isLoggedIn = token !== null && token !== "" && token !== "null" && token !== "undefined";
const userRole = sessionStorage.getItem("userRole");

  // Logo click handler
  const handleLogoClick = () => {
    console.log('isLoggedIn',isLoggedIn);
    console.log('token',localStorage.getItem("accessToken"));
    if (!isLoggedIn) {
      navigate("/");
      return;
    }

    if (userRole === "STUDENT") {
      navigate("/student-dashboard");
      return;
    }

    if (userRole === "TEACHER") {
      navigate("/teacher-dashboard");
      return;
    }

    // fallback (if some other role exists)
    navigate("/dashboard");
  };

  return (
    <AppBar
      position="static"
      sx={{
        backgroundColor: "#1976d2",
        px: { xs: 1, sm: 3 },
      }}
    >
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        {/* Left Section (Logo + Text) */}
        <Box
          onClick={handleLogoClick}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            cursor: "pointer",
          }}
        >
          <svg
            width="38"
            height="48"
            viewBox="0 0 42 52"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="1"
              y="1"
              width="40"
              height="50"
              rx="20"
              stroke="white"
              strokeWidth="2"
            />
            <path
              d="M18.5085 30.8864H23.7358L26.3636 34.267L28.9489 37.2784L33.821 43.3864H28.0824L24.7301 39.267L23.0114 36.8239L18.5085 30.8864ZM34.2614 26.4545C34.2614 29.6269 33.66 32.3258 32.4574 34.5511C31.2642 36.7765 29.6354 38.4763 27.571 39.6506C25.5161 40.8153 23.2055 41.3977 20.6392 41.3977C18.054 41.3977 15.7339 40.8106 13.679 39.6364C11.6241 38.4621 10 36.7623 8.80682 34.5369C7.61364 32.3116 7.01705 29.6174 7.01705 26.4545C7.01705 23.2822 7.61364 20.5833 8.80682 18.358C10 16.1326 11.6241 14.4375 13.679 13.2727C15.7339 12.0985 18.054 11.5114 20.6392 11.5114C23.2055 11.5114 25.5161 12.0985 27.571 13.2727C29.6354 14.4375 31.2642 16.1326 32.4574 18.358C33.66 20.5833 34.2614 23.2822 34.2614 26.4545ZM28.0256 26.4545C28.0256 24.3996 27.7178 22.6667 27.1023 21.2557C26.4962 19.8447 25.6392 18.7746 24.5312 18.0455C23.4233 17.3163 22.1259 16.9517 20.6392 16.9517C19.1525 16.9517 17.8551 17.3163 16.7472 18.0455C15.6392 18.7746 14.7775 19.8447 14.1619 21.2557C13.5559 22.6667 13.2528 24.3996 13.2528 26.4545C13.2528 28.5095 13.5559 30.2424 14.1619 31.6534C14.7775 33.0644 15.6392 34.1345 16.7472 34.8636C17.8551 35.5928 19.1525 35.9574 20.6392 35.9574C22.1259 35.9574 23.4233 35.5928 24.5312 34.8636C25.6392 34.1345 26.4962 33.0644 27.1023 31.6534C27.7178 30.2424 28.0256 28.5095 28.0256 26.4545Z"
              fill="#C70707"
            />
          </svg>

          <Typography
            variant="h6"
            sx={{
              color: "white",
              fontWeight: "bold",
              fontSize: { xs: "1.1rem", sm: "1.4rem", md: "1.7rem" },
            }}
          >
            Quixtrix
          </Typography>
        </Box>

        {/* Pricing Button */}
        {/* {!isLoggedIn && (
        <Button
          component={Link}
          to="/pricing"
          variant="contained"
          sx={{
            background: "white",
            color: "#1976d2",
            fontWeight: "bold",
            px: { xs: 1, sm: 2 },
            py: { xs: 0.5, sm: 1 },
            borderRadius: "20px",
            textTransform: "none",
            "&:hover": {
              background: "#e3e3e3",
            },
          }}
        >
          Pricing
        </Button>
        )} */}
      </Toolbar>
    </AppBar>
  );
}

export default Header;
