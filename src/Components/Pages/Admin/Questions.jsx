// import React, { useState, useEffect } from 'react';
import React, { useState, useEffect, useRef, useMemo } from "react";

import {
  Box, Typography, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem,
  Paper, Tooltip, Radio, Table, TableContainer, TableBody, TableCell, TableHead, TableRow, FormControl, FormLabel, RadioGroup, FormControlLabel,
  CircularProgress, TablePagination, Checkbox, Divider
} from '@mui/material';
import { Avatar } from "@mui/material";
import { useNavigate, useLocation } from 'react-router-dom';
import { getAccessToken, handleSessionExpired } from '../../../API/Auth';
import { Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';
import axios from "axios";
import Swal from 'sweetalert2';
import { InlineMath, BlockMath } from 'react-katex';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import Flatpickr from 'react-flatpickr';
import 'flatpickr/dist/flatpickr.min.css';
import 'flatpickr/dist/themes/material_blue.css';
import { format } from "date-fns";
import ChatIcon from '@mui/icons-material/Chat';
import { renderQuestion } from "../../Utils/Mathjs";
import { IMAGE_BASE_URL } from "../../../config";
// import Latex from 'react-latex-next';
// import { MathJax } from "better-react-mathjax";



//import 'katex/dist/katex.min.css'; 
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const subjects = ["Mathematics", "Reading", "Writing", "Science", "Social Studies", "Algebra I", "English I", "English II", "Biology", "U.S. History"];
const getFreshForm = () => ({
  question: '', subject: '', difficulty: '', correctOption: '',
  options: [
    { optionId:'', label: 'A', text: '' },
    { optionId:'', label: 'B', text: '' },
    { optionId:'', label: 'C', text: '' },
    { optionId:'', label: 'D', text: '' },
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
 const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [publishQuestion,setPublishQuestion]=useState(false);
  // console.log(publishQuestion,"publishQuestion")
const [isUploading, setIsUploading] = useState(false);
const [imageUploaded, setImageUploaded] = useState(false);
const [uploadingOptions, setUploadingOptions] = useState({});
const [uploadedOptions, setUploadedOptions] = useState({});

  useEffect(() => { 
    if (location.state) {
      setPublishQuestion(location.state.publishQuestion || "");
      setEditForm(location.state.editForm || getFreshForm());
      setCurrentEditQuestion(location.state.currentEditQuestion || null);
    }
  }, [location.state]);

useEffect(() => {
  if (location.state) {
    const { selectedGrade, selectedSubject } = location.state;

    setFilters((prev) => ({
      ...prev,
      gradeLevel: selectedGrade || prev.gradeLevel,
      subject: selectedSubject || prev.subject,
    }));


    setTimeout(() => {
      fetchQuestions();
    }, 0);

    navigate(location.pathname, { replace: true });
  }
}, [location.state]);

  const filteredStudents = useMemo(() => studentList.filter((student) => {
    const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();
    return fullName.includes(searchTerm.toLowerCase());
  }), [studentList, searchTerm]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const teacherId = sessionStorage.getItem('teacherAccountId');

  // Keep selectAll checkbox in sync with selectedStudents
  // useEffect(() => {
    // if (studentList.length > 0) {
      // console.log("Selected Students:",studentList, selectedStudents);
      // setSelectAll(selectedStudents.length === studentList.length);
    // }
  // }, [selectedStudents, studentList]);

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
const [filters, setFilters] = useState(() => {
  const { selectedGrade, selectedSubject } = location.state || {};
  return {
    gradeLevel: selectedGrade || "3",
    subject: selectedSubject || "Mathematics",
    status: "All",
  };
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
  const [dueDate, setDueDate] = useState(null);
  const now = new Date();
  const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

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
        if (response.status === 401) {
          handleSessionExpired();
            return; 
        }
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
      optionId: ans.answerId,
      label: ans.answerLetterNumber,
      text: ans.answerText,
      imagePreview: ans.imageGuid ? `${IMAGE_BASE_URL}${ans.imageGuid}` : null,
      imageGuid: ans.imageGuid,
    }));
    const correct = fullQuestion.answers.find(a => a.isCorrect);

    setEditForm({
      questionId: fullQuestion.questionId,
      question: fullQuestion.questionText,
      subject: fullQuestion.subject,
      difficulty: fullQuestion.difficulty,
      gradeLevelId: fullQuestion.gradeLevelId,
      options: mappedOptions,
      correctOption: correct?.answerLetterNumber || '',
      description: fullQuestion.description || '',
      tag: fullQuestion.tag || '',
      image: null,
      imagePreview: fullQuestion.imageGuid ? `${IMAGE_BASE_URL}${fullQuestion.imageGuid}` : null,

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
  
  useEffect(()=>{
    if(publishQuestion === true){
      handleEditSave();
      setPublishQuestion(false);
    }
  },[publishQuestion,currentEditQuestion,editForm])

  const handleEditSave = async () => {
    const token = sessionStorage.getItem("accessToken");
    if (!token || !currentEditQuestion) return;
  setIsUploading(true);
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
      questionType: "multiple_choice_single",
      dataType: "QuestionUpdateRecord",
      tag: editForm.tag || '',
      questionAnswer: answers,
      ...(publishQuestion ? { status: "PUBLISHED" } : {})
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
        if (response.status === 401) {
          handleSessionExpired();
            return; 
        }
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
     finally {
    // 🔹 Stop loader
    setIsUploading(false);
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
        questionType: "multiple_choice_single",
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
              if (response.status === 401) {
          handleSessionExpired();
            return; 
        }
      if (!response.ok) throw new Error(`Failed: ${response.statusText}`);
      await response.json();
      handleClose();

      Swal.fire("Success", "Questions created successfully!", "success");
      await fetchQuestions(); 
      //setQuestions(prev => [...prev, ...formList]);
      // handleClose();
      // Swal.fire("Success", "Questions created successfully!", "success");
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
    const queryParams = {
      pageNumber: 1,
      pageSize: 100,
    };

    // Include gradeLevel if selected
    if (filters.gradeLevel) queryParams.gradeLevel = parseInt(filters.gradeLevel, 10);
    // Include subject if selected
    if (filters.subject) queryParams.subject = filters.subject;

    // Status handling
    if (role === "ADMIN") {
      if (filters.status && filters.status !== "All") {
        queryParams.questionStatus = filters.status; // can be DRAFT or PUBLISHED
      }
    } else if (role === "TEACHER") {
      queryParams.questionStatus = "PUBLISHED"; // teachers always see published
    }

    const query = new URLSearchParams(queryParams).toString();
    const response = await fetch(
      `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions?${query}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (response.status === 401) {
      handleSessionExpired();
      return;
    }

    if (!response.ok) throw new Error("Failed to fetch questions");

    const data = await response.json();
    setQuestions(data.questionResponse || []);
  } catch (error) {
    console.error("Fetch Error:", error);
  } finally {
    setLoading(false);
  }
};


const handleFilterChange = (e) => {
  const { name, value } = e.target;

  setFilters((prev) => ({
    ...prev,
    [name]: value === "" ? "" : value, // keep empty string for "All"
  }));
};

useEffect(() => { 
  fetchQuestions(); // always call
}, [filters]);




  const handleSearch = () => {
    if (!filters.gradeLevel || !filters.subject) {
      alert("Please select both Grade Level and Subject.");
      return;
    }
    fetchQuestions();
  };


 
  const handleView = (question, editForm, currentEditQuestion) => {
    const query = new URLSearchParams({
      gradeLevel: question.gradeLevelId,
      subject: question.subject,
    }).toString();
    navigate(`/dashboard/view-question/${question.questionId}`, {
      state: {
        selectedGrade: question.gradeLevelId,
        selectedSubject: question.subject,
        publishQuestion: true,
        currentEditQuestion,
        editForm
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
              if (res.status === 401) {
          handleSessionExpired();
            return; 
        }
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
      <BlockMath math={text.replace(/ ([A-Za-z])/g, ' \\ $1')} />
    ) : (
      <Typography variant="body1">{text}</Typography>
      // <Typography variant="body1">i am here</Typography>
    );
  };
  const handleAssignQuestion = async (question) => {
    setSelectedQuestionForAssign(question);
    // Reset selections when opening dialog
    setSelectedStudents([]);
    // setSelectAll(false);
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
          if (response.status === 401) {
      handleSessionExpired();
        return; 
    }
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

  const pickerRef = useRef();

  const stopInsideClick = (e) => {
    e.stopPropagation();
  };

  const handleCalendarOpen = () => {
    const calendar = document.querySelector(".flatpickr-calendar");
    if (calendar) {
      calendar.addEventListener("mousedown", stopInsideClick, true);
    }
  };

  const handleCalendarClose = () => {
    const calendar = document.querySelector(".flatpickr-calendar");
    if (calendar) {
      calendar.removeEventListener("mousedown", stopInsideClick, true);
    }
  };
  const handleViewClick = async (question) => {
    const fullQuestion = await fetchQuestionById(question.questionId);
    if (!fullQuestion || !fullQuestion.answers) return;

    const mappedOptions = fullQuestion.answers.map((ans) => ({
      optionId: ans.answerId,
      label: ans.answerLetterNumber,
      text: ans.answerText,
    }));
    const correct = fullQuestion.answers.find(a => a.isCorrect);

    const newEditForm = {
      question: fullQuestion.questionText,
      subject: fullQuestion.subject,
      difficulty: fullQuestion.difficulty,
      gradeLevelId: fullQuestion.gradeLevelId,
      options: mappedOptions,
      correctOption: correct?.answerLetterNumber || '',
      description: fullQuestion.description || '',
      tag: fullQuestion.tag || '',
      image: null,
    };
    return { newEditForm, fullQuestion };
  };

  const handleAssignToMeClick = async (questionId) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, Assign to me!",
    });
  
    if (!result.isConfirmed) return;
  
    const token = sessionStorage.getItem("accessToken");
    const teacherId = sessionStorage.getItem("teacherAccountId");
    const studentId = sessionStorage.getItem("studentAccountId");
  
    const payload = {
      assignmentType: "QUESTION",
      examIds: [0], 
      questionIds: [questionId],
      dueDate: dueDate instanceof Date
        ? dueDate.toISOString()
        : oneHourLater.toISOString(),
    };
  
    try {
      const response = await axios.post(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students/${studentId}/self-assignments`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
  
      if (response.status === 200 || response.status === 201) {
        Swal.fire("Assigned!", "The exam has been Assigned.", "success");
      }
    } catch (error) {
      if (error.response && error.response.status === 401) {
        handleSessionExpired();
      } else {
        console.error(error);
        Swal.fire("Error", "Something went wrong!", "error");
      }
    }
  };
  const handleImageUpload = async (questionId) => {
  const formData = new FormData();
  formData.append("file", editForm.image);
  try {
        setIsUploading(true); 
    setImageUploaded(false); 
    await axios.patch(`https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions/${questionId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    Swal.fire("Success", "Question image updated successfully!", "success");
        setImageUploaded(true); 

  } catch (error) {
    Swal.fire("Error", "Failed to upload question image", "error");
        setIsUploading(false);

  }
     finally {
    setIsUploading(false); 
  }
};

const handleOptionImageUpload = async (questionId, option) => {
  const formData = new FormData();
  formData.append("file", option.image);
  console.log('option ',option);
  try {
        setUploadingOptions((prev) => ({ ...prev, [option.optionId]: true }));
    setUploadedOptions((prev) => ({ ...prev, [option.optionId]: false }));
    await axios.patch(
      `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions/${questionId}/answers/${option.optionId}/image`, 
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    Swal.fire("Success", `Image for ${option.label} updated!`, "success");
        setUploadedOptions((prev) => ({ ...prev, [option.optionId]: true }));

  } catch (error) {
    Swal.fire("Error", "Failed to upload option image", "error");
        setUploadingOptions((prev) => ({ ...prev, [option.optionId]: false }));

  }
};



  return (
    <Box sx={{ p: 3 }}>
         <style>{`
        .katex-html { display: none; }
        .custom-flatpickr-input {
          width: 220px !important;
          padding: 10px 14px !important;
          border: 2px solid #e2e8f0 !important;
          border-radius: 12px !important;
          font-size: 14px !important;
          font-weight: 500 !important;
          background: #ffffff !important;
          color: #1e293b !important;
          transition: all 0.3s ease !important;
          cursor: pointer !important;
          box-shadow: 0 2px 8px rgba(0,0,0,0.04) !important;
        }
        .custom-flatpickr-input:focus {
          outline: none !important;
          border-color: #6366f1 !important;
          box-shadow: 0 0 0 3px rgba(99,102,241,0.12) !important;
        }
        .flatpickr-calendar {
          z-index: 1500 !important;
          border-radius: 14px !important;
          box-shadow: 0 20px 60px rgba(0,0,0,0.18) !important;
        }
        .flatpickr-time .numInputWrapper input, .flatpickr-day {
          font-weight: 600 !important;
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
  value={filters.subject}  // always a string
  onChange={handleFilterChange}
  sx={{ width: '30%' }}
>
  {/* <MenuItem value="">All Subjects</MenuItem> */}
  {subjects.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
</TextField>

<TextField
  select
  label="Select Grade"
  name="gradeLevel"
  value={filters.gradeLevel}  // always a string
  onChange={handleFilterChange}
  sx={{ width: '30%' }}
>
  {/* <MenuItem value="">All Grades</MenuItem> */}
  {gradeLevels.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
</TextField>


    {role === "ADMIN" && (

        <TextField
          select
          label="Select Status"
          name="status"
          value={filters.status}
          onChange={handleFilterChange}
          sx={{ width: "30%" }}
        >
          <MenuItem value="All">All</MenuItem>
          <MenuItem value="PUBLISHED">Published</MenuItem>
          <MenuItem value="DRAFT">Draft</MenuItem>
        </TextField>
    )}

        {/* <Button variant="contained" onClick={handleSearch}>APPLY</Button> */}
      </Box>

      <Paper elevation={3}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell align="center" sx={{ width: 50 }}><strong>S.No</strong></TableCell>
              <TableCell align="center" sx={{ width: 400 }}><strong>Questions</strong></TableCell>
              <TableCell align="center" sx={{ width: 120 }}><strong>Grade</strong></TableCell>
              {role === "ADMIN" && <TableCell align="center" sx={{ width: 120 }}><strong>Status</strong></TableCell>}
              <TableCell align="center" sx={{ width: 120 }}><strong>Subject</strong></TableCell>
              <TableCell align="center" sx={{ width: 120 }}><strong>Difficulty</strong></TableCell>
              <TableCell align="center" sx={{ width: 100 }}><strong>Options</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedQuestions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">No questions found</TableCell>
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
                    {/* <QuestionRenderer text={q.questionText} /> */}
                    <div style={{ fontSize: "16px", fontFamily: "Arial" }}>
                            {renderQuestion(q.questionText)}
                    </div>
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
                  <TableCell justifyContent="center" align="center">{q.gradeLevelId}</TableCell>
                  {role === "ADMIN" && (
  <TableCell align="center">
    <Box
      sx={{
        borderRadius: "6px",
        px: 1.5,
        py: 0.5,
        width: "fit-content",
        color: "#fff",
        fontWeight: "500",
        mx: "auto",
        bgcolor: q?.status === "PUBLISHED" ? "#4CAF50" : "#9C27B0",
      }}
    >
      {q?.status}
    </Box>
  </TableCell>
)}

              
                  <TableCell align="center">{q.subject}</TableCell>
                  <TableCell align="center">{q.difficulty}</TableCell>
                  {role === "ADMIN" ? (
                  <TableCell align="center">
                    <Box display="flex" justifyContent="center" alignItems="center" gap={1}>
                      <Tooltip title="Edit">
                        <IconButton onClick={() => handleEditClick(q)}>
                          <EditIcon fontSize="small" color="primary" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton onClick={() => handleDelete(q.questionId)}>
                          <DeleteIcon fontSize="small" color="error" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="View">
                        <IconButton color="info" size="small" 
                          onClick={async () => {
                            const { newEditForm, fullQuestion } = await handleViewClick(q);
                            handleView(q, newEditForm, fullQuestion);
                          }}>
                          <ChatIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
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
                <TableCell align="center">
                  {/* <Button
                    variant="contained"
                    color="info"
                    size="small"
                    sx={{
                      maxWidth: 120,        
                      whiteSpace: "nowrap",
                      fontWeight: "semibold"
                    }}
                    // startIcon={<AssignmentIndIcon />}
                    onClick={() => handleAssignToMeClick(q.questionId)}
                  >
                    Assign to me
                  </Button> */}
                  <IconButton
                        color="info"
                        size="small"
                        onClick={() => handleView(q)}
                      >
                        <FolderOpenIcon />
                  </IconButton>
                  <IconButton
                        color="info"
                        size="small"
                        onClick={() => handleAssignToMeClick(q.questionId)}
                      >
                        <AddCircleOutlineIcon />
                  </IconButton>
                  
                </TableCell>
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
                <input
                  type="checkbox"
                  ref={el => {
                    if (el) {
                      el.indeterminate =
                        selectedStudents.length > 0 &&
                        selectedStudents.length < studentList.length;
                    }
                  }}
                  checked={selectedStudents.length === studentList.length}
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
        <Divider sx={{ my: 2, bgcolor: 'grey.300' }} />
        <DialogActions sx={{ display: 'flex',px:4, alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant="body2" color="text.secondary" fontWeight={500}>
                Due Date & Time
              </Typography>
              <Flatpickr
                ref={pickerRef}
                value={dueDate ? dueDate : oneHourLater}
                onClose={(dates) => {
                  if (!dates?.length) return;

                  const selectedDate = dates[0];
                  const minAllowedTime = new Date(Date.now() + 60 * 60 * 1000);

                  if (selectedDate < minAllowedTime) {
                    Swal.fire({
                      icon: "error",
                      title: "Invalid Due Time",
                      text: "Please select a date and time at least 1 hour from now.",
                      confirmButtonText: "OK",
                      target: document.body
                    });
                  } else {
                    setDueDate(selectedDate);
                  }
                }}
                options={{
                  enableTime: true,
                  minuteIncrement: 15,
                  altInput: true,
                  defaultDate: oneHourLater,
                  defaultHour: new Date().getHours() + 1,
                  altFormat: "M j, Y h:i K",
                  dateFormat: "Y-m-d H:i",
                  allowInput: true,
                  closeOnSelect: false,
                  placeholder: "Select date and time",
                  appendTo: typeof document !== "undefined" ? document.body : undefined,
                  // minDate: new Date(), 
                  // minTime: new Date(Date.now() + 60 * 60 * 1000).toTimeString().slice(0, 5),

                }}
                className="date-picker-input"
              />
            </Box>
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
                  dueDate: dueDate? dueDate.toISOString() : oneHourLater.toISOString(),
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
                      {/* <BlockMath math={formData.question} /> */}
                      {/* <BlockMath math={formData.question.replace(/ ([A-Za-z])/g, ' \\ $1')}/> */}
                      <div style={{ fontSize: "16px", fontFamily: "Arial" }}>
                            {renderQuestion(formData.question)}
                      </div>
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

              {/* <Box mt={2}>
                <Typography>Upload Image:</Typography>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageChange(index, e.target.files[0])}
                />
              </Box> */}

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
              >{console.log(formData,"formData")}
                {formData.options
                  .filter(opt => opt.label && opt.text)
                  .map((opt, i) => (
                    <MenuItem key={i} value={opt.label}>
                      <span>{opt.label}</span> - {formData.subject === "Mathematics"
                        // ? <InlineMath math={opt.text.replace(/ ([A-Za-z])/g, ' \\ $1')} />
                        ?  <span style={{ fontSize: "16px", fontFamily: "Arial" }}>
                            {renderQuestion(opt.text)}
                      </span>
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
    {/* QUESTION FIELD */}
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
          <Box
            mt={1}
            mb={2}
            p={2}
            sx={{ backgroundColor: "#f9f9f9", borderRadius: 1, border: "1px solid #ccc" }}
          >
            <Typography variant="subtitle2" gutterBottom>
              Preview:
            </Typography>
            <div style={{ fontSize: "16px", fontFamily: "Arial" }}>
              {renderQuestion(editForm.question)}
            </div>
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

    {/* UPLOAD QUESTION IMAGE */}
    <Box mt={2}>
      <Typography variant="subtitle1" gutterBottom>
        Upload Question Image (optional)
      </Typography>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          border: "2px dashed #ccc",
          borderRadius: 2,
          padding: 2,
          cursor: "pointer",
          transition: "border-color 0.3s ease",
          "&:hover": { borderColor: "#1976d2" },
        }}
      >
        {!editForm.imagePreview ? (
          <>
          <img
            src={editForm.imagePreview}
            alt="Question Preview"
            style={{ width: "100%", maxHeight: 200, objectFit: "contain", borderRadius: 8 }}
          />
            <Button variant="contained" component="label" sx={{ mb: 1 }}>
              Choose Image
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files[0];
                  handleEditImageChange(file);
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = () => {
                      setEditForm((prev) => ({
                        ...prev,
                        imagePreview: reader.result,
                        image: file,
                      }));
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </Button>
            <Typography variant="body2" color="textSecondary">
              Drag & drop or click to upload
            </Typography>
          </>
        ) : (
          <Box textAlign="center">
            <img
              src={editForm.imagePreview}
              alt="Question Preview"
              style={{
                width: "100%",
                maxHeight: 200,
                objectFit: "contain",
                borderRadius: 8,
              }}
            />
            <Box mt={1} display="flex" gap={1} justifyContent="center">
              <Button
                size="small"
                variant="outlined"
                color="error"
                onClick={() =>
                  setEditForm((prev) => ({
                    ...prev,
                    imagePreview: null,
                    image: null,
                  }))
                }
              >
                Remove
              </Button>
              <Button size="small" variant="outlined" component="label">
                Change
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const file = e.target.files[0];
                    handleEditImageChange(file);
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = () => {
                        setEditForm((prev) => ({
                          ...prev,
                          imagePreview: reader.result,
                          image: file,
                        }));
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </Button>
            </Box>
          </Box>
        )}
      </Box>

    {editForm.image && !imageUploaded && (
  <Box mt={2} textAlign="center">
    {isUploading ? (
      <CircularProgress size={28} color="primary" />
    ) : (
      <Button
        variant="contained"
        color="primary"
        onClick={() => handleImageUpload(editForm.questionId)}
        disabled={isUploading}
      >
        Save Image
      </Button>
    )}
  </Box>
)}

    </Box>

    {/* DESCRIPTION + TAG */}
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

    {/* OPTIONS WITH IMAGE UPLOAD */}
    <Box mt={2}>
      <Typography variant="h6">Options:</Typography>

      {editForm.options.map((option, idx) => (
        <Box
          key={idx}
          mt={2}
          p={2}
          sx={{
            border: "1px solid #ddd",
            borderRadius: 2,
            backgroundColor:
              editForm.correctOption === option.label ? "#e6f7e6" : "#fafafa",
          }}
        >
          <Box display="flex" alignItems="center" gap={1}>
            <Radio
              checked={editForm.correctOption === option.label}
              onChange={() =>
                setEditForm((prev) => ({
                  ...prev,
                  correctOption: option.label,
                }))
              }
            />
            <Typography variant="subtitle1">{option.label}</Typography>
          </Box>

          <TextField
            fullWidth
            multiline
            minRows={1}
            label={`Option ${option.label} Text`}
            value={option.text}
            onChange={(e) => handleEditOptionChange(idx, e.target.value)}
            margin="dense"
          />

          {/* Option Image Upload */}
          <Box mt={1}>
            <Typography variant="body2">Upload Option Image (optional):</Typography>
            <Box
              sx={{
                border: "2px dashed #ccc",
                borderRadius: 2,
                p: 2,
                textAlign: "center",
                mt: 1,
              }}
            >
              {!option.imagePreview ? (
                <>
                <img
                  src={option.imagePreview}
                  alt={`Option ${option.label}`}
                  style={{ width: 100, maxHeight: 150, objectFit: "contain", borderRadius: 8 }}
                />
                <Button variant="contained" component="label">
                  Choose Image
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = () => {
                          const updatedOptions = [...editForm.options];
                          updatedOptions[idx] = {
                            ...option,
                            image: file,
                            imagePreview: reader.result,
                          };
                          setEditForm((prev) => ({
                            ...prev,
                            options: updatedOptions,
                          }));
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </Button>
                </>
              ) : (
                <>
                  <img
                    src={option.imagePreview}
                    alt={`Option ${option.label}`}
                    style={{
                      width: "100%",
                      maxHeight: 150,
                      objectFit: "contain",
                      borderRadius: 8,
                    }}
                  />
                  <Box mt={1} display="flex" gap={1} justifyContent="center">
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      onClick={() => {
                        const updatedOptions = [...editForm.options];
                        updatedOptions[idx] = {
                          ...option,
                          imagePreview: null,
                          image: null,
                        };
                        setEditForm((prev) => ({
                          ...prev,
                          options: updatedOptions,
                        }));
                      }}
                    >
                      Remove
                    </Button>
                    <Button size="small" variant="outlined" component="label">
                      Change
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = () => {
                              const updatedOptions = [...editForm.options];
                              updatedOptions[idx] = {
                                ...option,
                                image: file,
                                imagePreview: reader.result,
                              };
                              setEditForm((prev) => ({
                                ...prev,
                                options: updatedOptions,
                              }));
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </Button>
                  </Box>
                </>
              )}
            </Box>

            {/* Save Option Image Button */}
    {option.image && !uploadedOptions[option.optionId] && (
  <Box mt={1} textAlign="center">
    {uploadingOptions[option.optionId] ? (
      <CircularProgress size={24} color="primary" />
    ) : (
      <Button
        size="small"
        variant="contained"
        color="primary"
        onClick={() => handleOptionImageUpload(editForm.questionId, option)}
        disabled={uploadingOptions[option.optionId]}
      >
        Save Option Image
      </Button>
    )}
  </Box>
)}

          </Box>
        </Box>
      ))}
    </Box>

    {/* SUBJECT, DIFFICULTY, GRADE */}
    <TextField
      fullWidth
      select
      name="subject"
      label="Subject"
      value={editForm.subject}
      onChange={handleEditChange}
      margin="dense"
    >
      {subjects.map((s) => (
        <MenuItem key={s} value={s}>
          {s}
        </MenuItem>
      ))}
    </TextField>

    <TextField
      fullWidth
      select
      name="difficulty"
      label="Difficulty"
      value={editForm.difficulty}
      onChange={handleEditChange}
      margin="dense"
    >
      <MenuItem value="Easy">Easy</MenuItem>
      <MenuItem value="Medium">Medium</MenuItem>
      <MenuItem value="Hard">Hard</MenuItem>
    </TextField>

    <TextField
      fullWidth
      select
      name="gradeLevelId"
      label="Grade Level"
      value={editForm.gradeLevelId}
      onChange={handleEditChange}
      margin="dense"
    >
      {gradeLevels.map((g) => (
        <MenuItem key={g} value={g}>
          {g}
        </MenuItem>
      ))}
    </TextField>
    <TextField fullWidth select label="Correct Answer" name="correctOption" value={editForm.correctOption} onChange={handleEditChange} margin="dense" >{console.log(editForm,"editForm")} {editForm.options .filter(opt => opt.label && opt.text) .map((opt, i) => ( <MenuItem key={i} value={opt.label}> {/* {opt.label} : <InlineMath math={opt.text.replace(/ ([A-Za-z])/g, ' \\ $1')} /> */} <span>{opt.label}</span> : <span style={{ fontSize: "16px", fontFamily: "Arial" }}> {renderQuestion(opt.text)} </span> </MenuItem> ))} </TextField>
  </DialogContent>

<DialogActions>
  <Button onClick={() => setEditOpen(false)}>Cancel</Button>

  {isUploading ? (
    <Box display="flex" alignItems="center" gap={1}>
      <CircularProgress size={24} color="primary" />
      <Typography variant="body2" color="textSecondary">
        Uploading image...
      </Typography>
    </Box>
  ) : (
    <Button
      variant="contained"
      onClick={handleEditSave}
      disabled={isUploading}
    >
      Save Changes
    </Button>
  )}
</DialogActions>

</Dialog>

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
        
        /* Beautiful and Compact DatePicker Styling */
        .date-picker-input {
          width: 200px !important;
          padding: 12px 16px !important;
          border: 2px solid #e2e8f0 !important;
          border-radius: 12px !important;
          font-size: 14px !important;
          font-weight: 500 !important;
          background: #ffffff !important;
          color: #1e293b !important;
          transition: all 0.3s ease !important;
          cursor: pointer !important;
          box-shadow: 0 2px 8px rgba(0,0,0,0.04) !important;
        }
        
        .date-picker-input:focus {
          outline: none !important;
          border-color: #6366f1 !important;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1) !important;
          transform: translateY(-1px) !important;
        }
        
        .date-picker-input:hover {
          border-color: #a5b4fc !important;
          box-shadow: 0 4px 12px rgba(0,0,0,0.08) !important;
        }
        
        /* DatePicker Popup Styling */
        .react-datepicker {
          font-family: 'Inter', 'Roboto', sans-serif !important;
          border: none !important;
          border-radius: 16px !important;
          box-shadow: 0 20px 60px rgba(0,0,0,0.15) !important;
          border: 1px solid #f0f0f0 !important;
          overflow: hidden !important;
        }
        
        .react-datepicker__header {
          background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%) !important;
          border: none !important;
          padding: 20px 16px 16px !important;
          position: relative !important;
        }
        
        .react-datepicker__current-month {
          color: white !important;
          font-size: 18px !important;
          font-weight: 700 !important;
          margin-bottom: 10px !important;
          position: relative !important;
          z-index: 1 !important;
          text-shadow: 0 2px 4px rgba(0,0,0,0.1) !important;
        }
        
        .react-datepicker__day-names {
          margin: 12px 0 8px !important;
          position: relative !important;
          z-index: 1 !important;
        }
        
        .react-datepicker__day-name {
          color: rgba(255,255,255,0.9) !important;
          font-weight: 600 !important;
          width: 32px !important;
          height: 32px !important;
          line-height: 32px !important;
          margin: 0 !important;
          border-radius: 50% !important;
          font-size: 12px !important;
          text-transform: uppercase !important;
          letter-spacing: 0.5px !important;
        }
        
        .react-datepicker__day {
          width: 32px !important;
          height: 32px !important;
          line-height: 32px !important;
          margin: 2px !important;
          border-radius: 50% !important;
          border: 2px solid transparent !important;
          transition: all 0.3s ease !important;
          font-weight: 500 !important;
          font-size: 13px !important;
          cursor: pointer !important;
        }
        
        .react-datepicker__day:hover {
          background-color: rgba(255,255,255,0.1) !important;
          transform: scale(1.1) !important;
          box-shadow: 0 3px 10px rgba(0,0,0,0.15) !important;
        }
        
        .react-datepicker__day--selected {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%) !important;
          color: white !important;
          font-weight: 700 !important;
          box-shadow: 0 3px 12px rgba(16, 185, 129, 0.4) !important;
          transform: scale(1.05) !important;
        }
        
        .react-datepicker__day--today {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%) !important;
          color: white !important;
          font-weight: 700 !important;
          box-shadow: 0 3px 12px rgba(245, 158, 11, 0.4) !important;
        }
        
        .react-datepicker__time-container {
          border-left: 1px solid #f0f0f0 !important;
          background: #fafafa !important;
        }
        
        .react-datepicker__time-header {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%) !important;
          color: white !important;
          padding: 16px 12px !important;
          font-weight: 700 !important;
          font-size: 14px !important;
          text-align: center !important;
          text-transform: uppercase !important;
          letter-spacing: 1px !important;
        }
        
        .react-datepicker__time-list {
          max-height: 180px !important;
          overflow-y: auto !important;
        }
        
        .react-datepicker__time-list-item {
          padding: 10px 16px !important;
          transition: all 0.2s ease !important;
          border-bottom: 1px solid #f1f5f9 !important;
          font-weight: 500 !important;
        }
        
        .react-datepicker__time-list-item:hover {
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%) !important;
          color: #1e293b !important;
        }
        
        .react-datepicker__time-list-item--selected {
          background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%) !important;
          color: #1d4ed8 !important;
          font-weight: 700 !important;
          border-left: 4px solid #3b82f6 !important;
        }
    `}
      </style>
    </Box>
  );
};

export default Questions;