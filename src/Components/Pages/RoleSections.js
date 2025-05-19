import React from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { School, Group } from '@mui/icons-material';

function LoginSelection() {
  const navigate = useNavigate();

  const handleBoxClick = () => {
    navigate('/teacher-login');
  };

  const handleBoxClick2 = () => {
    navigate('/student-login');
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(to bottom, #48c6ef, #6f86d6, #0033cc)',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          gap: 4,
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* Student Box */}
        <Paper
          elevation={5}
          onClick={handleBoxClick2}
          sx={{
            p: 4,
            width: 300,
            height: 220,
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'transform 0.3s ease',
            '&:hover': {
              transform: 'scale(1.05)',
            },
          }}
        >
         <Box mb={2}>
                <School fontSize="large" />
              </Box>
          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
            Student
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Loginss as a student to explore course materials and assignments.
          </Typography>
        </Paper>

        {/* Teacher Box */}
        <Paper
          elevation={5}
          onClick={handleBoxClick}
          sx={{
            p: 4,
            width: 300,
            height: 220,
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'transform 0.3s ease',
            '&:hover': {
              transform: 'scale(1.05)',
            },
          }}
        >
           <Box mb={2}>
                <Group fontSize="large" />
              </Box>
          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
            Teacher
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Login as a teacher to create courses, assignments, and track student progress.
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
}

export default LoginSelection;
