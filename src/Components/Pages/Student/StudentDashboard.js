import React from 'react';
import { Typography, Box, Paper } from '@mui/material';

function StudentDashboard() {
  return (
    <Box sx={{ p: 3 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Student Dashboard
        </Typography>
        <Typography variant="body1">
          Welcome to the Student dashboard, where you can view your enrolled courses, track your grades, and stay updated with notices.
        </Typography>
      </Paper>
    </Box>
  );
}

export default StudentDashboard;
