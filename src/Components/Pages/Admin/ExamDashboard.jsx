import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  CircularProgress,
  Button,
  Paper
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';

const ExamDashboard = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchExams = async () => {
    setLoading(true);
    try {
      const token = sessionStorage.getItem('accessToken');
      const response = await axios.get(
        'https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams',
        {
          params: {
            state: 'Texas',
            subject: 'Mathematics',
            gradeLevelId: '3',
            pageNumber: 1,
            pageSize: 10
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setExams(response.data?.data || []);
    } catch (error) {
      console.error('Failed to fetch exams:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleEdit = (examId) => {
    console.log('Edit Exam:', examId);
    // TODO: Implement edit modal or navigate to edit page
  };

  const handleDelete = (examId) => {
    console.log('Delete Exam:', examId);
    // TODO: Implement delete logic
  };

  return (
    <Box p={4}>
      <Typography variant="h5" mb={3} fontWeight="bold">
        Exam Dashboard
      </Typography>

      {loading ? (
        <CircularProgress />
      ) : exams.length === 0 ? (
        <Paper elevation={1} style={{ padding: '20px', textAlign: 'center' }}>
          <Typography variant="h6" color="textSecondary">
            No exams found
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Please select filters to view exams
          </Typography>
        </Paper>
      ) : (
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Sno</TableCell>
              <TableCell>Exam Name</TableCell>
              <TableCell>Subject</TableCell>
              <TableCell>Grade Level</TableCell>
              <TableCell>State</TableCell>
              <TableCell>Year</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell>Created By</TableCell>
              <TableCell>Options</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {exams.map((exam, index) => (
              <TableRow key={exam.examId}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{exam.examName}</TableCell>
                <TableCell>{exam.subject}</TableCell>
                <TableCell>{exam.gradeLevelId}</TableCell>
                <TableCell>{exam.state}</TableCell>
                <TableCell>{exam.year}</TableCell>
                <TableCell>
                  {new Date(exam.createdAt).toLocaleString()}
                </TableCell>
                <TableCell>{exam.createdBy}</TableCell>
                <TableCell>
                  <Tooltip title="Edit">
                    <IconButton onClick={() => handleEdit(exam.examId)}>
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton color="error" onClick={() => handleDelete(exam.examId)}>
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Box mt={4}>
        <Button variant="contained" color="primary">
          Create New Exam
        </Button>
      </Box>
    </Box>
  );
};

export default ExamDashboard;
