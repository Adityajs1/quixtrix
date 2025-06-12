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
  MenuItem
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
    type: 'Single-select',
    difficulty: 'Easy',
    reviewers: ['A', 'B']
  },
  {
    id: 2,
    question: 'In an Agile environment, what is the main role of a Product Owner?',
    type: 'Multi-select',
    difficulty: 'Medium',
    reviewers: ['A', 'C']
  },
  {
    id: 3,
    question: '_______ is responsible for measuring the velocity of the team.',
    type: 'Paragraph',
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
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" mb={2}>Questions</Typography>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Sno</TableCell>
            <TableCell>Question</TableCell>
            <TableCell>Type</TableCell>
            <TableCell>Difficulty</TableCell>
            <TableCell>Reviewers</TableCell>
            <TableCell>Options</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {questions.map((q, idx) => (
            <TableRow key={q.id}>
              <TableCell>{idx + 1}</TableCell>
              <TableCell>{q.question.slice(0, 50)}...</TableCell>
              <TableCell>{q.type}</TableCell>
              <TableCell>{q.difficulty}</TableCell>
              <TableCell>
                {q.reviewers.map((r, i) => (
                  <Avatar key={i} sx={{ width: 24, height: 24, mr: 0.5, display: 'inline-block' }}>{r}</Avatar>
                ))}
                <Tooltip title="Add Reviewer">
                  <Avatar sx={{ width: 24, height: 24, bgcolor: '#eee', display: 'inline-block' }}>+</Avatar>
                </Tooltip>
              </TableCell>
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

      {/* Floating Button */}
      <Fab
        color="primary"
        onClick={handleOpen}
        sx={{ position: 'fixed', bottom: 24, left: 24 }}
      >
        <AddIcon />
      </Fab>

      {/* Create Question Modal */}
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Create Question</DialogTitle>
        <DialogContent>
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
