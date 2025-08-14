import React, { useState } from "react";
import {
  Box,
  Modal,
  Checkbox,
  Button,
  MenuItem,
  Select,
  Typography,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  TextField,
} from "@mui/material";
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import Avatar from '@mui/material/Avatar';
import ListItemText from '@mui/material/ListItemText';
import CheckCircle from '@mui/icons-material/CheckCircle';
import RadioButtonUnchecked from '@mui/icons-material/RadioButtonUnchecked';
import { getAccessToken } from '../../../API/Auth';
import SearchIcon from "@mui/icons-material/Search";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from '@mui/icons-material/Visibility';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import GavelIcon from '@mui/icons-material/Hardware';
import { FormControl, InputLabel } from "@mui/material";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { format } from "date-fns";



const ExamDashboard = () => {
  const navigate = useNavigate();
  const [questionList, setQuestionList] = useState([]);
  const [selectedState, setSelectedState] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [studentList, setStudentList] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectAll, setSelectAll] = useState(false);
  const [selectedExamForAssign, setSelectedExamForAssign] = useState(null);
  const teacherId = sessionStorage.getItem('teacherAccountId');
  const [selectedGrade, setSelectedGrade] = useState("");
  const [exams, setExams] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const location = useLocation();
  const [dueDate, setDueDate] = useState(new Date());
  const [isAssigning, setIsAssigning] = useState(false);


  const role = sessionStorage.getItem("userRole");
  useEffect(() => {
    if (location.state) {
      setSelectedGrade(location.state.selectedGrade || "");
      setSelectedSubject(location.state.selectedSubject || "");
      setSelectedState(location.state.selectedState || "");
    }
  }, [location.state]);



  const filteredStudents = studentList.filter((student) =>
    `${student.firstName} ${student.lastName}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  // Get count of selected students from filtered results
  const getSelectedCount = () => {
    const count = selectedStudents.filter(id => 
      filteredStudents.some(student => student.studentId === id)
    ).length;
    console.log('Selected count:', count, 'Total filtered:', filteredStudents.length, 'Total selected:', selectedStudents.length);
    return count;
  };

  useEffect(() => {
    if (selectedGrade && selectedSubject && selectedState) {
      fetchExams();
    }
  }, [selectedGrade, selectedSubject, selectedState]);
  const token = sessionStorage.getItem("accessToken");


  const toggleStudent = (id) => {
    setSelectedStudents((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };

  // Update selectAll when individual selections change
  useEffect(() => {
    if (filteredStudents.length > 0) {
      const allFilteredSelected = filteredStudents.every(student => 
        selectedStudents.includes(student.studentId)
      );
      setSelectAll(allFilteredSelected);
    } else {
      setSelectAll(false);
    }
  }, [selectedStudents, filteredStudents]);

  const [newExam, setNewExam] = useState({
    examName: "",
    state: "",
    subject: "",
    gradeLevelId: "",
    year: "",
  });

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editExam, setEditExam] = useState({
    examName: "",
    state: "",
    subject: "",
    gradeLevelId: "",
    year: "",
  });

  const fetchExams = async () => {
    setLoading(true);
    try {
      const token = sessionStorage.getItem("accessToken");
      if (!token) {
        console.error("No token found in sessionStorage");
        return;
      }

      const params = {
        pageNumber: 1,
        pageSize: 50,
      };

      if (selectedState) params.state = selectedState;
      if (selectedSubject) params.subject = selectedSubject;
      if (selectedGrade) params.gradeLevelId = selectedGrade;

      const response = await axios.get(
        "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams",
        {
          params,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setExams(response.data || []);
    } catch (error) {
      console.error("Error fetching exams:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (examId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        const token = sessionStorage.getItem("accessToken");
        if (!token) {
          console.error("No token found in sessionStorage");
          return;
        }

        fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )
          .then((response) => {
            if (!response.ok) {
              throw new Error("Failed to delete exam");
            }
            Swal.fire("Deleted!", "The exam has been deleted.", "success");
            // Optionally refetch data or remove item from state
            setExams((prevExams) =>
              prevExams.filter((exam) => exam.examId !== examId)
            );
          })
          .catch((error) => {
            console.error(error);
            Swal.fire("Error", "Something went wrong!", "error");
          });
      }
    });
  };

  const handleEditClick = (exam) => {
    setEditExam({ ...exam });
    setEditDialogOpen(true);
  };

  const handleDialogClose = () => {
    setEditDialogOpen(false);
    setEditExam(null);
  };

  const handleUpdate = async () => {
    try {
      const { examName, year, state, subject, gradeLevelId } = editExam;

      // === Validate All Fields ===
      if (!examName || !year || !state || !subject || !gradeLevelId) {
        Swal.fire({
          icon: "warning",
          title: "All fields are required!",
          toast: true,
          position: "top-end",
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
        });
        return;
      }

      const token = sessionStorage.getItem("accessToken");
      if (!token) {
        console.error("No token found in sessionStorage");
        return;
      }

      setIsUpdating(true); // Show loader

      await axios.put(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${editExam.examId}`,
        editExam,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setIsUpdating(false);
      fetchExams();
      handleDialogClose();
      Swal.fire({
        icon: "success",
        title: "Exam updated successfully!",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });
    } catch (error) {
      console.error("Error updating exam:", error);
      Swal.fire({
        icon: "error",
        title: "Failed to update exam",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });
    }
  };

  const handleCreateExam = async () => {
    const { examName, year, state, subject, gradeLevelId } = newExam;

    // Validate required fields
    if (!examName || !year || !state || !subject || !gradeLevelId) {
      Swal.fire({
        icon: "warning",
        title: "All fields are required!",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });
      return;
    }

    setIsCreating(true); // Show loader

    try {
      const token = sessionStorage.getItem("accessToken");
      if (!token) {
        console.error("No token found");
        return;
      }

      await axios.post(
        "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams",
        newExam,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      Swal.fire({
        icon: "success",
        title: "Exam created successfully!",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });

      setCreateDialogOpen(false);
      fetchExams(); // Refresh the exam list
      setNewExam({
        examName: "",
        state: "",
        subject: "",
        gradeLevelId: "",
        year: "",
      });
    } catch (error) {
      console.error("Error creating exam:", error);
      Swal.fire({
        icon: "error",
        title: "Failed to create exam",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      });
    } finally {
      setIsCreating(false); // Hide loader
    }
  };




  const [open, setOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);

  // const handleassignquestion = async (exam) => {
  //   setSelectedExam(exam);
  //   setOpen(true);

  //   const token = sessionStorage.getItem("accessToken");

  //   const query = new URLSearchParams({
  //     gradeLevel: exam.gradeLevelId,
  //     subject: exam.subject,
  //     pageNumber: 1,
  //     pageSize: 8,
  //   }).toString();

  //   const response = await fetch(`https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions?${query}`, {
  //     headers: {
  //       Authorization: `Bearer ${token}`,
  //     },
  //   });

  //   const result = await response.json();
  //   console.log("Questions fetched:", result);

  //   setQuestionList(result?.questionResponse || []); 
  // };

  const handleassignquestion = (exam) => {
    const query = new URLSearchParams({
      gradeLevel: exam.gradeLevelId,
      subject: exam.subject,
      // examName: exam.examName,
      examId: exam.examId,
    }).toString();

    // navigate(`/dashboard/assign-questions?${query}`);
    // navigate(`/dashboard/assign-questions/${exam.examId}`);

    navigate(`/dashboard/assign-questions/${exam.examId}`, {
      state: {
        selectedGrade: exam.gradeLevelId,
        selectedSubject: exam.subject,
        selectedState: exam.state,
      }
    });
  };

  const handleView = (exam) => {
    const query = new URLSearchParams({
      gradeLevel: exam.gradeLevelId,
      subject: exam.subject,
      // examName: exam.examName,
      examId: exam.examId,
    }).toString();
    navigate(`/dashboard/view-questions/${exam.examId}`, {
      state: {
        selectedGrade: exam.gradeLevelId,
        selectedSubject: exam.subject,
        selectedState: exam.state,
      }
    });
  };
  const fetchStudentsByTeacher = async () => {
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
      if (response.ok) {
        const data = await response.json();
        setStudentList(data);
      } else {
        setError(`Failed to fetch students: ${response.statusText}`);
      }
    } catch (error) {
      setError(`Error fetching students: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignExamToStudents = async (exam) => {
    setSelectedExamForAssign(exam);
    setSelectedStudents([]);
    setSelectAll(false);
    setSearchQuery("");
    await fetchStudentsByTeacher();
    setAssignDialogOpen(true);
  };

  const handleCloseAssignDialog = () => {
    setAssignDialogOpen(false);
    setSelectedStudents([]);
    setSelectAll(false);
    setSearchQuery("");
  };

  return (
    <Box p={2}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={4}
      >
        <Typography variant="h4" fontWeight="bold">
          Exam
        </Typography>
        {role === "ADMIN" && (
          <Button
            variant="contained"
            color="primary"
            onClick={() => setCreateDialogOpen(true)}
          >
            Create Exam
          </Button>
        )}
      </Box>

      {/* Filters */}
      <Box display="flex" gap={2} mb={2}>
        <Select
          value={selectedState}
          onChange={(e) => setSelectedState(e.target.value)}
          displayEmpty
          fullWidth
        >
          <MenuItem value="">State</MenuItem>
          {[
            "Alabama",
            "Alaska",
            "Arizona",
            "Arkansas",
            "California",
            "Colorado",
            "Connecticut",
            "Delaware",
            "Florida",
            "Georgia",
            "Hawaii",
            "Idaho",
            "Illinois",
            "Indiana",
            "Iowa",
            "Kansas",
            "Kentucky",
            "Louisiana",
            "Maine",
            "Maryland",
            "Massachusetts",
            "Michigan",
            "Minnesota",
            "Mississippi",
            "Missouri",
            "Montana",
            "Nebraska",
            "Nevada",
            "New Hampshire",
            "New Jersey",
            "New Mexico",
            "New York",
            "North Carolina",
            "North Dakota",
            "Ohio",
            "Oklahoma",
            "Oregon",
            "Pennsylvania",
            "Rhode Island",
            "South Carolina",
            "South Dakota",
            "Tennessee",
            "Texas",
            "Utah",
            "Vermont",
            "Virginia",
            "Washington",
            "West Virginia",
            "Wisconsin",
            "Wyoming",
          ].map((state) => (
            <MenuItem key={state} value={state}>
              {state}
            </MenuItem>
          ))}
        </Select>

        <Select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          displayEmpty
          fullWidth
        >
          <MenuItem value="">Select Subject</MenuItem>
          {[
            "Mathematics",
            "Reading",
            "Writing",
            "Science",
            "Social Studies",
            "Algebra I",
            "English I",
            "English II",
            "Biology",
            "U.S.History",
          ].map((subject) => (
            <MenuItem key={subject} value={subject}>
              {subject}
            </MenuItem>
          ))}
        </Select>

        <Select
          value={selectedGrade}
          onChange={(e) => setSelectedGrade(e.target.value)}
          displayEmpty
          fullWidth
        >
          <MenuItem value=""> Select Grade</MenuItem>
          {[...Array(11)].map((_, i) => (
            <MenuItem key={i + 2} value={i + 2}>
              {i + 2}
            </MenuItem>
          ))}
        </Select>

        <Button
          variant="contained"
          color="primary"
          onClick={fetchExams}
          disabled={!selectedState && !selectedSubject && !selectedGrade}
          sx={{
            minWidth: 120,
            backgroundColor: (!selectedState && !selectedSubject && !selectedGrade)
              ? 'grey.400'
              : undefined,
            color: (!selectedState && !selectedSubject && !selectedGrade)
              ? 'white'
              : undefined,
          }}
        >
          Apply
        </Button>


      </Box>

      {/* Loader and Table */}
      {loading ? (
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress />
        </Box>
      ) : exams.length === 0 ? (
        <Box textAlign="center" mt={8}>
          <SearchIcon style={{ fontSize: 80, color: "#ccc" }} />
          <Typography variant="h6" mt={2} fontWeight="bold">
            No exams found
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Please apply filters to view exams
          </Typography>
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ mt: 2, borderRadius: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: "bold" }}>S.No</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Exam Name</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>State</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Subject</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Grade</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Year</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Created</TableCell>
                <TableCell sx={{ fontWeight: "bold" }} align="center">
                  Options
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {exams.map((exam, index) => (
                <TableRow key={exam.examId}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{exam.examName}</TableCell>
                  <TableCell>{exam.state}</TableCell>
                  <TableCell>{exam.subject}</TableCell>
                  <TableCell>{exam.gradeLevelId}</TableCell>
                  <TableCell>{exam.year}</TableCell>
                  <TableCell>
                    {new Date(exam.createdAt).toLocaleDateString()}
                  </TableCell>
                  {role === "ADMIN" ? (
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        color="secondary"
                        onClick={() => handleassignquestion(exam)}
                      >
                        <GavelIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleEditClick(exam)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteClick(exam.examId)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  ) : role === "TEACHER" ? (
                    <TableCell align="center">
                      <IconButton
                        color="info"
                        size="small"
                        onClick={() => handleView(exam)}
                      >
                        <VisibilityIcon />
                      </IconButton>
                      <IconButton
                        color="info"
                        size="small"
                        onClick={() => handleAssignExamToStudents(exam)}
                      >
                        <AssignmentIndIcon />
                      </IconButton>
                    </TableCell>
                  ) : (
                    "N/A"
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

             <Dialog open={assignDialogOpen} onClose={handleCloseAssignDialog} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold' }} >Assign Exam to Students</DialogTitle>
        <DialogContent>
          {studentList.length === 0 ? (
            <Typography>No students found.</Typography>
          ) : (
            <>
              {/* Search + Select All Row */}
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Box display="flex" alignItems="center">
                                                           <Checkbox
                        checked={selectAll}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          console.log('Select All changed to:', checked);
                          setSelectAll(checked);
                          if (checked) {
                            // Add all filtered students to selection
                            const newSelection = [...selectedStudents];
                            filteredStudents.forEach(student => {
                              if (!newSelection.includes(student.studentId)) {
                                newSelection.push(student.studentId);
                              }
                            });
                            console.log('New selection from Select All:', newSelection);
                            setSelectedStudents(newSelection);
                          } else {
                            // Remove only filtered students from selection
                            const newSelection = selectedStudents.filter(id => 
                              !filteredStudents.some(student => student.studentId === id)
                            );
                            console.log('New selection from Select All:', newSelection);
                            setSelectedStudents(newSelection);
                          }
                        }}
                      />
                  <Typography>Select All</Typography>
                </Box>
                                 <Typography>
                   Selected: {getSelectedCount()} / Total: {filteredStudents.length}
                 </Typography>
              </Box>

              {/* Search Field */}
              {/* <TextField
                variant="outlined"
                size="small"
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                fullWidth
                sx={{ mb: 2 }}
              /> */}


              <TextField
                fullWidth
                variant="outlined"
                size="small"
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{
                  flex: 1,
                  "& .MuiInputBase-root": { height: 40 }
                }}
              />






              {/* Students List */}
              <List>
                {filteredStudents.map((student, index) => {
                  const isSelected = selectedStudents.includes(student.studentId);
                  return (
                                         <ListItem
                       key={student.studentId}
                       sx={{
                         borderRadius: "12px",
                         mb: 1,
                         bgcolor: "#fff",
                         boxShadow: "0px 1px 3px rgba(0,0,0,0.05)",
                         "&:hover": { bgcolor: "#f9f9f9" }
                       }}
                       secondaryAction={
                         <Checkbox
                           checked={isSelected}
                           onChange={(e) => {
                             const checked = e.target.checked;
                             console.log(`Student ${student.firstName} ${student.lastName} checkbox changed to:`, checked);
                             if (checked) {
                               setSelectedStudents((prev) => {
                                 const newSelection = [...prev, student.studentId];
                                 console.log('New selection:', newSelection);
                                 return newSelection;
                               });
                             } else {
                               setSelectedStudents((prev) => {
                                 const newSelection = prev.filter((id) => id !== student.studentId);
                                 console.log('New selection:', newSelection);
                                 return newSelection;
                               });
                             }
                           }}
                           sx={{
                             color: isSelected ? "#4caf50" : undefined,
                             "&.Mui-checked": {
                               color: "#4caf50",
                             },
                             "& .MuiSvgIcon-root": {
                               borderRadius: 0, // square instead of circle
                               fontSize: 28,
                             },
                           }}
                         />
                       }
                     >
                      <ListItemAvatar>
                        <Avatar
                          sx={{
                            bgcolor: ["#d1c4e9", "#b3e5fc", "#c8e6c9", "#f8bbd0"][index % 4],
                            color: "#555"
                          }}
                        >
                          {student.firstName[0]}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={`${student.firstName} ${student.lastName}`}
                        secondary="Description"
                        primaryTypographyProps={{ fontWeight: "bold" }}
                      />
                    </ListItem>
                  );
                })}
              </List>
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DateTimePicker
              label="Due Date & Time"
              value={dueDate}
              onChange={(newValue) => setDueDate(newValue)}
              renderInput={(params) => (
                <TextField {...params} size="small" sx={{ minWidth: 200 }} />
              )}
            />
          </LocalizationProvider>

          {/* Buttons container pushed to the right */}
          <Box sx={{ marginLeft: 'auto', display: 'flex', gap: 1 }}>
                         <Button onClick={handleCloseAssignDialog} color="secondary">
              Cancel
            </Button>
                          <Button
                onClick={async () => {
                  try {
                    setIsAssigning(true);
                    const token = sessionStorage.getItem("accessToken");
                    const teacherId = sessionStorage.getItem("teacherAccountId");

                    const payload = {
                      assignmentType: "EXAM",
                      studentIds: selectedStudents,
                      examIds: [selectedExamForAssign.examId],
                      questionIds: [],
                      dueDate: dueDate.toISOString(),
                    };

                    await axios.post(
                      `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/assignments`,
                      payload,
                      {
                        headers: {
                          Authorization: `Bearer ${token}`,
                        },
                      }
                    );

                                         Swal.fire("Success", "Exam assigned successfully!", "success");
                     handleCloseAssignDialog();
                  } catch (error) {
                    console.error("Error assigning exam:", error);
                    Swal.fire("Error", "Failed to assign exam", "error");
                  } finally {
                    setIsAssigning(false);
                  }
                }}
                color="primary"
                disabled={selectedStudents.length === 0 || isAssigning}
                variant="contained"
                startIcon={
                  isAssigning ? <CircularProgress size={20} color="inherit" /> : null
                }
              >
                {isAssigning ? "Assigning..." : "Assign"}
              </Button>
          </Box>
        </DialogActions>

      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={handleDialogClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle className="form_DialogTitle"  >Edit Exam</DialogTitle>
        <DialogContent>
          <Box mt={1} sx={{ maxWidth: 600 }} className="edit_exam_box">
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="Exam Name"
                  value={editExam?.examName || ""}
                  onChange={(e) =>
                    setEditExam({ ...editExam, examName: e.target.value })
                  }
                  fullWidth
                />
              </Grid>

              <Grid item xs={6} className="select-grid">
                <FormControl fullWidth>
                  <InputLabel id="state-label" fullWidth>
                    State
                  </InputLabel>
                  <Select
                    labelId="state-label"
                    value={editExam?.state || ""}
                    label="State"
                    fullWidth
                    onChange={(e) =>
                      setEditExam({ ...editExam, state: e.target.value })
                    }
                  >
                    {/* <MenuItem value="">Select State</MenuItem> */}
                    {[
                      "Alabama",
                      "Alaska",
                      "Arizona",
                      "Arkansas",
                      "California",
                      "Colorado",
                      "Connecticut",
                      "Delaware",
                      "Florida",
                      "Georgia",
                      "Hawaii",
                      "Idaho",
                      "Illinois",
                      "Indiana",
                      "Iowa",
                      "Kansas",
                      "Kentucky",
                      "Louisiana",
                      "Maine",
                      "Maryland",
                      "Massachusetts",
                      "Michigan",
                      "Minnesota",
                      "Mississippi",
                      "Missouri",
                      "Montana",
                      "Nebraska",
                      "Nevada",
                      "New Hampshire",
                      "New Jersey",
                      "New Mexico",
                      "New York",
                      "North Carolina",
                      "North Dakota",
                      "Ohio",
                      "Oklahoma",
                      "Oregon",
                      "Pennsylvania",
                      "Rhode Island",
                      "South Carolina",
                      "South Dakota",
                      "Tennessee",
                      "Texas",
                      "Utah",
                      "Vermont",
                      "Virginia",
                      "Washington",
                      "West Virginia",
                      "Wisconsin",
                      "Wyoming",
                    ].map((state) => (
                      <MenuItem key={state} value={state}>
                        {state}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={6} className="select-grid">
                <FormControl fullWidth>
                  <InputLabel id="subject-label">Subject</InputLabel>
                  <Select
                    labelId="subject-label"
                    value={editExam?.subject || ""}
                    label="Subject"
                    onChange={(e) =>
                      setEditExam({ ...editExam, subject: e.target.value })
                    }
                  >
                    {/* <MenuItem value="">Select Subject</MenuItem> */}
                    {[
                      "Mathematics",
                      "Reading",
                      "Writing",
                      "Science",
                      "Social Studies",
                      "Algebra I",
                      "English I",
                      "English II",
                      "Biology",
                      "U.S.History",
                    ].map((subject) => (
                      <MenuItem key={subject} value={subject}>
                        {subject}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} className="select-grid">
                <FormControl fullWidth>
                  <InputLabel id="gradeLevel-label">Grade Level</InputLabel>
                  <Select
                    labelId="gradeLevel-label"
                    value={editExam?.gradeLevelId || ""}
                    label="Grade Level"
                    onChange={(e) =>
                      setEditExam({ ...editExam, gradeLevelId: e.target.value })
                    }
                  >
                    {/* <MenuItem value="">Select Grade</MenuItem> */}
                    {[...Array(11)].map((_, i) => (
                      <MenuItem key={i + 2} value={i + 2}>
                        {i + 2}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} className="select-grid">
                <FormControl fullWidth>
                  <InputLabel id="gradeLevel-label">Year</InputLabel>
                  <Select
                    label="Year"
                    type="number"
                    value={editExam?.year || ""}
                    onChange={(e) =>
                      setEditExam({ ...editExam, year: e.target.value })
                    }
                  >
                    {Array.from({ length: 21 }, (_, i) => 2012 + i).map((year) => (
                      <MenuItem key={year} value={year}>
                        {year}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

            </Grid>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={handleDialogClose}
            color="secondary"
            variant="outlined"
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpdate}
            color="primary"
            variant="contained"
            disabled={isUpdating}
            startIcon={
              isUpdating ? <CircularProgress size={20} color="inherit" /> : null
            }
          >
            {isUpdating ? "Updating..." : "Update"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Exam Dialog */}
      <Dialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle className="form_DialogTitle"  >Create New Exam</DialogTitle>
        <DialogContent>
          <Box mt={1} sx={{ maxWidth: 600 }} className="create_exam_box" >
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="Exam Name"
                  fullWidth
                  value={newExam.examName}
                  onChange={(e) =>
                    setNewExam({ ...newExam, examName: e.target.value })
                  }
                />
              </Grid>

              <Grid item xs={6} className="select-grid">
                <FormControl fullWidth >
                  <InputLabel id="state-label">
                    State
                  </InputLabel>
                  <Select
                    label="State"
                    value={newExam.state || ""}
                    onChange={(e) =>
                      setNewExam({ ...newExam, state: e.target.value })
                    }
                  >
                    {[
                      "Alabama",
                      "Alaska",
                      "Arizona",
                      "Arkansas",
                      "California",
                      "Colorado",
                      "Connecticut",
                      "Delaware",
                      "Florida",
                      "Georgia",
                      "Hawaii",
                      "Idaho",
                      "Illinois",
                      "Indiana",
                      "Iowa",
                      "Kansas",
                      "Kentucky",
                      "Louisiana",
                      "Maine",
                      "Maryland",
                      "Massachusetts",
                      "Michigan",
                      "Minnesota",
                      "Mississippi",
                      "Missouri",
                      "Montana",
                      "Nebraska",
                      "Nevada",
                      "New Hampshire",
                      "New Jersey",
                      "New Mexico",
                      "New York",
                      "North Carolina",
                      "North Dakota",
                      "Ohio",
                      "Oklahoma",
                      "Oregon",
                      "Pennsylvania",
                      "Rhode Island",
                      "South Carolina",
                      "South Dakota",
                      "Tennessee",
                      "Texas",
                      "Utah",
                      "Vermont",
                      "Virginia",
                      "Washington",
                      "West Virginia",
                      "Wisconsin",
                      "Wyoming",
                    ].map((state) => (
                      <MenuItem key={state} value={state}>
                        {state}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={6} className="select-grid">
                <FormControl fullWidth>
                  <InputLabel id="subject-label">
                    Subject
                  </InputLabel>
                  <Select
                    label="Subject"
                    value={newExam.subject || ""}
                    onChange={(e) =>
                      setNewExam({ ...newExam, subject: e.target.value })
                    }
                  >
                    {[
                      "Mathematics",
                      "Reading",
                      "Writing",
                      "Science",
                      "Social Studies",
                      "Algebra I",
                      "English I",
                      "English II",
                      "Biology",
                      "U.S.History",
                    ].map((subject) => (
                      <MenuItem key={subject} value={subject}>
                        {subject}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>


              <Grid item xs={12} className="select-grid">
                <FormControl fullWidth>
                  <InputLabel id="gradeLevel-label">Grade Level</InputLabel>
                  <Select
                    label="Grade Level"
                    fullWidth
                    value={newExam.gradeLevelId || ""}
                    onChange={(e) =>
                      setNewExam({ ...newExam, gradeLevelId: e.target.value })
                    }
                  >
                    {[...Array(11)].map((_, i) => (
                      <MenuItem key={i + 2} value={i + 2}>
                        {i + 2}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>


              <Grid item xs={12} className="select-grid">
                <FormControl fullWidth>
                  <InputLabel id="gradeLevel-label">Year</InputLabel>
                  <Select
                    label="Year"
                    type="number"
                    fullWidth
                    value={newExam.year}
                    onChange={(e) =>
                      setNewExam({ ...newExam, year: e.target.value })
                    }
                  >
                    {Array.from({ length: 21 }, (_, i) => 2012 + i).map((year) => (
                      <MenuItem key={year} value={year}>
                        {year}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setCreateDialogOpen(false)}
            color="secondary"
            variant="outlined"
          >
            Cancel
          </Button>
          <Button
            onClick={handleCreateExam}
            color="primary"
            variant="contained"
            disabled={isCreating}
          >
            {isCreating ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              "Create"
            )}
          </Button>
        </DialogActions>
      </Dialog>
      <Modal open={open} onClose={() => setOpen(false)}>
        <Box
          sx={{
            width: 500,
            bgcolor: "background.paper",
            boxShadow: 24,
            borderRadius: 2,
            p: 3,
            mx: "auto",
            mt: 10,
            maxHeight: "80vh",
            overflowY: "auto",
          }}
        >
          <Typography variant="h6" gutterBottom>
            Select Questions for {selectedExam?.examName || "Exam"}
          </Typography>

          {questionList && questionList.length === 0 ? (
            <Typography>No questions found.</Typography>
          ) : (
            questionList?.map((question, index) => (
              <Box key={index} display="flex" alignItems="center" mb={1}>
                <img
                  src="https://i.pinimg.com/564x/a6/25/88/a62588dc61ca87e10f1f0cd052123314.jpg"
                  alt={`Question ${index + 1}`}
                  style={{ width: 40, height: 40, borderRadius: '50%', marginRight: 10 }}
                />
                <Box flexGrow={1}>
                  <Typography variant="body1">{question.questionText}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {question.description || "No description"}
                  </Typography>
                </Box>
                <Checkbox />
              </Box>
            ))
          )}


        </Box>
      </Modal>

      <style>
        {`
      .custom-padding-right {
        padding-right: 100px;
      }
      .select-grid {
        width: 226px;
      }
        .create_exam_box
      {
        margin-left:45px;
        }
            .edit_exam_box
      {
        margin-left:45px;
        }
        .form_DialogTitle {
        text-align: center;
        }
    `}
      </style>
    </Box>
  );

};

export default ExamDashboard;