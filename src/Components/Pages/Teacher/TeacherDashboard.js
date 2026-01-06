// import React from 'react';
// import { Typography, Box, Paper } from '@mui/material';

// function TeacherDashboard() {
//   return (
//     <Box sx={{ p: 3 }}>
//       {/* Dashboard Header */}
//       <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
//         <Typography variant="h4" gutterBottom>
//           Teacher Dashboard
//         </Typography>
//         <Typography variant="body1">
//           Welcome to the Teacher dashboard, where you can manage your classes, view student performance, and post announcements.
//         </Typography>
//       </Paper>
//     </Box>
//   );
// }

// export default TeacherDashboard;
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { CircularProgress } from "@mui/material";

const TeacherDashboard = () => {
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkSubscription = async () => {
      const authData = JSON.parse(sessionStorage.getItem("authData"));

      try {
        const res = await axios.get(
          `/api/v1/billing/subscriptions/${authData.accountId}`
        );

        if (!res.data || res.data.status !== "active") {
          navigate("/pricing");
        }
      } catch {
        navigate("/pricing");
      } finally {
        setLoading(false);
      }
    };

    checkSubscription();
  }, [navigate]);

  if (loading) return <CircularProgress />;

  return <div>Teacher Dashboard</div>;
};

export default TeacherDashboard;
