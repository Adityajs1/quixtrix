import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  Modal,
  IconButton,
} from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import Swal from "sweetalert2";
import DataTable from "react-data-table-component";
import "../../../Assets/Style/Custom.css";

function AdminDashboard({ selectedMenu }) {
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [data, setData] = useState([]);
  const [showTeachersTable, setShowTeachersTable] = useState(false);
  const [showStudentsTable, setShowStudentsTable] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [filteredTeachers, setFilteredTeachers] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [openUpdateModal, setOpenUpdateModal] = useState(false);
  const [currentTeacherId, setCurrentTeacherId] = useState(null);
  const [updateTeacherData, setUpdateTeacherData] = useState({});

  const [newTeacherData, setNewTeacherData] = useState({
    firstName: "",
    lastName: "",
    emailAddress: "",
    phoneNumber: "",
    password: "",
    city: "",
    state: "",
    zipCode: "",
  });
  const [validationErrors, setValidationErrors] = useState({});
  const [error, setError] = useState(null);
   const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // Fetch Teachers
  const fetchTeachers = async () => {
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      alert("Access token not found. Please log in again.");
      return;
    }

    try {
      const response = await fetch(
        "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/account-management",
        {
          method: "GET",
          headers: {
            accept: "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setTeachers(data);
        setFilteredTeachers(data);
      } else {
        const errorData = await response.json();
        alert(errorData.message || "Failed to fetch teachers.");
      }
    } catch (error) {
      alert("An error occurred while fetching teachers.");
    }
  };

  // Fetch Students
  const fetchStudents = async () => {
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      alert("Access token not found. Please log in again.");
      return;
    }

    try {
      const response = await fetch(
        "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/account-management?pageNumber=1&pageSize=50",
        {
          method: "GET",
          headers: {
            accept: "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setStudents(data);
        setFilteredStudents(data);
      } else {
        const errorData = await response.json();
        alert(errorData.message || "Failed to fetch students.");
      }
    } catch (error) {
      alert("An error occurred while fetching students.");
    }
  };
useEffect(() => {
  const fetchData = async () => {
    try {
      let apiUrl = "";
      const role = localStorage.getItem("accountType");

      if (role === "ADMIN") {
        apiUrl =
          "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/account-management?pageNumber=1&pageSize=50";
      } else if (role === "TEACHER") {
        const teacherId = localStorage.getItem("accountId");
        if (!teacherId) {
          console.error("Teacher ID not found in localStorage.");
          return;
        }
        apiUrl = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students?pageNumber=1&pageSize=50`;
      }

      const accessToken = localStorage.getItem("accessToken");
const response = await fetch(apiUrl, {
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${accessToken}`,
  },
});
      const json = await response.json();

      // Check response structure (ADMIN case only)
      if (json.accounts && Array.isArray(json.accounts)) {
        const teacherAccounts = json.accounts.filter(
          (acc) => acc.accountType === "TEACHER"
        );

        // Set teacher data
        setData(teacherAccounts);
      } else {
        console.error("Unexpected API response:", json);
        setData([]);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setData([]);
    }
  };

  fetchData();
}, []);

  // Handle Menu Selection
  useEffect(() => {
    if (selectedMenu === "teachers") {
      setShowTeachersTable(true);
      setShowStudentsTable(false);
      fetchTeachers();
    } else if (selectedMenu === "students") {
      setShowStudentsTable(true);
      setShowTeachersTable(false);
      fetchStudents();
    } else {
      setShowTeachersTable(false);
      setShowStudentsTable(false);
    }
  }, [selectedMenu]);

  const validateFields = () => {
    const errors = {};
    if (!newTeacherData.firstName) errors.firstName = "First Name is required.";
    if (!newTeacherData.lastName) errors.lastName = "Last Name is required.";
    if (!newTeacherData.emailAddress)
      errors.emailAddress = "Email Address is required.";
    if (!newTeacherData.phoneNumber)
      errors.phoneNumber = "Phone Number is required.";
    if (!newTeacherData.password) errors.password = "Password is required.";
    if (!newTeacherData.city) errors.city = "City is required.";
    if (!newTeacherData.state) errors.state = "State is required.";
    if (!newTeacherData.zipCode) errors.zipCode = "Zip Code is required.";
    setValidationErrors(errors);
    return Object.keys(errors).length === 0; // Return true if no errors
  };

  const handleTeacherSearch = (event) => {
    const value = event.target.value;
    setSearchText(value);

    const filteredData = teachers.filter(
      (teacher) =>
        `${teacher.firstName} ${teacher.lastName}`
          .toLowerCase()
          .includes(value.toLowerCase()) ||
        teacher.emailAddress?.toLowerCase().includes(value.toLowerCase()) ||
        teacher.phoneNumber?.toLowerCase().includes(value.toLowerCase()) || 
        `${teacher.teacherId}`.includes(value)
    );

    setFilteredTeachers(filteredData);
  };

  const handleNameClick = (teacher) => {
    navigate(`/teacher-details/${teacher.teacherId}`);
  };

  const handleOpenDeleteModal = (teacherId) => {
    setCurrentTeacherId(teacherId);
    setOpenDeleteModal(true);
  };

  const handleCloseDeleteModal = () => {
    setOpenDeleteModal(false);
    setCurrentTeacherId(null);
  };

  const handleDeleteTeacher = async () => {
    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${currentTeacherId}`,
        {
          method: "DELETE",
          headers: {
            accept: "application/json",
          },
        }
      );

      if (response.ok) {
        Swal.fire("Deleted!", "The teacher has been deleted.", "success");
        setOpenDeleteModal(false);
        fetchTeachers();
      } else {
        Swal.fire("Error!", "Failed to delete the teacher.", "error");
      }
    } catch (error) {
      Swal.fire("Error!", "An error occurred while deleting the teacher.", "error");
    }
  };

  const handleOpenUpdateModal = (teacher) => {
    setUpdateTeacherData({ ...teacher });
    setValidationErrors({});
    setOpenUpdateModal(true);
  };

  const handleCloseUpdateModal = () => {
    setOpenUpdateModal(false);
    setUpdateTeacherData({});
    setValidationErrors({});
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUpdateTeacherData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
    setValidationErrors((prevErrors) => ({
      ...prevErrors,
      [name]: undefined,
    }));
  };

  const handleUpdateTeacher = async () => {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      setError('Access token not found. Please log in again.');
      setLoading(false);
      return;
    }
    const errors = {};
    if (!updateTeacherData.firstName) errors.firstName = "First Name is required.";
    if (!updateTeacherData.lastName) errors.lastName = "Last Name is required.";
    if (!updateTeacherData.emailAddress) errors.emailAddress = "Email Address is required.";
    if (!updateTeacherData.phoneNumber) errors.phoneNumber = "Phone Number is required.";
    if (!updateTeacherData.city) errors.city = "City is required.";
    if (!updateTeacherData.state) errors.state = "State is required.";
    if (!updateTeacherData.zipCode) errors.zipCode = "Zip Code is required.";
    setValidationErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${updateTeacherData.teacherId}`,
        {
          method: "PUT",
          headers: {
            accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`, 
          },
          body: JSON.stringify(updateTeacherData),
        }
      );

      if (response.ok) {
        Swal.fire("Updated!", "The teacher's information has been updated.", "success");
        setOpenUpdateModal(false);
        fetchTeachers();
      } else {
        Swal.fire("Error!", "Failed to update the teacher.", "error");
      }
    } catch (error) {
      Swal.fire("Error!", "An error occurred while updating the teacher.", "error");
    }
  };

const teacherColumns = [
  {
    name: "Teacher Name",
    selector: (row) => (
      <button
        style={{
          background: "none",
          border: "none",
          color: "#007bff",
          textDecoration: "underline",
          cursor: "pointer",
          padding: "0",
        }}
        onClick={() => handleNameClick(row)}
      >
        {`${row.firstName} ${row.lastName}`}
      </button>
    ),
    sortable: true,
  },
  {
    name: "Email",
    selector: (row) => row.emailAddress || "Email not provided",
    sortable: true,
  },
  {
    name: "Phone Number",
    selector: (row) => row.phoneNumber || "Phone not provided",
    sortable: true,
  },
  {
    name: "Account Status",
    selector: (row) => row.accountStatus,
    sortable: true,
  },
  {
    name: "Teacher ID",
    selector: (row) => row.accountId, // 👈 accountId is the actual ID
    sortable: true,
  },
];


  const handleOpenModal = () => {
    setNewTeacherData({
      firstName: "",
      lastName: "",
      emailAddress: "",
      phoneNumber: "",
      password: "",
      city: "",
      state: "",
      zipCode: "",
    });
    setValidationErrors({});
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setValidationErrors({});
  };

  const handleCreateTeacher = async () => {
    if (!validateFields()) return;

    try {
      const response = await fetch(
        "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/signup",
        {
          method: "POST",
          headers: {
            accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...newTeacherData,
            role: "TEACHER",
          }),
        }
      );

      if (response.ok) {
        alert("Teacher created successfully!");
        handleCloseModal();
        fetchTeachers(); // Refresh teacher list
      } else {
        const errorData = await response.json();
        alert(errorData.message || "Failed to create teacher.");
      }
    } catch (error) {
      alert("An error occurred while creating the teacher.");
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {!showTeachersTable && !showStudentsTable && (
        <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom>
            Admin Dashboard
          </Typography>
          <Typography variant="body1">
            Welcome to the Admin dashboard, where you can manage classes,
            subjects, teachers, students, notices, users, and more.
          </Typography>
        </Paper>
      )}

      {showTeachersTable && (
        <Paper elevation={3} sx={{ p: 4 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h5" gutterBottom>
              Teachers List
            </Typography>
            {/* <Button variant="contained" color="primary" onClick={handleOpenModal}>
              Create 
            </Button> */}
          </Box>
          <DataTable
            columns={teacherColumns}
            data={filteredTeachers}
            pagination
            highlightOnHover
            striped
            responsive
            persistTableHead
            subHeader
            subHeaderComponent={
                <Box display="flex" justifyContent="flex-start" width="100%">
              <TextField
                placeholder="Search Teachers"
                variant="outlined"
                value={searchText}
                onChange={handleTeacherSearch}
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
              </Box>
            }
          />
        </Paper>
      )}

      <Modal open={openModal} onClose={handleCloseModal}>
        <Box
          sx={{
            width: 600,
            bgcolor: "background.paper",
            p: 4,
            borderRadius: 2,
            boxShadow: 24,
            mx: "auto",
            my: "20vh",
          }}
        >
          <Typography variant="h6" gutterBottom>
            Create Teacher
          </Typography>
          <form>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 2,
              }}
            >
              {[
                { label: "First Name", name: "firstName" },
                { label: "Last Name", name: "lastName" },
                { label: "Email Address", name: "emailAddress" },
                { label: "Phone Number", name: "phoneNumber" },
                { label: "Password", name: "password" },
                { label: "City", name: "city" },
                { label: "State", name: "state" },
                { label: "Zip Code", name: "zipCode" },
              ].map((field) => (
                <Box
                  key={field.name}
                  sx={{
                    flex: "1 1 48%",
                    minWidth: "200px",
                  }}
                >
                  {validationErrors[field.name] && (
                    <Typography
                      variant="body2"
                      color="error"
                      sx={{ marginBottom: "4px" }}
                    >
                      {validationErrors[field.name]}
                    </Typography>
                  )}
                  <TextField
                    label={field.label}
                    name={field.name}
                    value={newTeacherData[field.name]}
                    onChange={handleInputChange}
                    fullWidth
                  />
                </Box>
              ))}
            </Box>
            <Box display="flex" justifyContent="space-between" mt={3}>
              <Button variant="outlined" onClick={handleCloseModal}>
                Cancel
              </Button>
              <Button variant="contained" color="primary" onClick={handleCreateTeacher}>
                Create
              </Button>
            </Box>
          </form>
        </Box>
      </Modal>

      {/* Delete Modal */}
      <Modal open={openDeleteModal} onClose={handleCloseDeleteModal}>
        <Box
          sx={{
            width: 400,
            bgcolor: "background.paper",
            p: 4,
            borderRadius: 2,
            boxShadow: 24,
            mx: "auto",
            my: "20vh",
          }}
        >
          <Typography variant="h6" gutterBottom>
            Do you want to delete this teacher?
          </Typography>
          <Box display="flex" justifyContent="space-between" mt={3}>
            <Button variant="outlined" onClick={handleCloseDeleteModal}>
              Cancel
            </Button>
            <Button variant="contained" color="error" onClick={handleDeleteTeacher}>
              Delete
            </Button>
          </Box>
        </Box>
      </Modal>

      {/* Update Modal */}
      <Modal open={openUpdateModal} onClose={handleCloseUpdateModal}>
        <Box
          sx={{
            width: 600,
            bgcolor: "background.paper",
            p: 4,
            borderRadius: 2,
            boxShadow: 24,
            mx: "auto",
            my: "20vh",
          }}
        >
          <Typography variant="h6" gutterBottom>
            Update Teacher
          </Typography>
          <form>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 2,
              }}
            >
              {[
                { label: "First Name", name: "firstName" },
                { label: "Last Name", name: "lastName" },
                { label: "Email Address", name: "emailAddress" },
                { label: "Phone Number", name: "phoneNumber" },
                { label: "City", name: "city" },
                { label: "State", name: "state" },
                { label: "Zip Code", name: "zipCode" },
              ].map((field) => (
                <Box
                  key={field.name}
                  sx={{
                    flex: "1 1 48%",
                    minWidth: "200px",
                  }}
                >
                  {validationErrors[field.name] && (
                    <Typography
                      variant="body2"
                      color="error"
                      sx={{ marginBottom: "4px" }}
                    >
                      {validationErrors[field.name]}
                    </Typography>
                  )}
                  <TextField
                    label={field.label}
                    name={field.name}
                    value={updateTeacherData[field.name]}
                    onChange={handleInputChange}
                    fullWidth
                  />
                </Box>
              ))}
            </Box>
            <Box display="flex" justifyContent="space-between" mt={3}>
              <Button variant="outlined" onClick={handleCloseUpdateModal}>
                Cancel
              </Button>
              <Button variant="contained" color="primary" onClick={handleUpdateTeacher}>
                Update
              </Button>
            </Box>
          </form>
        </Box>
      </Modal>
    </Box>
  );
}

export default AdminDashboard;