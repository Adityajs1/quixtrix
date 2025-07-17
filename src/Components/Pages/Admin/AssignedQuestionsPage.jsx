import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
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
  const location = useLocation();
  const newlyAdded = location.state?.selectedQuestions || [];

  const [assignedQuestions, setAssignedQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = sessionStorage.getItem("accessToken");
  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  // 🟦 Merge and Fetch All Assigned Questions
  useEffect(() => {
    const fetchAssignedQuestions = async () => {
      try {
        const response = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}/questions`,
          { headers }
        );

        const data = await response.json();
        let apiQuestions = Array.isArray(data.examQuestions) ? data.examQuestions : [];

        // Prevent duplicates and merge newly added from AssignQuestions page
        const uniqueNew = newlyAdded.filter(
          (newQ) => !apiQuestions.some((q) => q.questionId === newQ.questionId)
        );

        const merged = [...apiQuestions, ...uniqueNew];
        setAssignedQuestions(merged);
      } catch (error) {
        console.error("Error fetching assigned questions:", error);
        Swal.fire("Error", "Failed to load assigned questions.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchAssignedQuestions();
  }, [examId, newlyAdded]);

  // ❌ Remove a question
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
        Swal.fire("Deleted", "Question removed", "success");
      } else {
        Swal.fire("Error", "Failed to remove", "error");
      }
    } catch (err) {
      Swal.fire("Error", "Something went wrong", "error");
    }
  };

  // 💾 Save draft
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
      Swal.fire("Error", "Something went wrong", "error");
    }
  };

  return (
    <Paper sx={{ p: 4, maxWidth: 600, mx: "auto", mt: 4 }}>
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
              borderRadius: 2,
              p: 2,
              my: 1,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography>{question.questionText}</Typography>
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

      <Button variant="contained" color="primary" fullWidth onClick={handleSaveDraft}>
        Save Draft
      </Button>
    </Paper>
  );
};

export default AssignedQuestionsPage;
