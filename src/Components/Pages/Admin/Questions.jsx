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
  Fab,
  Avatar,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  MenuItem,
  Paper
} from '@mui/material';
import Radio from '@mui/material/Radio';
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
  },
  {
    id: 3,
    question: '_______ is responsible for measuring the velocity of the team.',
    subject: 'English',
    difficulty: 'Hard',
    reviewers: ['B', 'C']
  },
  {
    id: 4,
    question: 'Write 200 words short essay on American Civil War.',
    subject: 'English',
    difficulty: 'Hard',
    reviewers: ['B', 'C']
  }
];

const Questions = () => {
  const [open, setOpen] = useState(false);
  const [questions, setQuestions] = useState(dummyQuestions);
  const [formData, setFormData] = useState({
    question: '',
    type: '',
    difficulty: ''
  });
const subjects = ["Math", "Science", "English", "History"];

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setFormData({ question: '', type: '', difficulty: '' });
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCreate = () => {
    const newQuestion = {
      id: questions.length + 1,
      ...formData,
      reviewers: []
    };
    setQuestions(prev => [...prev, newQuestion]);
    handleClose();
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

      {/* Modal */}
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>Create Question</DialogTitle>
        <DialogContent dividers>
          <TextField
            fullWidth
            name="question"
            label="Question"
            placeholder="Enter the question here"
            value={formData.question}
            onChange={handleChange}
            margin="dense"
          />

          <Box mt={2}>
            <Typography>Options:</Typography>
            {['A', 'B', 'C', 'D'].map((option, index) => (
              <Box key={option} display="flex" alignItems="center" mt={1}>
                <Radio
                  checked={formData.correctOption === option}
                  onChange={() => setFormData({ ...formData, correctOption: option })}
                />
                <Typography>{option}:</Typography>
                <TextField
                  fullWidth
                  name={`option${option}`}
                  value={formData[`option${option}`]}
                  onChange={handleChange}
                  margin="dense"
                  sx={{ ml: 1 }}
                />
              </Box>
            ))}
          </Box>

          <TextField
            fullWidth
            select
            name="subject"
            label="Subject"
            value={formData.subject}
            onChange={handleChange}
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
            onChange={handleChange}
            margin="dense"
          >
            <MenuItem value="Easy">Easy</MenuItem>
            <MenuItem value="Medium">Medium</MenuItem>
            <MenuItem value="Hard">Hard</MenuItem>
          </TextField>

          <Box mt={2}>
            <Typography>Upload Image:</Typography>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })}
            />
          </Box>

          <TextField
            fullWidth
            multiline
            rows={3}
            name="explanation"
            label="Explanation"
            value={formData.explanation}
            onChange={handleChange}
            margin="dense"
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="inherit">Cancel</Button>
          <Button onClick={handleCreate} variant="contained">Save Question</Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
};

export default Questions;