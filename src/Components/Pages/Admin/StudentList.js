import React, { useEffect, useState } from 'react';
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, TextField, Button } from '@mui/material';
import { getAccessToken } from './api'; // Adjust the path to your API utility file
import {
  Grid,
  Card,
  CardContent,
  Avatar,
} from "@mui/material";
function AdminStudentTable() {
  const [students, setStudents] = useState([]);
  const [teacherId, setTeacherId] = useState('');

  const fetchStudents = async () => {
    const accessToken = getAccessToken(); // Retrieve the access token
    const apiUrl = teacherId
      ? `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students?pageNumber=1&pageSize=50`
      : `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/students?pageNumber=1&pageSize=50`;

    try {
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${accessToken}`, // Include the access token in the header
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStudents(data);
      } else {
        console.error('Failed to fetch students:', response.statusText);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleFilterByTeacher = () => {
    fetchStudents(); // Refetch with the current teacherId
  };

  return (
<Paper elevation={3} sx={{ p: 4 }}>
  <Typography variant="h5" gutterBottom>
    Students List (Admin)
  </Typography>

  <Box display="flex" justifyContent="flex-start" mb={2}>
    <TextField
      label="Filter by Teacher ID"
      variant="outlined"
      value={teacherId}
      onChange={(e) => setTeacherId(e.target.value)}
      sx={{
        width: '300px',
        '& .MuiInputBase-root': {
          height: '40px',
        },
        '& .MuiOutlinedInput-input': {
          padding: '10px',
        },
      }}
    />
    <Button variant="contained" color="primary" onClick={handleFilterByTeacher} sx={{ ml: 2, height: 40 }}>
      Filter
    </Button>
  </Box>

  <Grid container spacing={3}>
    {students.length > 0 ? (
      students.map((student, index) => (
        <Grid item xs={12} sm={4} md={4} lg={4} key={student.studentId || index}>
          <Card
            sx={{
              width: 400,
              m: 2,
              p: 2,
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              background: 'rgba(255, 255, 255, 0.1)',
              boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '16px',
              transition: 'transform 0.2s',
              '&:hover': {
                transform: 'scale(1.02)',
                boxShadow: 6,
              },
            }}
            onClick={() => handleStudentClick(student)} // optional, if you want clickable cards
          >
            <Avatar
              // You can replace the src with student photo if available, else a placeholder
              src="" 
              alt={`${student.firstName} ${student.lastName}`}
              sx={{ width: 56, height: 56, marginBottom: 2 }}
            />
            <CardContent sx={{ padding: 0 }}>
              <Typography variant="subtitle1" fontWeight="bold">
                {student.firstName} {student.lastName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {student.emailAddress || 'Email not provided'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {student.phoneNumber || 'Phone not provided'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Student ID: {student.studentId}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))
    ) : (
      <Grid item xs={12}>
        <Typography align="center">No students found.</Typography>
      </Grid>
    )}
  </Grid>
</Paper>

  );
}

export default AdminStudentTable;