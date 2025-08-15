import React, { useState, useEffect } from 'react';
import {
  Box, Typography, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem,
  Paper, Tooltip, Radio, Table, TableContainer, TableBody, TableCell, TableHead, TableRow, FormControl, FormLabel, RadioGroup, FormControlLabel,
  CircularProgress, TablePagination, Checkbox
} from '@mui/material';
import { Avatar } from "@mui/material";
import { useNavigate, useLocation } from 'react-router-dom';
import { getAccessToken } from '../../../API/Auth';
import { Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';
import axios from "axios";
import Swal from 'sweetalert2';
import { InlineMath, BlockMath } from 'react-katex';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { format } from "date-fns";



//import 'katex/dist/katex.min.css';

const config = {
  loader: { load: ["input/tex", "output/chtml"] },
};



const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const subjects = ["Mathematics", "Reading", "Writing", "Science", "Social Studies", "Algebra I", "English I", "English II", "Biology", "U.S. History"];
const getFreshForm = () => ({
  question: '', subject: '', difficulty: '', correctOption: '',
  options: [
    { label: 'A', text: '' },
    { label: 'B', text: '' },
    { label: 'C', text: '' },
    { label: 'D', text: '' },
  ],
  explanation: '', image: null, gradeLevel: '', description: ''
});
const Questions = () => {
  const [page, setPage] = useState(0);
  const [rowsPerPage] = useState(50);
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };


  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [formList, setFormList] = useState([getFreshForm()]);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [currentEditQuestion, setCurrentEditQuestion] = useState(null);
  const [editForm, setEditForm] = useState(getFreshForm());
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [studentList, setStudentList] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");

  // // Update selectAll checkbox if selectedStudents changes


  // Filtered list based on search term
  const filteredStudents = studentList.filter((student) => {
    const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();
    return fullName.includes(searchTerm.toLowerCase());
  });
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const teacherId = sessionStorage.getItem('teacherAccountId');

  // Keep selectAll checkbox in sync with selectedStudents
  useEffect(() => {
    if (studentList.length > 0) {
      setSelectAll(selectedStudents.length === studentList.length);
    }
  }, [selectedStudents, studentList]);

  // Clean up selected students when search term changes
  useEffect(() => {
    if (searchTerm) {
      // Remove any selected students that are no longer in the filtered list
      const validSelectedStudents = selectedStudents.filter(studentId => 
        filteredStudents.some(student => student.studentId === studentId)
      );
      if (validSelectedStudents.length !== selectedStudents.length) {
        setSelectedStudents(validSelectedStudents);
      }
    }
  }, [searchTerm, filteredStudents, selectedStudents]);

  // Handle individual student selection
  const handleStudentSelection = (studentId, checked) => {
    if (checked) {
      setSelectedStudents(prev => [...prev, studentId]);
    } else {
      setSelectedStudents(prev => prev.filter(id => id !== studentId));
    }
  };

  // Handle select all functionality
  const handleSelectAll = (checked) => {
    if (checked) {
      // Select all students
      setSelectedStudents(studentList.map(s => s.studentId));
    } else {
      // Deselect all students
      setSelectedStudents([]);
    }
  };
  const [error, setError] = useState(null);
  const [selectedQuestionForAssign, setSelectedQuestionForAssign] = useState(null);
  const [filters, setFilters] = useState({
    gradeLevel: "3",
    subject: "Mathematics"
  });
  const [isAssigning, setIsAssigning] = useState(false);
  useEffect(() => {
    if (location.state) {
      setFilters({
        gradeLevel: location.state.selectedGrade,
        subject: location.state.selectedSubject
      });
    }
  }, [location.state]);
  const paginatedQuestions = questions.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );
  const [firstLoad, setFirstLoad] = useState(true);
  const [gradeLevels, setGradeLevels] = useState(["2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]);
  const handleOpen = () => setOpen(true);
  const [dueDate, setDueDate] = useState(new Date());


  const role = sessionStorage.getItem("userRole");
  const handleClose = () => {
    setOpen(false);
    setFormList([getFreshForm()]);
    setErrors([]);
  };
  const handleChange = (index, e) => {
    const { name, value } = e.target;
    const updated = [...formList];
    updated[index][name] = value;
    setFormList(updated);
  };
  const handleImageChange = (index, file) => {
    const updated = [...formList];
    updated[index].image = file;
    setFormList(updated);
  };
  const handleAddForm = () => {
    if (formList.length < 5) {
      setFormList([...formList, getFreshForm()]);
      setErrors([...errors, {}]);
    }
  };
  const handleFirstLabelSelect = (index, selectedLabel) => {
    const startIndex = alphabet.indexOf(selectedLabel);
    if (startIndex + 5 > alphabet.length) {
      alert('Invalid label range. Choose a label that allows 5 continuous letters.');
      return;
    }
    const newOptions = Array.from({ length: 5 }, (_, i) => ({
      label: alphabet[startIndex + i],
      text: '',
    }));
    const updatedForm = [...formList];
    updatedForm[index].options = newOptions;
    updatedForm[index].correctOption = '';
    setFormList(updatedForm);
  };
  const handleLabelChange = (index, optIdx, value) => {
    const newLabel = value.toUpperCase().slice(0, 1);
    const updatedForm = [...formList];
    const isDuplicate = updatedForm[index].options.some(
      (opt, i) => opt.label === newLabel && i !== optIdx
    );
    if (newLabel && !isDuplicate) {
      updatedForm[index].options[optIdx].label = newLabel;
      if (updatedForm[index].correctOption === updatedForm[index].options[optIdx].label) {
        updatedForm[index].correctOption = newLabel;
      }
      setFormList(updatedForm);
    }
  };
  const handleRemoveForm = (index) => {
    const updated = [...formList];
    updated.splice(index, 1);
    setFormList(updated);
    const newErrors = [...errors];
    newErrors.splice(index, 1);
    setErrors(newErrors);
  };
  const handleRemoveOption = (index, optIdx) => {
    const updatedForm = [...formList];
    updatedForm[index].options.splice(optIdx, 1);
    setFormList(updatedForm);
  };
  const validateForm = (form) => {
    const newErrors = {};
    if (!form.question.trim()) newErrors.question = "Question is required";
    if (!form.subject) newErrors.subject = "Subject is required";
    if (!form.difficulty) newErrors.difficulty = "Difficulty is required";
    if (!form.gradeLevelId) newErrors.gradeLevelId = "Grade level is required";
    if (!form.correctOption) newErrors.correctOption = "Correct answer is required";
    const validOptions = form.options.filter(opt => opt.label && opt.text);
    if (validOptions.length < 2) newErrors.options = "At least two options are required";
    return newErrors;
  };
  const fetchQuestionById = async (id) => {

    try {
      const token = sessionStorage.getItem("accessToken");
      const response = await fetch(`https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions/${id}/answers`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch question details");

      const data = await response.json();

      return data;
    } catch (error) {
      console.error("Fetch Question Error:", error);

      Swal.fire("Error", "Could not load question details for editing", "error");
      return null;
    }
  };

  const handleEditClick = async (question) => {
    setLoading(true);
    const fullQuestion = await fetchQuestionById(question.questionId);
    if (!fullQuestion || !fullQuestion.answers) return;

    const mappedOptions = fullQuestion.answers.map((ans) => ({
      label: ans.answerLetterNumber,
      text: ans.answerText,
    }));
    const correct = fullQuestion.answers.find(a => a.isCorrect);

    setEditForm({
      question: fullQuestion.questionText,
      subject: fullQuestion.subject,
      difficulty: fullQuestion.difficulty,
      gradeLevelId: fullQuestion.gradeLevelId,
      options: mappedOptions,
      correctOption: correct?.answerLetterNumber || '',
      description: fullQuestion.description || '',
      tag: fullQuestion.tag || '',
      image: null,
    });
    setLoading(false);
    setCurrentEditQuestion(fullQuestion);
    setEditOpen(true);
  };


  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };

  const handleEditOptionChange = (index, value) => {
    const updated = [...editForm.options];
    updated[index].text = value;
    setEditForm(prev => ({ ...prev, options: updated }));
  };

  const handleEditImageChange = (file) => {
    setEditForm(prev => ({ ...prev, image: file }));
  };

  const handleEditSave = async () => {
    const token = sessionStorage.getItem("accessToken");
    if (!token || !currentEditQuestion) return;

    const answers = editForm.options.map((opt, index) => ({
      questionId: currentEditQuestion.questionId,
      answerLetterNumber: opt.label,
      answerText: opt.text,
      imageGuid: null,
      isCorrect: opt.label === editForm.correctOption,
      answerId: currentEditQuestion.answers?.[index]?.answerId || null,
      description: null
    }));

    const payload = {
      gradeLevelId: parseInt(editForm.gradeLevelId),
      subject: editForm.subject,
      questionText: editForm.question,
      difficulty: editForm.difficulty,
      description: editForm.description || '',
      questionType: "multiple_choice",
      dataType: "QuestionUpdateRecord",
      tag: editForm.tag || '',
      questionAnswer: answers
    };

    const formData = new FormData();
    formData.append("metadata", new Blob([JSON.stringify(payload)], { type: "application/json" }));
    if (editForm.image) {
      formData.append("image", editForm.image);
    }

    try {
      const response = await fetch(`https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions/${currentEditQuestion.questionId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Update failed:", errorData);
        Swal.fire("Error", "Update failed!", "error");
      } else {
        Swal.fire("Success", "Question updated!", "success");
        setEditOpen(false);
        fetchQuestions();
      }
    } catch (err) {
      console.error("Network error:", err);
      Swal.fire("Error", "Something went wrong", "error");
    }
  };


  const handleCreate = async () => {
    const allErrors = formList.map(validateForm);
    const hasError = allErrors.some(err => Object.keys(err).length > 0);
    setErrors(allErrors);
    if (hasError) {
      Swal.fire("Validation Error", "Please fill all required fields correctly.", "error");
      return;
    }
    const payload = formList.map(form => {
      const answers = form.options
        .filter(opt => opt.label && opt.text)
        .map(opt => ({
          answerLetterNumber: opt.label,
          answerText: opt.text,
          isCorrect: opt.label === form.correctOption
        }));
      const questionObj = {
        questionText: form.question,
        difficulty: form.difficulty,
        questionType: "multiple_choice",
        dataType: "QuestionRequestMetadata",
        answers: answers,
        subject: form.subject,
        gradeLevelId: form.gradeLevelId
      };
      if (form.description) questionObj.description = form.description;
      if (form.tag) questionObj.tag = form.tag;
      return questionObj;
    });
    try {
      setLoading(true);
      const token = sessionStorage.getItem("accessToken");
      const formData = new FormData();
      const jsonBlob = new Blob([JSON.stringify(payload)], {
        type: "application/json"
      });
      formData.append("metadata", jsonBlob);
      const response = await fetch("https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });
      if (!response.ok) throw new Error(`Failed: ${response.statusText}`);
      const result = await response.json();
      //setQuestions(prev => [...prev, ...formList]);
      handleClose();
      Swal.fire("Success", "Questions created successfully!", "success");
    } catch (error) {
      Swal.fire("Error", "Submission failed. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };
  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const token = sessionStorage.getItem("accessToken");
      const query = new URLSearchParams({
        gradeLevel: filters.gradeLevel,
        subject: filters.subject,
        pageNumber: 1,
        pageSize: 100
      }).toString();

      const response = await fetch(`https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions?${query}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch questions");

      const data = await response.json();
      console.log("API Response:", data);
      setQuestions(data.questionResponse || []);
    } catch (error) {
      console.error("Fetch Error:", error);
      Swal.fire("Error", "Could not fetch questions", "error");
    } finally {
      setLoading(false);
    }
  };
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const handleSearch = () => {
    if (!filters.gradeLevel || !filters.subject) {
      alert("Please select both Grade Level and Subject.");
      return;
    }
    fetchQuestions();
  };
  useEffect(() => {
    if (filters.gradeLevel && filters.subject) {
      fetchQuestions();
    }
  }, [filters.gradeLevel, filters.subject]);

  const navigate = useNavigate();
  const handleView = (question) => {
    const query = new URLSearchParams({
      gradeLevel: question.gradeLevelId,
      subject: question.subject,
    }).toString();
    navigate(`/dashboard/view-question/${question.questionId}`, {
      state: {
        selectedGrade: question.gradeLevelId,
        selectedSubject: question.subject,
      }
    });
  };
  const handleDelete = async (questionId) => {
    const confirm = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you really want to delete this question?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!',
    });

    if (!confirm.isConfirmed) return;

    const token = sessionStorage.getItem("accessToken");
    if (!token) {
      Swal.fire("Unauthorized", "Please login to continue", "error");
      return;
    }
    try {
      const res = await fetch(`https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions?ids=${questionId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to delete");
      Swal.fire("Deleted!", "The question has been deleted.", "success");
      setQuestions((prev) => prev.filter((q) => q.questionId !== questionId));
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "You can't Delete this Question!", "error");
    }
  };
  // const isMath = (text) => text.includes("\\") || /[=^_]/.test(text);
  // const SafeMathRender = ({ text }) => {
  //   try {
  //     return <BlockMath math={text} />;
  //   } catch (err) {
  //     return <Typography variant="body1">{text}</Typography>;
  //   }
  // };
  const isMathExpression = (text) => {
    return /[\\^_={}\[\]]/.test(text);
  };

  const QuestionRenderer = ({ text }) => {
    if (!text) return null;
    return isMathExpression(text) ? (
      <BlockMath math={text} />
    ) : (
      <Typography variant="body1">{text}</Typography>
      // <Typography variant="body1">i am here</Typography>
    );
  };
  const handleAssignQuestion = async (question) => {
    setSelectedQuestionForAssign(question);
    // Reset selections when opening dialog
    setSelectedStudents([]);
    setSelectAll(false);
    await fetchStudentsByTeacher();
    setAssignDialogOpen(true);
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

  return (
    <Box sx={{ p: 3 }}>
      <style>{`
        .katex-html { display: none; }
        
        /* Beautiful DatePicker Styling */
        .react-datepicker-wrapper {
          width: 100%;
        }
        
        .react-datepicker {
          font-family: 'Inter', 'Roboto', sans-serif;
          border: none;
          border-radius: 20px;
          box-shadow: 0 25px 80px rgba(0,0,0,0.12);
          border: 1px solid #f0f0f0;
          overflow: hidden;
        }
        
        .react-datepicker__header {
          background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
          border: none;
          padding: 24px 20px 20px;
          position: relative;
        }
        
        .react-datepicker__header::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
          opacity: 0.9;
        }
        
        .react-datepicker__current-month {
          color: white;
          font-size: 20px;
          font-weight: 700;
          margin-bottom: 12px;
          position: relative;
          z-index: 1;
          text-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .react-datepicker__day-names {
          margin: 15px 0 10px;
          position: relative;
          z-index: 1;
        }
        
        .react-datepicker__day-name {
          color: rgba(255,255,255,0.9);
          font-weight: 600;
          width: 36px;
          height: 36px;
          line-height: 36px;
          margin: 0;
          border-radius: 50%;
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .react-datepicker__day {
          width: 36px;
          height: 36px;
          line-height: 36px;
          margin: 3px;
          border-radius: 50%;
          border: 2px solid transparent;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          font-weight: 500;
          font-size: 14px;
          cursor: pointer;
        }
        
        .react-datepicker__day:hover {
          background-color: rgba(255,255,255,0.1);
          transform: scale(1.15);
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        
        .react-datepicker__day--selected {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          font-weight: 700;
          box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4);
          transform: scale(1.1);
        }
        
        .react-datepicker__day--today {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          color: white;
          font-weight: 700;
          box-shadow: 0 4px 15px rgba(245, 158, 11, 0.4);
        }
        
        .react-datepicker__day--keyboard-selected {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: white;
          font-weight: 700;
        }
        
        .react-datepicker__time-container {
          border-left: 1px solid #f0f0f0;
          background: #fafafa;
        }
        
        .react-datepicker__time-header {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          color: white;
          padding: 20px 15px;
          font-weight: 700;
          font-size: 16px;
          text-align: center;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        
        .react-datepicker__time-list {
          max-height: 200px;
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: #cbd5e1 #f1f5f9;
        }
        
        .react-datepicker__time-list::-webkit-scrollbar {
          width: 6px;
        }
        
        .react-datepicker__time-list::-webkit-scrollbar-track {
          background: #f1f5f9;
          background: #f1f5f9;
          border-radius: 3px;
        }
        
        .react-datepicker__time-list::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        
        .react-datepicker__time-list::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
        
        .react-datepicker__time-list-item {
          padding: 12px 20px;
          transition: all 0.2s ease;
          border-bottom: 1px solid #f1f5f9;
          font-weight: 500;
        }
        
        .react-datepicker__time-list-item:hover {
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          color: #1e293b;
        }
        
        .react-datepicker__time-list-item--selected {
          background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
          color: #1d4ed8;
          font-weight: 700;
          border-left: 4px solid #3b82f6;
        }
        
        .react-datepicker__input-container input {
          width: 100%;
          padding: 16px 20px;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          font-size: 15px;
          font-weight: 500;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          color: #1e293b;
          box-shadow: 0 2px 8px rgba(0,0,0,0.04);
        }
        
        .react-datepicker__input-container input:focus {
          outline: none;
          border-color: #6366f1;
          background: white;
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1), 0 8px 25px rgba(0,0,0,0.08);
          transform: translateY(-2px);
        }
        
        .react-datepicker__input-container input:hover {
          border-color: #a5b4fc;
          background: white;
          box-shadow: 0 4px 15px rgba(0,0,0,0.06);
        }
        
        .react-datepicker__input-container input::placeholder {
          color: #94a3b8;
          font-weight: 400;
        }
        
        /* Navigation arrows */
        .react-datepicker__navigation {
          top: 20px;
        }
        
        .react-datepicker__navigation--previous {
          left: 20px;
        }
        
        .react-datepicker__navigation--next {
          right: 20px;
        }
        
        .react-datepicker__navigation-icon::before {
          border-color: white;
          border-width: 2px 2px 0 0;
        }
        
        .react-datepicker__navigation:hover .react-datepicker__navigation-icon::before {
          border-color: rgba(255,255,255,0.8);
        }
        
        .react-datepicker__month-container {
          border-radius: 20px;
        }
      `}</style>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">Questions</Typography>
        {role === "ADMIN" && (
          <Button variant="contained" color="primary" onClick={handleOpen}>CREATE QUESTION</Button>
        )}
      </Box>

      <Box display="flex" gap={2} mb={3}>
        <TextField
          select
          label="Select Subject"
          name="subject"
          value={filters.subject}
          onChange={handleFilterChange}
          sx={{ width: '30%' }}
        >
          <MenuItem value="">All Subjects</MenuItem>
          {subjects.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
        </TextField>

        <TextField
          select
          label="Select Grade"
          name="gradeLevel"
          value={filters.gradeLevel}
          onChange={handleFilterChange}
          sx={{ width: '30%' }}
        >
          <MenuItem value="">All Grades</MenuItem>
          {gradeLevels.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
        </TextField>

        {/* <Button variant="contained" onClick={handleSearch}>APPLY</Button> */}
      </Box>

      <Paper elevation={3}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell align="center" sx={{ width: 50 }}><strong>S.No</strong></TableCell>
              <TableCell align="center" sx={{ width: 400 }}><strong>Questions</strong></TableCell>
              <TableCell align="center" sx={{ width: 120 }}><strong>Grade Level</strong></TableCell>
              <TableCell align="center" sx={{ width: 120 }}><strong>Subject</strong></TableCell>
              <TableCell align="center" sx={{ width: 120 }}><strong>Difficulty</strong></TableCell>
              <TableCell align="center" sx={{ width: 100 }}><strong>Options</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedQuestions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">No questions found</TableCell>
              </TableRow>
            ) : (
              paginatedQuestions.map((q, idx) => (
                <TableRow key={q.questionId || idx} hover>
                  <TableCell align="center">{page * rowsPerPage + idx + 1}</TableCell>
                  <TableCell align="left" sx={{
                    maxWidth: 400,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    cursor: 'pointer'
                  }}>
                    {/* {//isMath(q.questionText) ? ( */}
                    {/* { //<Tooltip title={q.questionText}> */}
                    <QuestionRenderer text={q.questionText} />
                    {/* // </Tooltip> */}
                    {/* ) : ( */}
                    {/* <p>{q.questionText}</p> */}

                    {/* <QuestionRenderer text={q.questionText} /> */}
                    {/* )} */}
                    {/* <Tooltip title={q.questionText}> */}
                    {/* <BlockMath math={q.questionText} /> */}
                    {/* </Tooltip>  */}
                    {/* {q.questionText} */}
                  </TableCell>
                  <TableCell align="center">{q.gradeLevelId}</TableCell>
                  <TableCell align="center">{q.subject}</TableCell>
                  <TableCell align="center">{q.difficulty}</TableCell>
                  {role === "ADMIN" ? (
                    <TableCell align="center">
                      <Tooltip title="Edit">
                        <IconButton onClick={() => handleEditClick(q)}><EditIcon fontSize="small" color="primary" /></IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton onClick={() => handleDelete(q.questionId)}>
                          <DeleteIcon fontSize="small" color="error" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  ) : role === "TEACHER" ? (
                    <TableCell align="center">
                      <IconButton
                        color="info"
                        size="small"
                        onClick={() => handleView(q)}
                      >
                        <VisibilityIcon />
                      </IconButton>
                      <IconButton
                        color="info"
                        size="small"
                        onClick={() => handleAssignQuestion(q)}
                      >
                        <AssignmentIndIcon />
                      </IconButton>
                    </TableCell>
                  ) : (
                    "N/A"
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination Controls */}
        <TablePagination
          component="div"
          count={questions.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[50]} // Only show 50 per page
        />
      </Paper>
      <Dialog open={assignDialogOpen} onClose={() => setAssignDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold' }} >Assign Questions to Students</DialogTitle>
        <DialogContent>
          <Box mb={2}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Box display="flex" alignItems="center" gap={1}>
                <Checkbox
                  checked={selectAll}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                />
                <Typography fontWeight="bold" fontSize={16}>
                  Select All
                </Typography>
              </Box>
              <Typography fontSize={14} color="text.secondary" fontWeight="bold">
                Selected: {selectedStudents.length} / Total: {studentList.length}
              </Typography>
            </Box>


            <TextField
              fullWidth
              variant="outlined"
              size="small"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{
                flex: 1,
                "& .MuiInputBase-root": { height: 40 }
              }}
            />




          </Box>

          <Box
            sx={{
              maxHeight: 350,
              overflowY: "auto",
            }}
          >
            {filteredStudents.length === 0 ? (
              <Typography>No students found.</Typography>
            ) : (
              filteredStudents.map((student) => {
                const isSelected = selectedStudents.includes(student.studentId);

                // Use first letter as avatar or replace with image if available
                const avatarLetter = student.firstName?.[0] || "?";

                // Different background colors for avatar circles
                const avatarBgColors = ["#D8D8F9", "#D8EDF9", "#B8D8F9", "#D8F9EB", "#E0D8F9"];
                const avatarBg = avatarBgColors[student.studentId % avatarBgColors.length];

                return (
                  <Box
                    key={student.studentId}
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    mb={1.5}
                    px={1}
                    py={0.75}
                    borderRadius={2}
                    sx={{
                      borderRadius: "12px",
                      mb: 1,
                      bgcolor: "#fff",
                      boxShadow: "0px 1px 3px rgba(0,0,0,0.05)",
                      "&:hover": { bgcolor: "#f9f9f9", cursor: "pointer" }
                    }}
                  >
                    <Box display="flex" alignItems="center" gap={2}>
                      <Avatar
                        sx={{
                          bgcolor: avatarBg,
                          width: 40,
                          height: 40,
                          color: "#555",
                          fontWeight: "bold",
                          fontSize: 18,
                        }}
                      >
                        {avatarLetter}
                      </Avatar>
                      <Box>
                        <Typography fontWeight="bold" fontSize={15}>
                          {student.firstName} {student.lastName}
                        </Typography>
                        <Typography fontSize={13} color="text.secondary">
                          {student.emailAddress}
                        </Typography>
                      </Box>
                    </Box>

                    <Checkbox
                      checked={isSelected}
                      onChange={(e) => {
                        e.stopPropagation();
                        handleStudentSelection(student.studentId, e.target.checked);
                      }}
                      sx={{
                        color: isSelected ? "#4caf50" : undefined,
                        "&.Mui-checked": {
                          color: "#4caf50",
                        },
                        "& .MuiSvgIcon-root": {
                          borderRadius: "50%",
                          fontSize: 28,
                        },
                      }}
                    />
                  </Box>
                );
              })
            )}
          </Box>
        </DialogContent>

        <DialogActions sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                         <LocalizationProvider dateAdapter={AdapterDateFns}>
               <DateTimePicker
                 label="Due Date & Time"
                 value={dueDate}
                 onChange={(newValue) => setDueDate(newValue)}
                 renderInput={(params) => (
                   <TextField 
                     {...params} 
                     size="small" 
                     sx={{ 
                       minWidth: 280,
                       "& .MuiOutlinedInput-root": {
                         borderRadius: "12px",
                         backgroundColor: "#f8f9fa",
                         "&:hover": {
                           backgroundColor: "#e9ecef",
                         },
                         "&.Mui-focused": {
                           backgroundColor: "#ffffff",
                           boxShadow: "0 0 0 2px rgba(25, 118, 210, 0.2)",
                         }
                       },
                       "& .MuiInputLabel-root": {
                         color: "#6c757d",
                         fontWeight: 500,
                       },
                       "& .MuiInputBase-input": {
                         color: "#495057",
                         fontWeight: 500,
                         cursor: "pointer",
                       }
                     }}
                   />
                 )}
               />
             </LocalizationProvider>
          </Box>
          <Box sx={{ marginLeft: 'auto', display: 'flex', gap: 1 }}></Box>
          <Button onClick={() => setAssignDialogOpen(false)} color="secondary">
            Cancel
          </Button>
          <Button
            onClick={async () => {
              setIsAssigning(true);
              try {
                const token = sessionStorage.getItem("accessToken");
                const teacherId = sessionStorage.getItem("teacherAccountId");

                const payload = {
                  assignmentType: "QUESTION",
                  studentIds: selectedStudents,
                  examIds: [],
                  questionIds: [selectedQuestionForAssign.questionId],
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

                Swal.fire("Success", "Question assigned successfully!", "success");
                setAssignDialogOpen(false);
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
            sx={{
              borderRadius: "12px",
              textTransform: "none",
              fontWeight: 600,
              px: 3,
              py: 1.2,
              boxShadow: "0 4px 12px rgba(25, 118, 210, 0.3)",
              "&:hover": {
                boxShadow: "0 6px 20px rgba(25, 118, 210, 0.4)",
              }
            }}
          >
            {isAssigning ? "Assigning..." : "Assign"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog to create questions */}
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>Create Questions</DialogTitle>
        <DialogContent dividers>
          {formList.map((formData, index) => (
            <Paper key={index} variant="outlined" sx={{ p: 2, mb: 3, position: 'relative' }}>
              {formList.length > 1 && (
                <IconButton
                  size="small"
                  onClick={() => handleRemoveForm(index)}
                  sx={{ position: 'absolute', top: 8, right: 8 }}
                >
                  <DeleteIcon />
                </IconButton>
              )}
              <Typography variant="subtitle1" gutterBottom>Question {index + 1}</Typography>

              <TextField
                fullWidth
                name="description"
                label="Description (Optional)"
                value={formData.description}
                onChange={(e) => handleChange(index, e)}
                margin="dense"
              />


              <TextField
                fullWidth
                name="tag"
                label="Tag (Optional)"
                value={formData.tag}
                onChange={(e) => handleChange(index, e)}
                margin="dense"
              />
              <TextField
                fullWidth
                select
                name="subject"
                label="Subject"
                value={formData.subject}
                onChange={(e) => handleChange(index, e)}
                margin="dense"
                error={!!errors[index]?.subject}
                helperText={errors[index]?.subject}
              >
                {subjects.map((subj) => (
                  <MenuItem key={subj} value={subj}>{subj}</MenuItem>
                ))}
              </TextField>

              {formData.subject === "Mathematics" ? (
                <>
                  <TextField
                    fullWidth
                    name="question"
                    label="Question (LaTeX supported)"
                    value={formData.question}
                    onChange={(e) => handleChange(index, e)}
                    margin="dense"
                    error={!!errors[index]?.question}
                    helperText={errors[index]?.question}
                  />
                  {formData.question && (
                    <Box mt={1} mb={2} p={2} sx={{ backgroundColor: '#f9f9f9', borderRadius: 1, border: '1px solid #ccc' }}>
                      <Typography variant="subtitle2" gutterBottom>Preview:</Typography>
                      <BlockMath math={formData.question} />
                    </Box>
                  )}
                </>
              ) : (
                <TextField
                  fullWidth
                  name="question"
                  label="Question"
                  value={formData.question}
                  onChange={(e) => handleChange(index, e)}
                  margin="dense"
                  error={!!errors[index]?.question}
                  helperText={errors[index]?.question}
                />
              )}

              <Box mt={2}>
                <Typography>Options:</Typography>
                <Box mt={1} mb={2}>
                  <TextField
                    select
                    // label="Start Label"
                    value={formData.options[0]?.label || ''}
                    onChange={(e) => handleFirstLabelSelect(index, e.target.value)}
                    sx={{ width: 120 }}
                  >
                    {alphabet.map((char) => (
                      <MenuItem key={char} value={char}>
                        {char}
                      </MenuItem>
                    ))}
                  </TextField>
                </Box>

                {formData.options.map((option, optIdx) => (
                  <Box key={optIdx} display="flex" alignItems="center" mt={1} gap={1}>
                    <Radio
                      checked={formData.correctOption === option.label}
                      onChange={() => {
                        const updated = [...formList];
                        updated[index].correctOption = option.label;
                        setFormList(updated);
                      }}
                    />
                    <TextField
                      // label="Label"
                      value={option.label}
                      onChange={(e) => handleLabelChange(index, optIdx, e.target.value)}
                      sx={{ width: '60px' }}
                      inputProps={{ maxLength: 1 }}
                    />
                    <TextField
                      fullWidth
                      label={`Option ${option.label}`}
                      value={option.text}
                      onChange={(e) => {
                        const updated = [...formList];
                        updated[index].options[optIdx].text = e.target.value;
                        setFormList(updated);
                      }}
                    />
                    {formData.options.length > 4 && optIdx >= 4 && (
                      <IconButton onClick={() => handleRemoveOption(index, optIdx)}>
                        <DeleteIcon />
                      </IconButton>
                    )}
                  </Box>
                ))}

                {formData.options.length < 5 && (
                  <Button
                    size="small"
                    sx={{ mt: 1 }}
                    variant="outlined"
                    onClick={() => {
                      const updated = [...formList];
                      updated[index].options.push({ label: '', text: '' });
                      setFormList(updated);
                    }}
                  >
                    Add Option
                  </Button>
                )}
              </Box>



              <TextField
                fullWidth
                select
                name="difficulty"
                label="Difficulty"
                value={formData.difficulty}
                onChange={(e) => handleChange(index, e)}
                margin="dense"
                error={!!errors[index]?.difficulty}
                helperText={errors[index]?.difficulty}
              >
                <MenuItem value="Easy">Easy</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="Hard">Hard</MenuItem>
              </TextField>


              <FormControl component="fieldset" margin="dense" fullWidth>
                <TextField
                  select
                  label="Grade Level"
                  name="gradeLevelId"
                  value={formData.gradeLevelId}
                  onChange={(e) => handleChange(index, e)}
                  variant="outlined"
                  size="small"
                  error={!!errors[index]?.gradeLevelId}
                  helperText={errors[index]?.gradeLevelId}
                >
                  {[...Array(11)].map((_, i) => {
                    const grade = (i + 2).toString();
                    return (
                      <MenuItem key={grade} value={grade}>
                        {grade}
                      </MenuItem>
                    );
                  })}
                </TextField>
              </FormControl>

              <Box mt={2}>
                <Typography>Upload Image:</Typography>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageChange(index, e.target.files[0])}
                />
              </Box>

              <TextField
                fullWidth
                select
                label="Correct Answer"
                value={formData.correctOption}
                onChange={(e) => {
                  const updated = [...formList];
                  updated[index].correctOption = e.target.value;
                  setFormList(updated);
                }}
                margin="dense"
                error={!!errors[index]?.correctOption}
                helperText={errors[index]?.correctOption}
              >
                {formData.options
                  .filter(opt => opt.label && opt.text)
                  .map((opt, i) => (
                    <MenuItem key={i} value={opt.label}>
                      {opt.label} - {formData.subject === "Mathematics"
                        ? <InlineMath math={opt.text} />
                        : opt.text}
                    </MenuItem>
                  ))}
              </TextField>

            </Paper>
          ))}
          {formList.length < 5 && (
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={handleAddForm}
              fullWidth
              sx={{ mt: 2 }}
            >
              Add More Question
            </Button>
          )}
          {formList.length >= 5 && (
            <Typography color="error" align="center" mt={2}>
              Maximum 5 questions allowed.
            </Typography>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} color="inherit">Cancel</Button>
          {loading && <CircularProgress size={24} sx={{ mr: 2 }} />}
          <Button onClick={handleCreate} variant="contained" disabled={loading}>
            Save All
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit Question</DialogTitle>
        <DialogContent dividers>
          {/* <TextField fullWidth name="question" label="Question" value={editForm.question} onChange={handleEditChange} margin="dense" /> */}
          {editForm.subject === "Mathematics" ? (
            <>
              <TextField
                fullWidth
                name="question"
                label="Question (LaTeX supported)"
                value={editForm.question}
                onChange={handleEditChange}
                margin="dense"
              />
              {editForm.question && (
                <Box mt={1} mb={2} p={2} sx={{ backgroundColor: '#f9f9f9', borderRadius: 1, border: '1px solid #ccc' }}>
                  <Typography variant="subtitle2" gutterBottom>Preview:</Typography>
                  <BlockMath math={editForm.question} />
                </Box>
              )}
            </>
          ) : (
            <TextField
              fullWidth
              name="question"
              label="Question"
              value={editForm.question}
              onChange={handleEditChange}
              margin="dense"
            />
          )}

          <TextField
            fullWidth
            multiline
            minRows={2}
            name="description"
            label="Description (Optional)"
            value={editForm.description}
            onChange={handleEditChange}
            margin="dense"
          />
          <TextField
            fullWidth
            multiline
            minRows={1}
            name="tag"
            label="Tag (Optional)"
            value={editForm.tag}
            onChange={handleEditChange}
            margin="dense"
          />

          <Box mt={2}>
            <Typography>Options:</Typography>
            {editForm.options.map((option, idx) => (
              <Box key={idx} display="flex" gap={1} mt={1}>
                <Radio checked={editForm.correctOption === option.label} onChange={() => setEditForm(prev => ({ ...prev, correctOption: option.label }))} />
                <Typography>{option.label}</Typography>
                <TextField
                  fullWidth
                  multiline
                  minRows={1}
                  label={`Option ${option.label}`}
                  value={option.text}
                  onChange={(e) => handleEditOptionChange(idx, e.target.value)}
                />
              </Box>
            ))}
          </Box>

          <TextField fullWidth select name="subject" label="Subject" value={editForm.subject} onChange={handleEditChange} margin="dense">
            {subjects.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>

          <TextField fullWidth select name="difficulty" label="Difficulty" value={editForm.difficulty} onChange={handleEditChange} margin="dense">
            <MenuItem value="Easy">Easy</MenuItem>
            <MenuItem value="Medium">Medium</MenuItem>
            <MenuItem value="Hard">Hard</MenuItem>
          </TextField>

          <TextField fullWidth select name="gradeLevelId" label="Grade Level" value={editForm.gradeLevelId} onChange={handleEditChange} margin="dense">
            {gradeLevels.map(g => <MenuItem key={g} value={g}>{g}</MenuItem>)}
          </TextField>
          <TextField
            fullWidth
            select
            label="Correct Answer"
            name="correctOption"
            value={editForm.correctOption}
            onChange={handleEditChange}
            margin="dense"
          >
            {editForm.options
              .filter(opt => opt.label && opt.text)
              .map((opt, i) => (
                <MenuItem key={i} value={opt.label}>
                  {opt.label} - <InlineMath math={opt.text} />
                </MenuItem>
              ))}
          </TextField>

          <Box mt={2}>
            <Typography>Upload New Image (optional):</Typography>
            <input type="file" accept="image/*" onChange={(e) => handleEditImageChange(e.target.files[0])} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleEditSave}>Save Changes</Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default Questions;