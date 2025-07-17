import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Button,
  Divider,
  CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const AssignedQuestionsPage = () => {
  const { examId } = useParams();
  const [assignedQuestions, setAssignedQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch assigned questions
  useEffect(() => {
    const fetchAssignedQuestions = async () => {
      setLoading(true);
      const token = sessionStorage.getItem("accessToken");

      try {
        const response = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}/questions`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await response.json();
        if (Array.isArray(data)) {
          setAssignedQuestions(data);
        } else {
          console.error("Expected an array but got:", data);
          setAssignedQuestions([]);
        }

      } catch (error) {
        console.error("Failed to fetch assigned questions", error);
      } finally {
        setLoading(false);
      }
    };

    if (examId) fetchAssignedQuestions();
  }, [examId]);

  return (
    <Paper
      elevation={3}
      sx={{
        width: 300,
        p: 2,
        borderRadius: 2,
        position: "relative",
      }}
    >
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        // mb={2}
      >
        <Typography variant="subtitle1">
          Your Exam ({assignedQuestions.length}/50)
        </Typography>
        <IconButton size="small">
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Body */}
      {loading ? (
        <Box display="flex" justifyContent="center" my={3}>
          <CircularProgress size={24} />
        </Box>
      ) : assignedQuestions.length === 0 ? (
        <Typography variant="body2">No questions assigned.</Typography>
      ) : (
        assignedQuestions.map((question, index) => (
          <Box
            key={index}
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            p={1}
            border="1px solid #ccc"
            borderRadius={1}
            mb={1}
          >
            <Typography fontSize="0.9rem">Question</Typography>
            <IconButton size="small">
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        ))
      )}

      <Divider sx={{ my: 2 }} />

      {/* Buttons */}
      <Box display="flex" flexDirection="column" gap={1}>
        <Button variant="outlined" fullWidth>
          Preview Exam
        </Button>
        <Button variant="outlined" fullWidth>
          Save Draft
        </Button>
      </Box>
    </Paper>
  );
};

export default AssignedQuestionsPage;
