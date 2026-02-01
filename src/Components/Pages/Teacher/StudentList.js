import React, { useEffect, useState } from 'react';
import {
  Paper, Typography, TextField, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  FormControl, InputLabel, Select, MenuItem, Box, Grid, IconButton
} from '@mui/material';
import { Card, Avatar } from '@mui/material';
import DataTable from 'react-data-table-component';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import Swal from 'sweetalert2';
import axios from 'axios';
import { getAccessToken, handleSessionExpired } from '../../../API/Auth';
import { useNavigate } from 'react-router-dom';

function TeacherStudentTable() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [formData, setFormData] = useState({});
  const [selectedStudents, setSelectedStudents] = useState([]);
  const navigate = useNavigate();

  const teacherId = sessionStorage.getItem('teacherAccountId');
  const usStates = [
    "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "Florida", "Georgia",
    "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland",
    "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey",
    "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina",
    "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (['streetName', 'city', 'state', 'zipCode'].includes(name)) {
      setFormData((prev) => ({
        ...prev,
        address: {
          ...prev.address,
          [name]: value,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const fetchStudents = async () => {
    const accessToken = getAccessToken();
    if (!teacherId) {
      setError('Teacher ID is missing. Please log in again.');
      setLoading(false);
      return;
    }
    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students?pageNumber=1&pageSize=50`,
        {
          headers: {
            accept: 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
              if (response.status === 401) {
          handleSessionExpired();
          return; 
        }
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
    setFormData({
      ...student,
      address: {
        streetName: student.address?.streetName || '',
        city: student.address?.city || '',
        state: student.address?.state || '',
        zipCode: student.address?.zipCode || '',
      },
    });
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
              if (response.status === 401) {
          handleSessionExpired();
          return; 
        }
      if (response.ok) {
        await fetchStudents();
        setEditModalOpen(false);
      } else {
        const err = await response.json();
        alert(`Update failed: ${err.message || 'Unknown error'}`);
      }
    } catch (err) {
      alert(`Error updating student: ${err.message}`);
    }
  };

  const handleRowSelected = (state) => {
    setSelectedStudents(state.selectedRows);
  };
  const handleDeleteStudent = async (studentId) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you really want to delete this student?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete',
    });

    if (!result.isConfirmed) return;

    const accessToken = getAccessToken();

    try {
      const response = await axios.delete(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students?ids=${studentId}`,
        {
          headers: {
            accept: '*/*',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.status === 200 || response.status === 204) {
        Swal.fire('Deleted!', 'Student has been deleted.', 'success');
        await fetchStudents(); // Refresh the list
      } else {
        Swal.fire('Failed!', 'Failed to delete student.', 'error');
      }
    } catch (error) {
      console.error('Error deleting student:', error);
      Swal.fire('Error!', 'An error occurred while deleting the student.', 'error');
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedStudents.length === 0) return;

    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Do you really want to delete ${selectedStudents.length} student(s)?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete them!',
    });

    if (!result.isConfirmed) return;

    const accessToken = getAccessToken();
    const studentIds = selectedStudents.map((student) => student.studentId).join(',');

    try {
      const response = await axios.delete(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students?ids=${studentIds}`,
        {
          headers: {
            accept: '*/*',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.status === 200 || response.status === 204) {
        Swal.fire('Deleted!', 'Selected students have been deleted.', 'success');
        await fetchStudents(); // Refresh the list
        setSelectedStudents([]); // Clear selection
      } else {
        Swal.fire('Failed!', 'Failed to delete students.', 'error');
      }
    } catch (error) {
      console.error('Error deleting students:', error);
      Swal.fire('Error!', 'An error occurred while deleting students.', 'error');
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
      name: <b>Phone</b>,
      selector: (row) => row.phoneNumber || 'N/A',
      sortable: true,
    },
    {
      name: <b>ID</b>,
      selector: (row) => row.studentId,
      sortable: true,
    },
    {
      name: <b>Action</b>,
      cell: (row) => (
        <Box display="flex" gap={1}>
          <IconButton color="primary" onClick={() => handleEditClick(row)}>
            <EditIcon />
          </IconButton>
          {/* Optional: Replace below with delete confirmation dialog */}
          <IconButton color="error" onClick={() => handleDeleteStudent(row.studentId)}>
            <DeleteIcon />
          </IconButton>
        </Box>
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
  const navigateCreateStudent = async () => {  
    setLoading(true);
    setError(null);
    const accessToken = getAccessToken();
    if (!teacherId) {
      setError('Teacher ID is missing. Please log in again.');
      setLoading(false);
      return;
    }
    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students/add-eligibility`,
        {
          headers: {
            accept: 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      if (response.status === 401) {
        handleSessionExpired();
        return; 
      }
      if (response.ok) {
        const data = await response.json();
        if (data.canAddStudent == true)
        {
          console.log(data);
          navigate(`/dashboard/create-student`);
        }
        else{
          Swal.fire({
            title: "Upgrade Subscription",
            text: data.message,
            icon: "warning",
            confirmButtonText: "Upgrade Subscription",
            allowOutsideClick: false,
          }).then(() => navigate("/dashboard/profile"));
          console.log(data.message);
          setLoading(false);
        }
      } else {
        setError(`Failed to Add students: ${response.statusText}`);
      }
    } catch (error) {
      setError(`Error fetching students: ${error.message}`);
    } finally {
      setLoading(false);
    } 
  }
  return (
    <Paper elevation={3} sx={{ p: 4 }}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={4}
      >
        <Typography variant="h5" gutterBottom>
        Students
      </Typography>
      <Button
        variant="contained"
        color="primary"
        onClick={() => navigateCreateStudent()}
      >
        Add Student
      </Button>
      </Box>
      
      <TextField
        placeholder="Search Students"
        variant="outlined"
        onChange={(e) => setSearchQuery(e.target.value)}
        fullWidth
        sx={{ mb: 2 }}
      />

      <Grid container spacing={3}>
        {filteredStudents.map((student, index) => (
          <Grid item xs={12} sm={6} md={4} key={student.studentId || index}>
            <Card
              sx={{
                display: 'flex',
                alignItems: 'center',
                padding: 2,
               paddingTop: 2,
                width: 298,
                maxWidth: '100%',
                borderRadius: 2,
                boxShadow: 2,
                backgroundColor: '#fff',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'scale(1.02)',
                  boxShadow: 6,
                },
                cursor: 'pointer',
                    

              }}
            >
              {/* Avatar */}
              <Avatar
                alt={`${student.firstName} ${student.lastName}`}
                src="/default-profile.png" // Replace with dynamic if available
                sx={{ width: 56, height: 56, mr: 2 }}
              />

              {/* Details */}
              <Box>
                <Typography variant="subtitle1" fontWeight="bold">
                 {student.firstName} {student.lastName}
                </Typography>
                <Typography variant="body2">Contact:{student.phoneNumber || 'N/A'}</Typography>
                <Typography variant="body2">Status: N/A</Typography>
                <Typography variant="body2">ID: {student.studentId}</Typography>
                <Typography variant="body2" sx={{ color: 'blue' }}>
                  {student.emailAddress || 'N/A'}
                </Typography>
              </Box>

              {/* Edit & Delete */}
              <Box
                sx={{
                  position: 'absolute',
                  top: -6,
                  right: -6,
                  display: 'flex',
                  gap: 1,
                }}
              >
                <IconButton color="primary" onClick={() => handleEditClick(student)}>
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton color="error" onClick={() => handleDeleteStudent(student.studentId)}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>



      {/* Edit Modal */}
      <Dialog open={editModalOpen} onClose={() => setEditModalOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Edit Student</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <TextField
                label="First Name"
                value={formData.firstName || ''}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                fullWidth
              />

              <TextField
                label="Last Name"
                value={formData.lastName || ''}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                fullWidth
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <TextField label="Email" value={formData.emailAddress || ''} fullWidth disabled />


              <TextField
                label="Phone Number"
                value={formData.phoneNumber || ''}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                fullWidth
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <TextField label="Gender" value={formData.gender || ''} fullWidth disabled />

              <FormControl fullWidth>
                <InputLabel id="grade-level-label">Grade Level</InputLabel>
                <Select
                  labelId="grade-level-label"
                  id="grade-level"
                  value={formData.gradeLevel || ''}
                  label="Grade Level"
                  onChange={(e) => setFormData({ ...formData, gradeLevel: e.target.value })}
                >
                  {[...Array(11)].map((_, i) => {
                    const grade = i + 2;
                    return (
                      <MenuItem key={grade} value={grade}>
                        {grade}
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>
            </Box>


            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <TextField
                label="Street"
                name="streetName"
                value={formData.address?.streetName || ''}
                onChange={handleChange}
                fullWidth
              />
              <TextField
                label="City"
                name="city"
                value={formData.address?.city || ''}
                onChange={handleChange}
                fullWidth
              />
            </Box>
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <FormControl fullWidth>
                <InputLabel id="state-label">State</InputLabel>
                <Select
                  labelId="state-label"
                  name="state"
                  value={formData.address?.state || ''}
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
                value={formData.address?.zipCode || ''}
                onChange={handleChange}
                fullWidth
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
          <Button onClick={() => setEditModalOpen(false)}>Cancel</Button>
          <Button onClick={handleEditSubmit} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}

export default TeacherStudentTable;
