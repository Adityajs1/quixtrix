import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  Modal,
} from '@mui/material';
import {
  Grid,
  Card,
  CardContent,
  Avatar,
} from "@mui/material";
import DataTable from 'react-data-table-component';
import axios from 'axios';
import { Edit as EditIcon } from '@mui/icons-material';
import Swal from 'sweetalert2';

function TeacherDetails() {
  const { teacherId } = useParams();
  const [teacher, setTeacher] = useState(null);
  const [students, setStudents] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [studentToEdit, setStudentToEdit] = useState(null);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({
    accountStatus: 'CREATED',
    firstName: '',
    lastName: '',
    emailAddress: '',
    phoneNumber: '',
    password: '',
    gender: '',
    personType: 'student',
    address: {
      streetName: '',
      city: '',
      state: '',
      zipCode: '',
    },
    gradeLevel: '',
  });
  const [validationErrors, setValidationErrors] = useState({});
  const customStyles = {
    headCells: {
      style: {
        fontWeight: 'bold',
        fontSize: '16px',
      },
    },
  };
  // Function to fetch teacher details
  const fetchTeacherDetails = async () => {
    const accessToken = localStorage.getItem('accessToken') ||
      sessionStorage.getItem("accessToken");
    if (!accessToken) {
      setError('Access token not found. Please log in again.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}`,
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
        setTeacher(data);
      } else {
        console.error('Failed to fetch teacher details:', response.statusText);
        setError('Failed to fetch teacher details.');
      }
    } catch (error) {
      console.error('Error fetching teacher details:', error);
      setError('Error fetching teacher details.');
    }
  };

  // Function to fetch students list for the teacher
  const fetchStudents = async () => {
    const accessToken = localStorage.getItem('accessToken') ||
      sessionStorage.getItem("accessToken");
    if (!accessToken) {
      setError('Access token not found. Please log in again.');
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
        setFilteredStudents(data);
      } else {
        console.error('Failed to fetch students:', response.statusText);
        setError('Failed to fetch students.');
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      setError('Error fetching students.');
    } finally {
      setLoading(false);
    }
  };

  // useEffect to fetch teacher details and students on mount
  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchTeacherDetails();
    fetchStudents();
  }, [teacherId]);

  const handleCreateStudent = async () => {
    const accessToken = localStorage.getItem('accessToken') ||
      sessionStorage.getItem("accessToken");

    // Validate input fields
    const errors = {};
    if (!newStudent.firstName) errors.firstName = 'First name is required';
    if (!newStudent.lastName) errors.lastName = 'Last name is required';
    if (!newStudent.emailAddress) errors.emailAddress = 'Email address is required';
    if (!newStudent.phoneNumber) errors.phoneNumber = 'Phone number is required';
    if (!newStudent.password) errors.password = 'Password is required';
    if (!newStudent.gender) errors.gender = 'Gender is required';
    if (!newStudent.gradeLevel) errors.gradeLevel = 'Grade level is required';
    if (!newStudent.address.streetName) errors.streetName = 'Street name is required';
    if (!newStudent.address.city) errors.city = 'City is required';
    if (!newStudent.address.state) errors.state = 'State is required';
    if (!newStudent.address.zipCode) errors.zipCode = 'Zip code is required';

    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) return;

    try {
      const response = await axios.post(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students`,
        { ...newStudent, teacherId },
        {
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.status === 200 || response.status === 201) {
        Swal.fire('Success', 'Student created successfully.', 'success');
        setStudents((prev) => [...prev, response.data]);
        setFilteredStudents((prev) => [...prev, response.data]);
        setCreateModalOpen(false);
        setNewStudent({
          accountStatus: 'CREATED',
          firstName: '',
          lastName: '',
          emailAddress: '',
          phoneNumber: '',
          password: '',
          gender: '',
          personType: 'student',
          address: {
            streetName: '',
            city: '',
            state: '',
            zipCode: '',
          },
          gradeLevel: '',
        });
      }
    } catch (error) {
      console.error('Error creating student:', error);
      Swal.fire('Error', 'An error occurred while creating the student.', 'error');
    }
  };

  const handleInputChange = (field, value) => {
    setNewStudent((prev) => ({ ...prev, [field]: value }));
    setValidationErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleAddressChange = (field, value) => {
    setNewStudent((prev) => ({
      ...prev,
      address: { ...prev.address, [field]: value },
    }));
    setValidationErrors((prev) => ({ ...prev, [field]: '' }));
  };

  // Handle search input
  const handleSearch = (event) => {
    const value = event.target.value.toLowerCase();
    setSearchText(value);

    const filtered = students.filter(
      (student) =>
        `${student.firstName} ${student.lastName}`.toLowerCase().includes(value) ||
        student.emailAddress?.toLowerCase().includes(value) ||
        student.phoneNumber?.toLowerCase().includes(value) ||
        `${student.studentId}`.includes(value)
    );

    setFilteredStudents(filtered);
  };

  // Handle select/deselect students
  const handleRowSelected = (state) => {
    setSelectedStudents(state.selectedRows); // Only keep selected rows
  };

  // Handle delete of selected students
  const handleDeleteSelected = async () => {
    const accessToken = localStorage.getItem('accessToken') ||
      sessionStorage.getItem("accessToken");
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

  // Handle edit button click
  const handleEditClick = (student) => {
    const studentWithDefaultAddress = {
      ...student,
      address: student.address || {
        streetName: '',
        city: '',
        state: '',
        zipCode: '',
      },
    };
    setStudentToEdit(studentWithDefaultAddress);
    setEditModalOpen(true);
  };

  // Handle save after editing
  const handleEditSave = async () => {
    const accessToken = localStorage.getItem('accessToken') ||
      sessionStorage.getItem("accessToken");

    try {
      const response = await axios.put(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students/${studentToEdit.studentId}`,
        studentToEdit,
        {
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.status === 204) {
        // Update the local state with the new student data
        const updatedStudents = students.map((student) =>
          student.studentId === studentToEdit.studentId ? studentToEdit : student
        );
        setStudents(updatedStudents);
        setFilteredStudents(updatedStudents);

        // Close the modal
        setEditModalOpen(false);

        // Show success message
        Swal.fire('Success', 'Student details updated successfully.', 'success');
      }
    } catch (error) {
      console.error('Error updating student:', error);
      Swal.fire('Error', 'An error occurred while updating the student.', 'error');
    }
  };

  if (loading) {
    return <Typography>Loading...</Typography>;
  }

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  // Define columns for DataTable
  const columns = [
    {
      name: 'Student Name',
      selector: (row) => `${row.firstName} ${row.lastName}`,
      sortable: true,
    },
    {
      name: 'Email',
      selector: (row) => row.emailAddress || 'Not provided',
      sortable: true,
    },
    {
      name: 'Phone Number',
      selector: (row) => row.phoneNumber || 'Not provided',
      sortable: true,
    },
    {
      name: 'Student ID',
      selector: (row) => row.studentId,
      sortable: true,
    },
    // {
    //   name: 'Actions',
    //   cell: (row) => (
    //     <EditIcon
    //       onClick={() => handleEditClick(row)}
    //       style={{ cursor: 'pointer', marginRight: '10px', color: 'blue' }}
    //     />
    //   ),
    //   ignoreRowClick: true,
    //   allowOverflow: true,
    //   button: true,
    // },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Teacher Details
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'flex-start', gap: 4 }}>
          {/* Left side - Details */}
          <Box sx={{ flex: 1 }}>
            {teacher ? (
              <>
                <Typography variant="body1">
                  <strong>Name:</strong> {`${teacher.firstName} ${teacher.lastName}`}
                </Typography>
                <Typography variant="body1">
                  <strong>Email:</strong> {teacher.emailAddress || 'Not provided'}
                </Typography>
                <Typography variant="body1">
                  <strong>Phone Number:</strong> {teacher.phoneNumber || 'Not provided'}
                </Typography>
                <Typography variant="body1">
                  <strong>Teacher ID:</strong> {teacher.teacherId}
                </Typography>
                <Typography variant="body1">
                  <strong>Address:</strong>{" "}
                  {teacher.address
                    ? `${teacher.address.streetName}, ${teacher.address.city}, ${teacher.address.state} - ${teacher.address.zipCode}`
                    : "Not provided"}
                </Typography>

              </>
            ) : (
              <Typography color="error">Failed to load teacher details.</Typography>
            )}
          </Box>

          {/* Right side - Image */}
          <Box
            component="img"
            src="https://images.surferseo.art/b83a6c68-59ac-433d-8f04-beb0bae881cf.jpeg"
            alt="Teacher"
            sx={{ width: 200, height: 'auto', borderRadius: 2 }}
          />
        </Box>
      </Paper>



      <Paper elevation={3} sx={{ p: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5" gutterBottom>
            Student List
          </Typography>
        </Box>

        <Box display="flex" justifyContent="flex-start" mb={2}>
          <TextField
            placeholder="Search Students"
            variant="outlined"
            value={searchText}
            onChange={handleSearch}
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
        </Box>

        <Grid container spacing={3}>
          {filteredStudents.map((student, index) => (
            <Grid item xs={6} sm={4} md={4} lg={4} key={student.studentId || index}>
              <Card
                sx={{
                  width: '100%',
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
              // onClick={() => handleNameClick(student)} 
              // Make entire card clickable
              >
                <Avatar
                  src={student.avatarUrl || "https://via.placeholder.com/56"} // fallback image
                  alt={`${student.firstName} ${student.lastName}`}
                  sx={{ width: 56, height: 56, marginBottom: 1 }}
                />
                <CardContent sx={{ padding: 0 }}>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {student.firstName} {student.lastName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {student.email || 'Email not provided'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {student.phone || 'Phone not provided'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Status: {student.status || 'N/A'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ID: {student.studentId}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Create Modal */}
      <Modal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        aria-labelledby="create-student-modal"
        aria-describedby="create-student-modal-description"
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 800,
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
          }}
        >
          {/* <Typography id="create-student-modal" variant="h6" gutterBottom>
            Create Student
          </Typography> */}
          <Box display="flex" gap={2} mb={2}>
            <TextField
              label="First Name"
              value={newStudent.firstName}
              onChange={(e) => handleInputChange('firstName', e.target.value)}
              fullWidth
              error={!!validationErrors.firstName}
              helperText={validationErrors.firstName}
            />
            <TextField
              label="Last Name"
              value={newStudent.lastName}
              onChange={(e) => handleInputChange('lastName', e.target.value)}
              fullWidth
              error={!!validationErrors.lastName}
              helperText={validationErrors.lastName}
            />
          </Box>
          <Box display="flex" gap={2} mb={2}>
            <TextField
              label="Email Address"
              value={newStudent.emailAddress}
              onChange={(e) => handleInputChange('emailAddress', e.target.value)}
              fullWidth
              error={!!validationErrors.emailAddress}
              helperText={validationErrors.emailAddress}
            />
            <TextField
              label="Phone Number"
              value={newStudent.phoneNumber}
              onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
              fullWidth
              error={!!validationErrors.phoneNumber}
              helperText={validationErrors.phoneNumber}
            />
          </Box>
          <Box display="flex" gap={2} mb={2}>
            <TextField
              label="Password"
              value={newStudent.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              fullWidth
              error={!!validationErrors.password}
              helperText={validationErrors.password}
            />
            <TextField
              label="Gender"
              value={newStudent.gender}
              onChange={(e) => handleInputChange('gender', e.target.value)}
              fullWidth
              error={!!validationErrors.gender}
              helperText={validationErrors.gender}
            />
          </Box>
          <Box display="flex" gap={2} mb={2}>
            <TextField
              label="Street Name"
              value={newStudent.address.streetName}
              onChange={(e) => handleAddressChange('streetName', e.target.value)}
              fullWidth
              error={!!validationErrors.streetName}
              helperText={validationErrors.streetName}
            />
            <TextField
              label="City"
              value={newStudent.address.city}
              onChange={(e) => handleAddressChange('city', e.target.value)}
              fullWidth
              error={!!validationErrors.city}
              helperText={validationErrors.city}
            />
          </Box>
          <Box display="flex" gap={2} mb={2}>
            <TextField
              label="State"
              value={newStudent.address.state}
              onChange={(e) => handleAddressChange('state', e.target.value)}
              fullWidth
              error={!!validationErrors.state}
              helperText={validationErrors.state}
            />
            <TextField
              label="Zip Code"
              value={newStudent.address.zipCode}
              onChange={(e) => handleAddressChange('zipCode', e.target.value)}
              fullWidth
              error={!!validationErrors.zipCode}
              helperText={validationErrors.zipCode}
            />
          </Box>
          <Box display="flex" gap={2} mb={2}>
            <TextField
              label="Grade Level"
              value={newStudent.gradeLevel}
              onChange={(e) => handleInputChange('gradeLevel', e.target.value)}
              fullWidth
              error={!!validationErrors.gradeLevel}
              helperText={validationErrors.gradeLevel}
            />
          </Box>
          <Box display="flex" justifyContent="space-between">
            <Button
              variant="outlined"
              onClick={() => setCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleCreateStudent}
            >
              Create
            </Button>
          </Box>
        </Box>
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        aria-labelledby="edit-student-modal"
        aria-describedby="edit-student-modal-description"
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 800,
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
          }}
        >
          <Typography id="edit-student-modal" variant="h6" gutterBottom>
            Edit Student
          </Typography>
          {studentToEdit && (
            <>
              <Box display="flex" gap={2} mb={2}>
                <TextField
                  label="First Name"
                  value={studentToEdit.firstName}
                  onChange={(e) =>
                    setStudentToEdit({ ...studentToEdit, firstName: e.target.value })
                  }
                  fullWidth
                />
                <TextField
                  label="Last Name"
                  value={studentToEdit.lastName}
                  onChange={(e) =>
                    setStudentToEdit({ ...studentToEdit, lastName: e.target.value })
                  }
                  fullWidth
                />
              </Box>
              <Box display="flex" gap={2} mb={2}>
                <TextField
                  label="Email Address"
                  value={studentToEdit.emailAddress}
                  onChange={(e) =>
                    setStudentToEdit({ ...studentToEdit, emailAddress: e.target.value })
                  }
                  fullWidth
                />
                <TextField
                  label="Phone Number"
                  value={studentToEdit.phoneNumber}
                  onChange={(e) =>
                    setStudentToEdit({ ...studentToEdit, phoneNumber: e.target.value })
                  }
                  fullWidth
                />
              </Box>
              <Box display="flex" gap={2} mb={2}>
                <TextField
                  label="Street Name"
                  value={studentToEdit.address?.streetName || ''}
                  onChange={(e) =>
                    setStudentToEdit({
                      ...studentToEdit,
                      address: {
                        ...studentToEdit.address,
                        streetName: e.target.value,
                      },
                    })
                  }
                  fullWidth
                />
                <TextField
                  label="City"
                  value={studentToEdit.address?.city || ''}
                  onChange={(e) =>
                    setStudentToEdit({
                      ...studentToEdit,
                      address: {
                        ...studentToEdit.address,
                        city: e.target.value,
                      },
                    })
                  }
                  fullWidth
                />
              </Box>
              <Box display="flex" gap={2} mb={2}>
                <TextField
                  label="State"
                  value={studentToEdit.address?.state || ''}
                  onChange={(e) =>
                    setStudentToEdit({
                      ...studentToEdit,
                      address: {
                        ...studentToEdit.address,
                        state: e.target.value,
                      },
                    })
                  }
                  fullWidth
                />
                <TextField
                  label="Zip Code"
                  value={studentToEdit.address?.zipCode || ''}
                  onChange={(e) =>
                    setStudentToEdit({
                      ...studentToEdit,
                      address: {
                        ...studentToEdit.address,
                        zipCode: e.target.value,
                      },
                    })
                  }
                  fullWidth
                />
              </Box>
              <Box mb={2}>
                <TextField
                  label="Password"
                  value={studentToEdit.password || ''}
                  onChange={(e) =>
                    setStudentToEdit({ ...studentToEdit, password: e.target.value })
                  }
                  fullWidth
                />
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Button
                  variant="outlined"
                  onClick={() => setEditModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleEditSave}
                >
                  Update
                </Button>
              </Box>
            </>
          )}
        </Box>
      </Modal>
    </Box>
  );
}

export default TeacherDetails;