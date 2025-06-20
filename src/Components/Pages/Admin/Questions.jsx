import React, { useState } from 'react';
import {
  Box, Typography, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, Button, TextField,
  MenuItem, Paper, Tooltip, Radio, Table, TableBody,
  TableCell, TableHead, TableRow
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon
} from '@mui/icons-material';
import axios from 'axios';

const subjects = ["Math", "Science", "English", "History"];
const difficulties = ["Easy", "Medium", "Hard"];

const initialForm = {
  question: '',
  subject: '',
  difficulty: '',
  correctOption: '',
  options: [
    { label: 'A', text: '' },
    { label: 'B', text: '' },
    { label: 'C', text: '' },
    { label: 'D', text: '' }
  ],
  image: null,
  gradeLevel: '',
  description: ''
};

const Questions = () => {
  const [open, setOpen] = useState(false);
  const [formList, setFormList] = useState([JSON.parse(JSON.stringify(initialForm))]);
  const [questions, setQuestions] = useState([]);

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setFormList([JSON.parse(JSON.stringify(initialForm))]);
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
      setFormList([...formList, JSON.parse(JSON.stringify(initialForm))]);
    }
  };

  const handleRemoveForm = (index) => {
    const updated = [...formList];
    updated.splice(index, 1);
    setFormList(updated);
  };
  const handleCreate = async () => {
    try {
      const metadata = formList.map(form => {
        const answers = form.options
          .filter(opt => opt.label && opt.text)
          .map(opt => ({
            answerLetterNumber: opt.label,
            answerText: opt.text,
            isCorrect: form.correctOption === opt.label
          }));

        return {
          questionText: form.question,
          difficulty: form.difficulty,
          questionType: "multiple_choice",
          dataType: "QuestionRequestMetadata",
          description: form.description || undefined,
          answers
        };
      });

      const formData = new FormData();

      // Append files (image can be null or optional)
      formList.forEach((form) => {
        if (form.image instanceof File) {
          formData.append("files", form.image);
        }
      });

      // Append metadata (stringified array of objects)
      formData.append("metadata", JSON.stringify(metadata));

      // Debug print
      for (let pair of formData.entries()) {
        console.log(pair[0], pair[1]);
      }

      const accessToken = sessionStorage.getItem("accessToken");

      const response = await axios.post(
        "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions",
        formData,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
            // ⚠️ Do NOT manually set 'Content-Type'
          }
        }
      );

      console.log("Response:", response.data);
      alert("Questions submitted successfully!");
      setQuestions(prev => [...prev, ...metadata]);
      handleClose();
    } catch (err) {
      console.error("Failed to create questions:", err);
      alert("Failed to create questions. Check console.");
    }
  };


  return (
    <Box sx={{ p: 4 }}>
      <Paper elevation={3} sx={{ p: 3, borderRadius: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5" fontWeight="bold">Questions</Typography>
          <Button variant="contained" onClick={handleOpen}>
            Create Question
          </Button>
        </Box>

        <Table>
          <TableHead>
            <TableRow>
              <TableCell>S.No</TableCell>
              <TableCell>Question</TableCell>
              <TableCell>Subject</TableCell>
              <TableCell>Difficulty</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {questions.map((q, idx) => (
              <TableRow key={idx}>
                <TableCell>{idx + 1}</TableCell>
                <TableCell>{q.questionText.slice(0, 50)}...</TableCell>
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
          {formList.map((form, index) => (
            <Paper key={index} variant="outlined" sx={{ p: 2, mb: 3, position: 'relative' }}>
              {formList.length > 1 && (
                <IconButton size="small" onClick={() => handleRemoveForm(index)} sx={{ position: 'absolute', top: 8, right: 8 }}>
                  <DeleteIcon />
                </IconButton>
              )}
              <Typography variant="subtitle1" gutterBottom>Question {index + 1}</Typography>

              <TextField fullWidth name="description" label="Description (Optional)"
                value={form.description} onChange={(e) => handleChange(index, e)} margin="dense" />

              <TextField fullWidth name="question" label="Question"
                value={form.question} onChange={(e) => handleChange(index, e)} margin="dense" />

              {form.options.map((option, i) => (
                <Box key={i} display="flex" alignItems="center" gap={1} mt={1}>
                  <Radio
                    checked={form.correctOption === option.label}
                    onChange={() => handleOptionChange(index, option.label)}
                  />
                  <TextField label="Label" value={option.label} onChange={(e) => {
                    const updated = [...formList];
                    const newLabel = e.target.value.toUpperCase().slice(0, 1);
                    if (!updated[index].options.some((opt, j) => opt.label === newLabel && j !== i)) {
                      updated[index].options[i].label = newLabel;
                      if (form.correctOption === option.label) {
                        updated[index].correctOption = newLabel;
                      }
                      setFormList(updated);
                    }
                  }} sx={{ width: "60px" }} />
                  <TextField fullWidth label={`Option ${option.label}`} value={option.text}
                    onChange={(e) => {
                      const updated = [...formList];
                      updated[index].options[i].text = e.target.value;
                      setFormList(updated);
                    }} />
                </Box>
              ))}

              {form.options.length < 5 && (
                <Button size="small" onClick={() => {
                  const updated = [...formList];
                  updated[index].options.push({ label: '', text: '' });
                  setFormList(updated);
                }} sx={{ mt: 1 }}>Add Option</Button>
              )}

              <TextField select fullWidth name="subject" label="Subject"
                value={form.subject} onChange={(e) => handleChange(index, e)} sx={{ mt: 2 }} margin="dense">
                {subjects.map(sub => <MenuItem key={sub} value={sub}>{sub}</MenuItem>)}
              </TextField>

              <TextField select fullWidth name="difficulty" label="Difficulty"
                value={form.difficulty} onChange={(e) => handleChange(index, e)} margin="dense">
                {difficulties.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
              </TextField>

              <TextField fullWidth name="gradeLevel" label="Grade Level"
                value={form.gradeLevel} onChange={(e) => handleChange(index, e)} margin="dense" />

              <Box mt={2}>
                <Typography>Upload Image:</Typography>
                <input type="file" accept="image/*" onChange={(e) => handleImageChange(index, e.target.files[0])} />
              </Box>
            </Paper>
          ))}

          {formList.length < 5 && (
            <Button fullWidth variant="outlined" onClick={handleAddForm} startIcon={<AddIcon />}>Add More Question</Button>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleCreate} variant="contained">Submit</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Questions;
