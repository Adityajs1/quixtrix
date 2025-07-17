import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  Button,
  Divider
} from "@mui/material";

const AssignedQuestionsPage = () => {
  const { examId } = useParams();
  const [assignedQuestions, setAssignedQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssignedQuestions = async () => {
      try {
        const token = sessionStorage.getItem("accessToken");
        const response = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}/questions`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const data = await response.json();
        console.log("Assigned questions response:", data);

        if (Array.isArray(data.examQuestions)) {
          setAssignedQuestions(data.examQuestions);
        } else {
          console.error("Expected examQuestions to be an array but got:", data);
          setAssignedQuestions([]);
        }
      } catch (error) {
        console.error("Error fetching assigned questions:", error);
        setAssignedQuestions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignedQuestions();
  }, [examId]);

  return (
    <Paper
      sx={{
        p: 4,
        width: "100%",
        maxWidth: 600,
        mx: "auto",
        mt: 4,
        boxShadow: 3,
        borderRadius: 2,
      }}
    >
      <Typography variant="h6" gutterBottom>
        Your Exam ({assignedQuestions.length}/50)
      </Typography>

      {loading ? (
        <Typography>Loading questions...</Typography>
      ) : assignedQuestions.length === 0 ? (
        <Typography>No questions assigned.</Typography>
      ) : (
        assignedQuestions.map((question, index) => (
          <Box
            key={index}
            sx={{
              border: "1px solid #ccc",
              borderRadius: "8px",
              p: 2,
              my: 1,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography>
              {question.questionText || `Question ID: ${question.questionId}`}
            </Typography>
            <Typography sx={{ cursor: "pointer", color: "red" }}>✕</Typography>
          </Box>
        ))
      )}

      <Divider sx={{ my: 2 }} />

      <Button variant="outlined" fullWidth sx={{ mb: 2 }}>
        PREVIEW EXAM
      </Button>
      <Button variant="outlined" fullWidth>
        SAVE DRAFT
      </Button>
    </Paper>
  );
};

export default AssignedQuestionsPage;
