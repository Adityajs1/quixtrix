import React from 'react';
import { Typography, Box, Paper } from '@mui/material';

function TeacherDashboard() {
  return (
    <Box sx={{ p: 3 }}>
      {/* Dashboard Header */}
      <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Teacher Dashboard
        </Typography>
        <Typography variant="body1">
          Welcome to the Teacher dashboard, where you can manage your classes, view student performance, and post announcements.
        </Typography>
      </Paper>
    </Box>
  );
}

export default TeacherDashboard;