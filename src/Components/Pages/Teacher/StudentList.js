import React, { useEffect, useState } from 'react';
import {
  Paper,
  Typography,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box
} from '@mui/material';
import { Grid } from '@mui/material';
import DataTable from 'react-data-table-component';
import { getAccessToken } from '../../../API/Auth';

function TeacherStudentTable() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [formData, setFormData] = useState({});

  const teacherId = localStorage.getItem('teacherAccountId');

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

  useEffect(() => {
    if (teacherId) fetchStudents();
    else setError('Teacher ID is missing. Please log in again.');
  }, []);

  const handleEditClick = (student) => {
    setSelectedStudent(student);
    setFormData({ ...student });
    setEditModalOpen(true);
  };

  const handleEditSubmit = async () => {
    const accessToken = getAccessToken();

    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students/${selectedStudent.studentId}`,
        {
          method: 'PUT',
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(formData),
        }
      );

      if (response.ok) {
        await fetchStudents(); // Refresh the table
        setEditModalOpen(false);
      } else {
        const err = await response.json();
        alert(`Update failed: ${err.message || 'Unknown error'}`);
      }
    } catch (err) {
      alert(`Error updating student: ${err.message}`);
    }
  };

  const filteredStudents = students.filter((student) =>
    `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (student.emailAddress && student.emailAddress.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (student.phoneNumber && student.phoneNumber.includes(searchQuery))
  );

  const columns = [
    {
      name: <b>Student Name</b>,
      selector: (row) => `${row.firstName} ${row.lastName}`,
      sortable: true,
    },
    {
      name: <b>Email</b>,
      selector: (row) => row.emailAddress || 'N/A',
      sortable: true,
    },
    {
      name: <b>Phone Number</b>,
      selector: (row) => row.phoneNumber || 'N/A',
      sortable: true,
    },
    {
      name: <b>Student ID</b>,
      selector: (row) => row.studentId,
      sortable: true,
    },
    {
      name: <b>Action</b>,
      cell: (row) => (
        <Button size="small" variant="contained" onClick={() => handleEditClick(row)}>
          Edit
        </Button>
      ),
    },
  ];

  const customStyles = {
    headCells: {
      style: {
        fontWeight: 'bold',
        fontSize: '16px',
      },
    },
  };

  return (
    <Paper elevation={3} sx={{ p: 4 }}>
      <Typography variant="h5" gutterBottom>
        Students List
      </Typography>
      <TextField
        placeholder="Search Students"
        variant="outlined"
        onChange={(e) => setSearchQuery(e.target.value)}
        fullWidth
        sx={{ mb: 2 }}
      />
      {loading ? (
        <Typography>Loading students...</Typography>
      ) : error ? (
        <Typography color="error">{error}</Typography>
      ) : (
        <DataTable
          columns={columns}
          data={filteredStudents}
          pagination
          highlightOnHover
          responsive
          noHeader
          customStyles={customStyles}
        />
      )}

      {/* Edit Dialog */}
      <Dialog open={editModalOpen} onClose={() => setEditModalOpen(false)} fullWidth maxWidth="sm">
  <DialogTitle>Edit Student</DialogTitle>
  <DialogContent>
    <Box sx={{ mt: 2 }}>
      <Grid container spacing={2}>
        {/* Row 1: First Name & Last Name */}
        <Grid item xs={6}>
          <TextField
            label="First Name"
            value={formData.firstName || ''}
            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            fullWidth
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            label="Last Name"
            value={formData.lastName || ''}
            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            fullWidth
          />
        </Grid>

        {/* Row 2: Email (disabled) & Phone Number */}
        <Grid item xs={6}>
          <TextField
            label="Email"
            value={formData.emailAddress || ''}
            fullWidth
            disabled
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            label="Phone Number"
            value={formData.phoneNumber || ''}
            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
            fullWidth
          />
        </Grid>

        {/* Row 3: Gender (disabled) & Grade Level */}
        <Grid item xs={6}>
          <TextField
            label="Gender"
            value={formData.gender || ''}
            fullWidth
            disabled
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            label="Grade Level"
            value={formData.gradeLevel || ''}
            onChange={(e) => setFormData({ ...formData, gradeLevel: e.target.value })}
            fullWidth
          />
        </Grid>
      </Grid>
    </Box>
  </DialogContent>

  {/* Row 4: Buttons centered */}
  <DialogActions sx={{ justifyContent: 'center', gap: 2, pb: 3 }}>
    <Button onClick={() => setEditModalOpen(false)}>Cancel</Button>
    <Button onClick={handleEditSubmit} variant="contained">
      Save
    </Button>
  </DialogActions>
</Dialog>

    </Paper>
  );
}

export default TeacherStudentTable;
