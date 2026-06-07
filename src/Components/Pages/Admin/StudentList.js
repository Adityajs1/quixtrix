import React, { useEffect, useState } from 'react';
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, TextField, Button, CircularProgress, Box } from '@mui/material';
import { handleSessionExpired } from '../../../API/Auth';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStudents, selectAllStudents, selectStudentsLoading, selectStudentsError } from '../../../store/studentSlice';

function AdminStudentTable() {
  const dispatch = useDispatch();
  const students = useSelector(selectAllStudents);
  const loading = useSelector(selectStudentsLoading);
  const error = useSelector(selectStudentsError);

  const [teacherId, setTeacherId] = useState('');

  useEffect(() => {
    dispatch(fetchStudents({ teacherId: '' }));
  }, [dispatch]);

  const handleFilterByTeacher = () => {
    dispatch(fetchStudents({ teacherId }));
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

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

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
            {loading && students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : students.length > 0 ? (
              students.map((student, index) => (
                <TableRow key={student.studentId || index}>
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