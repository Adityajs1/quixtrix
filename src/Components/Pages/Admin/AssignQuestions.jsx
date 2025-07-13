import {
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  Modal,
  IconButton,
} from "@mui/material";
import { useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Typography, Box } from '@mui/material';

const AssignQuestions = () => {
  const location = useLocation();
  const [questions, setQuestions] = useState([]);
  const queryParams = new URLSearchParams(location.search);

  const gradeLevel = queryParams.get("gradeLevel");
  const subject = queryParams.get("subject");
  const examName = queryParams.get("examName");
  const examId = queryParams.get("examId");

  useEffect(() => {
    const fetchQuestions = async () => {
      const token = sessionStorage.getItem("accessToken");

      const query = new URLSearchParams({
        gradeLevel,
        subject,
        pageNumber: 1,
        pageSize: 8,
      }).toString();

      const response = await fetch(`https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions?${query}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();
      setQuestions(result?.questionResponse || []);
    };

    fetchQuestions();
  }, [gradeLevel, subject]);

  return (
     <Paper elevation={3} sx={{ p: 4 }}>
    <Box p={3}>
      <Typography variant="h6">
        Assign Questions for {examName}
      </Typography>

      {questions.length === 0 ? (
        <Typography>No questions found.</Typography>
      ) : (
        questions.map((question, index) => (
          <Box key={index} display="flex" alignItems="center" mb={1}>
            <img
              src="https://i.pinimg.com/564x/a6/25/88/a62588dc61ca87e10f1f0cd052123314.jpg"
              alt={`Question ${index + 1}`}
              style={{ width: 40, height: 40, borderRadius: '50%', marginRight: 10 }}
            />
            <Box flexGrow={1}>
              <Typography variant="body1">{question.questionText}</Typography>
              <Typography variant="body2" color="text.secondary">
                {question.description || "No description"}
              </Typography>
            </Box>
          </Box>
        ))
      )}
    </Box>
    </Paper>
  );
};

export default AssignQuestions;
