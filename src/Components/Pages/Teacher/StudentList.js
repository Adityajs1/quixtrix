import React, { useEffect, useState } from 'react';
import { Paper, Typography, TextField } from '@mui/material';
import DataTable from 'react-data-table-component';
import { getAccessToken } from '../../../API/Auth';

function TeacherStudentTable() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchStudents = async () => {
      const accessToken = getAccessToken();
      const teacherId = localStorage.getItem('teacherAccountId');

      if (!teacherId) {
        console.error('Teacher ID is not set in localStorage');
        setError('Teacher ID is missing. Please log in again.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students?pageNumber=1&pageSize=50`,
          {
            method: 'GET',
            headers: {
              accept: 'application/json',
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          setStudents(data);
        } else {
          setError(`Failed to fetch students: ${response.statusText}`);
        }
      } catch (error) {
        setError(`Error fetching students: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  if (loading) {
    return <Typography>Loading students...</Typography>;
  }

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  const filteredStudents = students.filter((student) =>
    `${student.firstName} ${student.lastName}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase()) ||
    (student.emailAddress && student.emailAddress.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (student.phoneNumber && student.phoneNumber.includes(searchQuery))
  );

  const columns = [
    {
      name: 'Student Name',
      selector: (row) => `${row.firstName} ${row.lastName}`,
      sortable: true,
    },
    {
      name: 'Email',
      selector: (row) => row.emailAddress || 'N/A',
      sortable: true,
    },
    {
      name: 'Phone Number',
      selector: (row) => row.phoneNumber || 'N/A',
      sortable: true,
    },
    {
      name: 'Student ID',
      selector: (row) => row.studentId,
      sortable: true,
    },
  ];

  return (
    <Paper elevation={3} sx={{ p: 4 }}>
      <Typography variant="h5" gutterBottom>
        Students List
      </Typography>
      <TextField
        placeholder="Search Teachers"
        variant="outlined"
        onChange={(e) => setSearchQuery(e.target.value)}
        sx={{
        height: '35px', // Set a reasonable height
        '& .MuiInputBase-root': {
          height: '100%', // Ensures the inner input respects the height
        },
        '& .MuiOutlinedInput-input': {
          padding: '8px', // Adjust padding for better appearance
        },
      }}
      />
      <DataTable
        columns={columns}
        data={filteredStudents}
        pagination
        highlightOnHover
        responsive
        noHeader
      />
    </Paper>
  );
}

export default TeacherStudentTable;