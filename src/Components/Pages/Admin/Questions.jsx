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
        <Button
                variant="contained"
                color="primary"
                onClick={handleOpen}
                sx={{ position: 'relative', bottom: -37, left: -35 }}
              >
                Create Question
              </Button>
      <Paper elevation={3} sx={{ p: 3, borderRadius: 3 }}>
        <Typography variant="h5" fontWeight="bold" mb={2}>Questions</Typography>

        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Sno</strong></TableCell>
              <TableCell><strong>Question</strong></TableCell>
              <TableCell><strong>Subject</strong></TableCell>
              <TableCell><strong>Difficulty</strong></TableCell>
              {/* <TableCell><strong>Reviewers</strong></TableCell> */}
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
                {/* <TableCell>
                  {q.reviewers.map((r, i) => (
                    <Avatar key={i} sx={{ width: 24, height: 24, mr: 0.5, display: 'inline-block', fontSize: 12 }}>{r}</Avatar>
                  ))}
                  <Tooltip title="Add Reviewer">
                    <Avatar sx={{ width: 24, height: 24, bgcolor: '#eee', display: 'inline-block', fontSize: 16 }}>+</Avatar>
                  </Tooltip>
                </TableCell> */}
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

      {/* Floating Button */}
      {/* <Fab
        color="primary"
        onClick={handleOpen}
        sx={{ position: 'relative', bottom: -37, left: -35 }}
      >
        <AddIcon />
      </Fab> */}
       <Button
                variant="contained"
                color="primary"
                onClick={handleOpen}
                sx={{ position: 'relative', bottom: -37, left: -35 }}
              >
                Create Question
              </Button>

      {/* Create Question Modal */}
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>Create Question</DialogTitle>
        <DialogContent dividers>
          <TextField
            fullWidth
            name="question"
            label="Question"
            value={formData.question}
            onChange={handleChange}
            margin="dense"
          />
          <TextField
            fullWidth
            select
            name="type"
            label="Type"
            value={formData.type}
            onChange={handleChange}
            margin="dense"
          >
            <MenuItem value="Single-select">Single-select</MenuItem>
            <MenuItem value="Multi-select">Multi-select</MenuItem>
            <MenuItem value="Paragraph">Paragraph</MenuItem>
            <MenuItem value="Fill in the blanks">Fill in the blanks</MenuItem>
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
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="inherit">Cancel</Button>
          <Button onClick={handleCreate} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Questions;
