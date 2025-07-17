import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  Button,
  Divider,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Swal from "sweetalert2";

const AssignedQuestionsPage = () => {
  const { examId } = useParams();
  const [assignedQuestions, setAssignedQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = sessionStorage.getItem("accessToken");
  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  // FETCH QUESTIONS
  useEffect(() => {
    const fetchAssignedQuestions = async () => {
      try {
        const response = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}/questions`,
          { headers }
        );

        const data = await response.json();
        console.log("Assigned questions:", data);

        if (Array.isArray(data.examQuestions)) {
          setAssignedQuestions(data.examQuestions);
        } else {
          console.error("Unexpected response format:", data);
        }
      } catch (error) {
        console.error("Error fetching questions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignedQuestions();
  }, [examId]);

  // DELETE QUESTION
  const handleRemove = async (questionId) => {
    try {
      const url = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}/questions?ids=${questionId}`;
      const res = await fetch(url, {
        method: "DELETE",
        headers,
      });

      if (res.ok) {
        setAssignedQuestions((prev) =>
          prev.filter((q) => q.questionId !== questionId)
        );
        Swal.fire("Deleted", "Question removed from exam", "success");
      } else {
        Swal.fire("Error", "Failed to remove question", "error");
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Something went wrong", "error");
    }
  };

  // SAVE DRAFT
  const handleSaveDraft = async () => {
    const payload = assignedQuestions.map((q, index) => ({
      questionId: q.questionId,
      questionOrder: index + 1,
    }));

    try {
      const res = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}/questions`,
        {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        }
      );

      if (res.ok) {
        Swal.fire("Saved", "Draft saved successfully", "success");
      } else {
        Swal.fire("Error", "Failed to save draft", "error");
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Something went wrong", "error");
    }
  };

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
        <Typography>Loading...</Typography>
      ) : assignedQuestions.length === 0 ? (
        <Typography>No questions assigned.</Typography>
      ) : (
        assignedQuestions.map((question, index) => (
          <Box
            key={question.questionId}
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
            <IconButton
              onClick={() => handleRemove(question.questionId)}
              size="small"
              sx={{ color: "red" }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        ))
      )}

      <Divider sx={{ my: 2 }} />

      <Button variant="outlined" fullWidth sx={{ mb: 2 }}>
        PREVIEW EXAM
      </Button>
      <Button variant="contained" color="primary" fullWidth onClick={handleSaveDraft}>
        SAVE DRAFT
      </Button>
    </Paper>
  );
};

export default AssignedQuestionsPage;
