import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  MenuItem,
  Select,
  Typography,
  CircularProgress,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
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
      const token = sessionStorage.getItem('accessToken'); // 🔐 sessionStorage used

      if (!token) {
        console.error('No token found in sessionStorage');
        return;
      }

      const response = await axios.get(
        'https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams',
        {
          params: {
            state: selectedState,
            subject: selectedSubject,
            gradeLevelId: selectedGrade,
            pageNumber: 1,
            pageSize: 50,
          },
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setExams(response.data?.data || []);
    } catch (error) {
      console.error('Error fetching exams:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams(); // Initial load (optional)
  }, []);

  useEffect(() => {
    if (selectedState || selectedSubject || selectedGrade) {
      fetchExams(); // Trigger fetch when any filter changes
    }
  }, [selectedState, selectedSubject, selectedGrade]);

  return (
    <Box p={4}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" fontWeight="bold">Exam List</Typography>
        <Button variant="contained" color="primary">Create Exam</Button>
      </Box>

      <Box display="flex" gap={2} mb={4}>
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
      </Box>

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
            Please select filters to view exams
          </Typography>
        </Box>
      ) : (
        <Box>
          {/* You can map and render the exams list here */}
          <Typography variant="body1">{exams.length} exams found.</Typography>
        </Box>
      )}
    </Box>
  );
};

export default ExamDashboard;
