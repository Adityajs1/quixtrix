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
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel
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
    reviewers: ['A', 'B']
  },
  {
    id: 2,
    question: 'In an Agile environment, what is the main role of a Product Owner?',
    subject: 'English',
    difficulty: 'Medium',
    reviewers: ['A', 'C']
  }
];

const subjects = [
  "Mathematics",
  "Reading",
  "Writing",
  "Science",
  "Social Studies",
  "Algebra I",
  "English I",
  "English II",
  "Biology",
  "U.S. History"
];
// ✅ Use a function to return a fresh object each time
const getFreshForm = () => ({
  question: '',
  subject: '',
  difficulty: '',
  correctOption: '',
  options: [
    { label: 'A', text: '' },
    { label: 'B', text: '' },
    { label: 'C', text: '' },
    { label: 'D', text: '' },
  ],
  explanation: '',
  image: null,
  gradeLevel: '',
  description: ''
});

const Questions = () => {
  const [open, setOpen] = useState(false);
  const [questions, setQuestions] = useState(dummyQuestions);
  const [formList, setFormList] = useState([getFreshForm()]);

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setFormList([getFreshForm()]);
  };

  const handleChange = (index, e) => {
    const { name, value } = e.target;
    const updated = [...formList];
    updated[index][name] = value;
    setFormList(updated);
  };

  const handleOptionChange = (index, label) => {
    const updated = [...formList];
    updated[index].correctOption = label;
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
    }
  };

  const handleRemoveForm = (index) => {
    const updated = [...formList];
    updated.splice(index, 1);
    setFormList(updated);
  };

  const handleCreate = async () => {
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
        answers: answers
      };

      if (form.description) {
        questionObj.description = form.description;
      }

      return questionObj;
    });

    try {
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
      console.log(" Uploaded:", result);
      setQuestions(prev => [...prev, ...formList]);
      handleClose();
    } catch (error) {
      console.error(" Submission error:", error);
    }
  };


  return (
    <Box sx={{ p: 4, backgroundColor: '#f5f6fa', minHeight: '100vh' }}>
      <Paper elevation={3} sx={{ p: 3, borderRadius: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5" fontWeight="bold">Questions</Typography>
          <Button variant="contained" color="primary" onClick={handleOpen}>
            Create Question
          </Button>
        </Box>

        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Sno</strong></TableCell>
              <TableCell><strong>Question</strong></TableCell>
              <TableCell><strong>Subject</strong></TableCell>
              <TableCell><strong>Difficulty</strong></TableCell>
              <TableCell><strong>Options</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {questions.map((q, idx) => (
              <TableRow key={q.id} hover>
                <TableCell>{idx + 1}</TableCell>
                <TableCell>{q.question.length > 40 ? q.question.slice(0, 40) + '...' : q.question}</TableCell>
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
            ))}
          </TableBody>
        </Table>
      </Paper>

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
                placeholder="Optional description about the question"
                value={formData.description}
                onChange={(e) => handleChange(index, e)}
                margin="dense"
              />

              <TextField
                fullWidth
                name="question"
                label="Question"
                placeholder="Enter the question here"
                value={formData.question}
                onChange={(e) => handleChange(index, e)}
                margin="dense"
              />

              <Box mt={2}>
                <Typography>Options:</Typography>
                {formData.options.map((option, optIdx) => (
                  <Box key={optIdx} display="flex" alignItems="center" mt={1} gap={1}>
                    <Radio
                      checked={formData.correctOption === option.label}
                      onChange={() => handleOptionChange(index, option.label)}
                    />
                    <TextField
                      label="Label"
                      value={option.label}
                      onChange={(e) => {
                        const newLabel = e.target.value.toUpperCase().slice(0, 1); // only 1 letter
                        const updatedForm = [...formList];

                        // Prevent duplicate labels
                        const isDuplicate = updatedForm[index].options.some(
                          (opt, i) => opt.label === newLabel && i !== optIdx
                        );
                        if (newLabel && !isDuplicate) {
                          updatedForm[index].options[optIdx].label = newLabel;
                          if (formData.correctOption === option.label) {
                            updatedForm[index].correctOption = newLabel;
                          }
                          setFormList(updatedForm);
                        }
                      }}
                      sx={{ width: "60px" }}
                      inputProps={{ maxLength: 1 }}
                    />
                    <TextField
                      fullWidth
                      label={`Option ${option.label}`}
                      value={option.text}
                      onChange={(e) => {
                        const updatedForm = [...formList];
                        updatedForm[index].options[optIdx].text = e.target.value;
                        setFormList(updatedForm);
                      }}
                    />
                  </Box>
                ))}

                {formData.options.length < 5 && (
                  <Button
                    size="small"
                    sx={{ mt: 1 }}
                    variant="outlined"
                    onClick={() => {
                      const updatedForm = [...formList];
                      updatedForm[index].options.push({ label: '', text: '' });
                      setFormList(updatedForm);
                    }}
                  >
                    Add Option
                  </Button>
                )}
              </Box>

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

              {/* <TextField
                fullWidth
                name="gradeLevel"
                label="Grade Level"
                placeholder="Enter grade level (e.g., 5th, 6th)"
                value={formData.gradeLevel}
                onChange={(e) => handleChange(index, e)}
                margin="dense"
              /> */}



              <FormControl component="fieldset" margin="dense" fullWidth>
                <FormLabel component="legend" sx={{ mb: 1 }}>
                  Grade Level
                </FormLabel>
                <TextField
                  select
                  name="gradeLevel"
                  value={formData.gradeLevel}
                  onChange={(e) => handleChange(index, e)}
                  variant="outlined"
                  size="small"
                >
                  {[...Array(11)].map((_, i) => {
                    const grade = (i + 2).toString(); // "2" to "12"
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
                sx={{ mt: 2 }}
              >
                {formData.options
                  .filter(opt => opt.label && opt.text)
                  .map((opt, i) => (
                    <MenuItem key={i} value={opt.label}>
                      {opt.label} - {opt.text}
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
          <Button onClick={handleCreate} variant="contained">Save All</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Questions;
