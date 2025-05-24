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
  FormControl, InputLabel, Select, MenuItem,
  Box
} from '@mui/material';
import { Grid } from '@mui/material';
import DataTable from 'react-data-table-component';
import { getAccessToken } from '../../../API/Auth';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios'; 
import Swal from 'sweetalert2';


function TeacherStudentTable() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [formData, setFormData] = useState({});
const [selectedStudents, setSelectedStudents] = useState([]);
const [filteredStudents, setFilteredStudents] = useState([]);
  const teacherId = localStorage.getItem('teacherAccountId');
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
    setFormData((prevData) => ({
      ...prevData,
      address: {
        ...prevData.address,
        [name]: value,
      },
    }));
  } else {
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  }
};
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
    setFormData({ ...student,
    address: {
      streetName: student.address?.streetName || '',
      city: student.address?.city || '',
      state: student.address?.state || '',
      zipCode: student.address?.zipCode || '',
    }, });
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
    <Box display="flex" gap={1}>
      <IconButton color="primary" onClick={() => handleEditClick(row)}>
        <EditIcon />
      </IconButton>
      <IconButton color="error" onClick={() => handleEditClick(row)}>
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
 const handleRowSelected = (state) => {
        setSelectedStudents(state.selectedRows); // Only keep selected rows
      };
    
      // Handle delete of selected students
      const handleDeleteSelected = async () => {
        const accessToken = localStorage.getItem('accessToken');
        const studentIds = selectedStudents.map((student) => student.studentId).join(',');
    
        try {
          const response = await axios.delete(
            `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students?ids=${studentIds}`,
            {
              headers: {
                accept: '*/*',
                'Content-Type': 'application/json',
                Authorization: `Bearer ${accessToken}`, // Include access token
              },
            }
          );
    
          if (response.status === 200 || response.status === 204) {
            Swal.fire('Deleted!', 'The selected students have been deleted successfully.', 'success');
            const remainingStudents = students.filter(
              (student) => !selectedStudents.find((s) => s.studentId === student.studentId)
            );
            setStudents(remainingStudents);
            setFilteredStudents(remainingStudents);
            setSelectedStudents([]); // Clear selected students
          } else {
            Swal.fire('Failed!', 'Failed to delete the students. Please try again.', 'error');
          }
        } catch (error) {
          console.error('Error deleting students:', error);
          Swal.fire('Error!', 'An error occurred while deleting the students.', 'error');
        }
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
          selectableRows
          customStyles={customStyles}
           onSelectedRowsChange={handleRowSelected}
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
    {/* Street, City, State, and Zip Code */}
         <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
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
  <FormControl fullWidth>
    <InputLabel id="state-label">State</InputLabel>
    <Select
      labelId="state-label"
      id="state"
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
