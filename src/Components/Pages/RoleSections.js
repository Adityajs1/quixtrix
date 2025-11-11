import React from "react";
import { Box, Paper, Typography, useMediaQuery } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { School, Group } from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";

function LoginSelection() {
  const navigate = useNavigate();
  const theme = useTheme();

  // Detect screen size (true if screen width < "sm" breakpoint)
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const handleBoxClick = () => {
    navigate("/teacher-login");
  };

  const handleBoxClick2 = () => {
    navigate("/student-login");
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "90vh",
        px: 2,
        py: 4,
        background: "linear-gradient(to bottom, #48c6ef, #6f86d6, #0033cc)",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          gap: isMobile ? 3 : 5,
          justifyContent: "center",
          alignItems: "center",
          width: "100%",
          maxWidth: 800,
        }}
      >
        {/* Student Box */}
        <Paper
          elevation={5}
          onClick={handleBoxClick2}
          sx={{
            p: isMobile ? 3 : 4,
            width: isMobile ? "100%" : 300,
            height: isMobile ? "auto" : 220,
            textAlign: "center",
            cursor: "pointer",
            transition: "transform 0.3s ease",
            borderRadius: 3,
            "&:hover": {
              transform: "scale(1.05)",
            },
          }}
        >
          <Box mb={2}>
            <School
              sx={{
                fontSize: isMobile ? 40 : 50,
                color: "#0033cc",
              }}
            />
          </Box>
          <Typography variant={isMobile ? "h6" : "h5"} sx={{ fontWeight: "bold", mb: 1 }}>
            Student
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ px: isMobile ? 1 : 2 }}
          >
            Login as a student to explore course materials and assignments.
          </Typography>
        </Paper>

        {/* Teacher Box */}
        <Paper
          elevation={5}
          onClick={handleBoxClick}
          sx={{
            p: isMobile ? 3 : 4,
            width: isMobile ? "100%" : 300,
            height: isMobile ? "auto" : 220,
            textAlign: "center",
            cursor: "pointer",
            transition: "transform 0.3s ease",
            borderRadius: 3,
            "&:hover": {
              transform: "scale(1.05)",
            },
          }}
        >
          <Box mb={2}>
            <Group
              sx={{
                fontSize: isMobile ? 40 : 50,
                color: "#0033cc",
              }}
            />
          </Box>
          <Typography variant={isMobile ? "h6" : "h5"} sx={{ fontWeight: "bold", mb: 1 }}>
            Teacher
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ px: isMobile ? 1 : 2 }}
          >
            Login as a teacher to create courses, assignments, and track student
            progress.
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
}

export default LoginSelection;
