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
     <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
  <DialogTitle>Edit Student</DialogTitle>
  <DialogContent>
    <Box sx={{ p: 2 }}>
      <form onSubmit={handleSubmit}>
        {/* First Name and Last Name */}
        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <TextField
            label="First Name"
            name="firstName"
            value={formData.firstName || ''}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label="Last Name"
            name="lastName"
            value={formData.lastName || ''}
            onChange={handleChange}
            fullWidth
          />
        </Box>

        {/* Phone Number and Email (disabled) */}
        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <TextField
            label="Phone Number"
            name="phoneNumber"
            value={formData.phoneNumber || ''}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label="Email Address"
            name="emailAddress"
            value={formData.emailAddress || ''}
            fullWidth
            disabled
          />
        </Box>

        {/* Gender (disabled) and NO password */}
        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <FormControl fullWidth disabled>
            <InputLabel id="gender-label">Gender</InputLabel>
            <Select
              labelId="gender-label"
              id="gender"
              name="gender"
              value={formData.gender || ''}
              label="Gender"
            >
              <MenuItem value="Male">Male</MenuItem>
              <MenuItem value="Female">Female</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Street, City, State, Zip Code */}
        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <TextField
            label="Street"
            name="street"
            value={formData.street || ''}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label="City"
            name="city"
            value={formData.city || ''}
            onChange={handleChange}
            fullWidth
          />
          <FormControl fullWidth>
            <InputLabel id="state-label">State</InputLabel>
            <Select
              labelId="state-label"
              id="state"
              name="state"
              value={formData.state || ''}
              onChange={handleChange}
              label="State"
            >
              <MenuItem value="">Select State</MenuItem>
              {usStates.map((state) => (
                <MenuItem key={state} value={state}>{state}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Zip Code"
            name="zipCode"
            value={formData.zipCode || ''}
            onChange={handleChange}
            fullWidth
          />
        </Box>

        {/* Teacher ID (disabled) and Grade Level */}
        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <TextField
            label="Teacher ID"
            name="teacherId"
            value={formData.teacherId || ''}
            onChange={handleChange}
            fullWidth
            disabled
          />
          <FormControl fullWidth>
            <InputLabel id="gradeLevel-label">Grade Level</InputLabel>
            <Select
              labelId="gradeLevel-label"
              id="gradeLevel"
              name="gradeLevel"
              value={formData.gradeLevel || ''}
              onChange={handleChange}
              label="Grade Level"
            >
              <MenuItem value="">Select Grade</MenuItem>
              {[...Array(11)].map((_, i) => (
                <MenuItem key={i + 2} value={i + 2}>{i + 2}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {/* Buttons */}
        <DialogActions sx={{ mt: 2 }}>
          <Button onClick={handleClose}>Cancel</Button>
          <Button type="submit" variant="contained" color="primary">
            Save
          </Button>
        </DialogActions>
      </form>
    </Box>
  </DialogContent>
</Dialog>

    </Paper>
  );
}

export default TeacherStudentTable;
