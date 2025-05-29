import React, { useState } from 'react';
import {
  Box,
  Button,
  MenuItem,
  Select,
  Typography,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Paper,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';

const ExamDashboard = () => {
  const [selectedState, setSelectedState] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('');
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchExams = async () => {
    setLoading(true);
    try {
      const token = sessionStorage.getItem('accessToken');
      if (!token) {
        console.error('No token found in sessionStorage');
        return;
      }

      const params = {
        pageNumber: 1,
        pageSize: 50,
      };

      if (selectedState) params.state = selectedState;
      if (selectedSubject) params.subject = selectedSubject;
      if (selectedGrade) params.gradeLevelId = selectedGrade;

      const response = await axios.get(
        'https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams',
        {
          params,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setExams(response.data || []);
    } catch (error) {
      console.error('Error fetching exams:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box p={4}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" fontWeight="bold">Exam List</Typography>
        <Button variant="contained" color="primary">Create Exam</Button>
      </Box>

      {/* Filters */}
      <Box display="flex" gap={2} mb={2}>
        <Select
          value={selectedState}
          onChange={(e) => setSelectedState(e.target.value)}
          displayEmpty
          fullWidth
        >
          <MenuItem value="">State</MenuItem>
          <MenuItem value="Texas">Texas</MenuItem>
          <MenuItem value="California">California</MenuItem>
          <MenuItem value="haryana">Haryana</MenuItem>
        </Select>

        <Select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          displayEmpty
          fullWidth
        >
          <MenuItem value="">Subject</MenuItem>
          <MenuItem value="Mathematics">Math</MenuItem>
          <MenuItem value="Science">Science</MenuItem>
          <MenuItem value="English">English</MenuItem>
        </Select>

        <Select
          value={selectedGrade}
          onChange={(e) => setSelectedGrade(e.target.value)}
          displayEmpty
          fullWidth
        >
          <MenuItem value="">Grade</MenuItem>
          <MenuItem value={1}>Grade 1</MenuItem>
          <MenuItem value={2}>Grade 2</MenuItem>
          <MenuItem value={3}>Grade 3</MenuItem>
        </Select>

        <Button
          variant="contained"
          color="primary"
          onClick={fetchExams}
          sx={{ minWidth: 120 }}
        >
          Apply
        </Button>
      </Box>

      {/* Loader */}
      {loading ? (
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress />
        </Box>
      ) : exams.length === 0 ? (
        <Box textAlign="center" mt={8}>
          <SearchIcon style={{ fontSize: 80, color: '#ccc' }} />
          <Typography variant="h6" mt={2} fontWeight="bold">
            No exams found
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Please apply filters to view exams
          </Typography>
        </Box>
      ) : (
        // Table view for exam list
        <TableContainer component={Paper} sx={{ mt: 2, borderRadius: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>S.No</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Exam Name</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>State</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Subject</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Grade</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Year</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Created</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }} align="center">Options</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {exams.map((exam, index) => (
                <TableRow key={exam.examId}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{exam.examName}</TableCell>
                  <TableCell>{exam.state}</TableCell>
                  <TableCell>{exam.subject}</TableCell>
                  <TableCell>{exam.gradeLevelId}</TableCell>
                  <TableCell>{exam.year}</TableCell>
                  <TableCell>
                    {new Date(exam.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell align="center">
                    <IconButton size="small" color="primary">
                      <EditIcon />
                    </IconButton>
                    <IconButton size="small" color="error">
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default ExamDashboard;
