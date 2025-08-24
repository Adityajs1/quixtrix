import React, { useEffect, useState } from 'react';
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, TextField, Button } from '@mui/material';
import { getAccessToken } from './api'; // Adjust the path to your API utility file
import { handleSessionExpired } from '../../../API/Auth';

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
        if (response.status === 401) {
          handleSessionExpired();
          return; 
        }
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
        Students
      </Typography>

      <TextField
        label="Filter by Teacher ID"
        variant="outlined"
        value={teacherId}
        onChange={(e) => setTeacherId(e.target.value)}
        sx={{ mb: 2, width: '300px' }}
      />
      <Button variant="contained" color="primary" onClick={handleFilterByTeacher} sx={{ ml: 2 }}>
        Filter
      </Button>

      <TableContainer component={Paper} sx={{ mt: 4 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Student Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone Number</TableCell>
              <TableCell>Student ID</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {students.length > 0 ? (
              students.map((student, index) => (
                <TableRow key={index}>
                  <TableCell>{`${student.firstName} ${student.lastName}`}</TableCell>
                  <TableCell>{student.emailAddress || 'N/A'}</TableCell>
                  <TableCell>{student.phoneNumber || 'N/A'}</TableCell>
                  <TableCell>{student.studentId}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No students found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}

export default AdminStudentTable;