import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import DataTable from 'react-data-table-component'; // Assuming you are using this DataTable

function AdminDashboard({ selectedMenu }) {
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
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
        "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/students?pageNumber=1&pageSize=50",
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

  return (
    <div>
      <h1>Admin Dashboard</h1>

      {/* Search Teachers */}
      <input
        type="text"
        value={searchText}
        onChange={handleTeacherSearch}
        placeholder="Search for teachers..."
      />

      {/* Show Teachers Table */}
      {showTeachersTable && (
        <DataTable
          title="Teachers List"
          columns={[
            { name: "First Name", selector: "firstName", sortable: true },
            { name: "Last Name", selector: "lastName", sortable: true },
            { name: "Email", selector: "emailAddress", sortable: true },
            { name: "Phone", selector: "phoneNumber", sortable: true },
            { name: "Actions", cell: (row) => (
              <button onClick={() => handleOpenDeleteModal(row.teacherId)}>Delete</button>
            ) },
          ]}
          data={Array.isArray(filteredTeachers) ? filteredTeachers : []}
        />
      )}

      {/* Show Students Table */}
      {showStudentsTable && (
        <DataTable
          title="Students List"
          columns={[
            { name: "Name", selector: "name", sortable: true },
            { name: "Email", selector: "email", sortable: true },
            { name: "Phone", selector: "phone", sortable: true },
          ]}
          data={Array.isArray(filteredStudents) ? filteredStudents : []}
        />
      )}
    </div>
  );
}

export default AdminDashboard;
