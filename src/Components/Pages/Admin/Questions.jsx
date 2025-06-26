import React, { useState, useEffect } from 'react';
import { Box, Typography, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem,
  Paper, Tooltip, Radio, Table, TableBody, TableCell, TableHead, TableRow, FormControl, FormLabel, RadioGroup, FormControlLabel,
  CircularProgress } from '@mui/material';
import {  Add as AddIcon, Delete as DeleteIcon,   Edit as EditIcon } from '@mui/icons-material';
import Swal from 'sweetalert2';
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const subjects = ["Mathematics","Reading","Writing","Science", "Social Studies", "Algebra I", "English I", "English II","Biology", "U.S. History" ];
const getFreshForm = () => ({
  question: '', subject: '', difficulty: '', correctOption: '',
  options: [
    { label: 'A', text: '' },
    { label: 'B', text: '' },
    { label: 'C', text: '' },
    { label: 'D', text: '' },
  ],
  explanation: '', image: null, gradeLevel: '', description: '' });
const Questions = () => {
  const [open, setOpen] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [formList, setFormList] = useState([getFreshForm()]);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ gradeLevel: "3",
  subject: "Mathematics"});
  const [gradeLevels, setGradeLevels] = useState(["2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12" ]);
  const handleOpen = () => setOpen(true);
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
    if (!form.gradeLevel) newErrors.gradeLevel = "Grade level is required";
    if (!form.correctOption) newErrors.correctOption = "Correct answer is required";
    const validOptions = form.options.filter(opt => opt.label && opt.text);
    if (validOptions.length < 2) newErrors.options = "At least two options are required";
    return newErrors;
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
        gradeLevel: form.gradeLevel
      };
      if (form.description) questionObj.description = form.description;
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
      setQuestions(prev => [...prev, ...formList]);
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
      setQuestions(data.questions || []);
    } catch (error) {
      Swal.fire("Error", "Could not fetch questions", "error");
    } finally {
      setLoading(false);
    }
  };
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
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

  return  (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">Questions</Typography>
        <Button variant="contained" color="primary" onClick={handleOpen}>CREATE QUESTION</Button>
      </Box>

      <Box display="flex" gap={2} mb={3}>
        <TextField
          select
          label="Select Subject"
          name="subject"
          value={filters.subject}
          onChange={handleFilterChange}
          fullWidth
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
          fullWidth
        >
          <MenuItem value="">All Grades</MenuItem>
          {gradeLevels.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
        </TextField>

        <Button variant="contained" onClick={handleSearch}>APPLY</Button>
      </Box>

      <Paper elevation={3}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>S.No</strong></TableCell>
              <TableCell><strong>Question</strong></TableCell>
              <TableCell><strong>Subject</strong></TableCell>
              <TableCell><strong>Difficulty</strong></TableCell>
              <TableCell><strong>Options</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {questions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No questions found
                </TableCell>
              </TableRow>
            ) : (
              questions.map((q, idx) => (
                <TableRow key={q.id || idx} hover>
                  <TableCell>{idx + 1}</TableCell>
                  <TableCell>{q.questionText}</TableCell>
                  <TableCell>{q.subject}</TableCell>
                  <TableCell>{q.difficulty}</TableCell>
                  <TableCell>
                    <Tooltip title="Edit">
                      <IconButton><EditIcon fontSize="small" /></IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton><DeleteIcon fontSize="small" /></IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>

      {/* Dialog to create questions */}
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>Create Questions</DialogTitle>
        <DialogContent dividers>
          {/* Add your full form UI here from previous version */}
          <Typography variant="body1" color="textSecondary">Form UI goes here...</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          {loading && <CircularProgress size={24} sx={{ mr: 2 }} />}
          <Button variant="contained" onClick={() => { }} disabled={loading}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default QuestionsPage;
