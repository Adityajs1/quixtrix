import React, { useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Paper,
  Tooltip,
  Radio,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Select
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon
} from '@mui/icons-material';

const dummyQuestions = [
  {
    id: 1,
    question: 'In an Agile environment, what is the main responsibility of a Scrum Master?',
    subject: 'English',
    difficulty: 'Easy',
    grade: 'Grade 1',
    description: '',
    correctOption: 'A',
    options: {
      A: 'Option A',
      B: 'Option B',
      C: 'Option C',
      D: 'Option D'
    },
    image: null
  }
];

const subjects = ["Math", "Science", "English", "History"];
const grades = ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5"];
const optionsLabels = ['A', 'B', 'C', 'D', 'E'];

const initialForm = {
  description: '',
  question: '',
  subject: '',
  difficulty: '',
  grade: '',
  correctOption: '',
  options: { A: '', B: '', C: '', D: '' },
  image: null
};

const Questions = () => {
  const [open, setOpen] = useState(false);
  const [questions, setQuestions] = useState(dummyQuestions);
  const [formList, setFormList] = useState([initialForm]);
  const [optionCount, setOptionCount] = useState(4);

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setFormList([initialForm]);
    setOptionCount(4);
  };

  const handleChange = (index, e) => {
    const { name, value } = e.target;
    const updated = [...formList];
    if (name in updated[index]) {
      updated[index][name] = value;
    } else {
      updated[index].options[name] = value;
    }
    setFormList(updated);
  };

  const handleCorrectOptionChange = (index, value) => {
    const updated = [...formList];
    updated[index].correctOption = value;
    setFormList(updated);
  };

  const handleImageChange = (index, file) => {
    const updated = [...formList];
    updated[index].image = file;
    setFormList(updated);
  };

  const handleAddForm = () => {
    if (formList.length < 5) setFormList([...formList, initialForm]);
  };

  const handleRemoveForm = (index) => {
    const updated = [...formList];
    updated.splice(index, 1);
    setFormList(updated);
  };

  const handleAddOption = () => {
    if (optionCount < 5) setOptionCount(optionCount + 1);
  };

  const handleCreate = () => {
    const newQuestions = formList.map((form, i) => ({
      id: questions.length + i + 1,
      ...form
    }));
    setQuestions(prev => [...prev, ...newQuestions]);
    handleClose();
  };

  return (
    <Box sx={{ p: 4, backgroundColor: '#f5f6fa', minHeight: '100vh' }}>
      <Paper elevation={3} sx={{ p: 3, borderRadius: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5" fontWeight="bold">Questions</Typography>
          <Button variant="contained" color="primary" onClick={handleOpen}>Create Question</Button>
        </Box>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Sno</TableCell>
              <TableCell>Question</TableCell>
              <TableCell>Subject</TableCell>
              <TableCell>Difficulty</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {questions.map((q, idx) => (
              <TableRow key={q.id} hover>
                <TableCell>{idx + 1}</TableCell>
                <TableCell>{q.question}</TableCell>
                <TableCell>{q.subject}</TableCell>
                <TableCell>{q.difficulty}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>Create Questions</DialogTitle>
        <DialogContent dividers>
          {formList.map((formData, index) => (
            <Paper key={index} sx={{ p: 2, mb: 3, position: 'relative' }}>
              <IconButton size="small" onClick={() => handleRemoveForm(index)} sx={{ position: 'absolute', top: 8, right: 8 }}>
                <DeleteIcon />
              </IconButton>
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
                name="question"
                label="Question"
                value={formData.question}
                onChange={(e) => handleChange(index, e)}
                margin="dense"
              />
              {optionsLabels.slice(0, optionCount).map((label) => (
                <Box key={label} display="flex" alignItems="center" mt={1}>
                  <Radio
                    checked={formData.correctOption === label}
                    onChange={() => handleCorrectOptionChange(index, label)}
                  />
                  <Typography>{label}:</Typography>
                  <TextField
                    name={label}
                    value={formData.options[label]}
                    onChange={(e) => handleChange(index, e)}
                    margin="dense"
                    fullWidth
                    sx={{ ml: 1 }}
                  />
                </Box>
              ))}
              {optionCount < 5 && (
                <Button size="small" onClick={handleAddOption} sx={{ mt: 1 }}>+ Add Option</Button>
              )}
              <TextField
                fullWidth
                select
                name="subject"
                label="Subject"
                value={formData.subject}
                onChange={(e) => handleChange(index, e)}
                margin="dense"
                sx={{ mt: 2 }}
              >
                {subjects.map((subj) => (
                  <MenuItem key={subj} value={subj}>{subj}</MenuItem>
                ))}
              </TextField>
              <TextField
                fullWidth
                select
                name="difficulty"
                label="Difficulty"
                value={formData.difficulty}
                onChange={(e) => handleChange(index, e)}
                margin="dense"
              >
                <MenuItem value="Easy">Easy</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="Hard">Hard</MenuItem>
              </TextField>
              <TextField
                fullWidth
                select
                name="grade"
                label="Grade Level"
                value={formData.grade}
                onChange={(e) => handleChange(index, e)}
                margin="dense"
              >
                {grades.map((grade) => (
                  <MenuItem key={grade} value={grade}>{grade}</MenuItem>
                ))}
              </TextField>
              <Box mt={2}>
                <Typography>Upload Image:</Typography>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageChange(index, e.target.files[0])}
                />
              </Box>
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
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="inherit">Cancel</Button>
          <Button onClick={handleCreate} variant="contained">Save All</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Questions;
