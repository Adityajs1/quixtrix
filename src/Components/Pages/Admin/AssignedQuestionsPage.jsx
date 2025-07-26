import React, { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  Button,
  Divider,
  IconButton,
  Alert,
  CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Swal from "sweetalert2";
import {
  DragDropContext,
  Droppable,
  Draggable,
} from "@hello-pangea/dnd";

const reorder = (list, startIndex, endIndex) => {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);
  return result;
};

const AssignedQuestionsPage = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const examName = location.state?.examName || "Your Exam";
  const newlyAdded = location.state?.selectedQuestions || [];

  const [assignedQuestions, setAssignedQuestions] = useState([]);
  const [showSaveReminder, setShowSaveReminder] = useState(false);
  const [loading, setLoading] = useState(true);

  const token = sessionStorage.getItem("accessToken");
  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  useEffect(() => {
    const fetchAssignedQuestions = async () => {
      try {
        const response = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}/questions`,
          { headers }
        );
        const data = await response.json();
        const apiQuestions = Array.isArray(data.examQuestions)
          ? data.examQuestions
          : [];

        const uniqueNew = newlyAdded.filter(
          (newQ) => !apiQuestions.some((q) => q.questionId === newQ.questionId)
        );

        if (uniqueNew.length > 0) setShowSaveReminder(true);

        const merged = [...apiQuestions, ...uniqueNew];
        setAssignedQuestions(merged);
      } catch (error) {
        Swal.fire("Error", "Failed to load assigned questions.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchAssignedQuestions();
  }, [examId, newlyAdded]);

  const handleRemove = async (questionId) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to remove this question?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, remove it!",
    });

    if (result.isConfirmed) {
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
          Swal.fire("Removed!", "Question deleted.", "success");
        } else {
          Swal.fire("Error", "Failed to delete question.", "error");
        }
      } catch (err) {
        Swal.fire("Error", "Something went wrong.", "error");
      }
    }
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;
    const reordered = reorder(
      assignedQuestions,
      result.source.index,
      result.destination.index
    );
    setAssignedQuestions(reordered);
    setShowSaveReminder(true);
  };

const handleSaveDraft = async () => {
  // Explicitly update order before sending
  const payload = assignedQuestions.map((q, index) => ({
    questionId: q.questionId,
    questionOrder: index + 1, // Send correct order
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
      Swal.fire({
        icon: "success",
        title: "Saved",
        text: "Draft saved successfully with order.",
        timer: 1500,
        showConfirmButton: false,
      });
      
      setShowSaveReminder(false);
    } else {
      const errorText = await res.text();
      Swal.fire("Error", `Failed to save. ${errorText}`, "error");
    }
  } catch (error) {
    Swal.fire("Error", "Something went wrong while saving order", "error");
  }
};


  return (
    <Paper sx={{ p: 4, maxWidth: 800, mx: "auto", mt: 4 }}>
      <Typography variant="h6" gutterBottom>
        {examName} ({assignedQuestions.length} Questions)
      </Typography>

      {showSaveReminder && (
        <Alert severity="info" sx={{ mb: 2 }}>
          You’ve added or reordered questions. Please click{" "}
          <strong>Save Draft</strong> to save your updated list.
        </Alert>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" my={3}>
          <CircularProgress />
        </Box>
      ) : assignedQuestions.length === 0 ? (
        <Typography>No questions assigned.</Typography>
      ) : (
         <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="questionList">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef}>
                {assignedQuestions.map((question, index) => (
                  <Draggable
                    key={question.questionId}
                    draggableId={question.questionId.toString()}
                    index={index}
                  >
                    {(provided) => (
                      <Box
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        sx={{
                          border: "1px solid #ccc",
                          borderRadius: 2,
                          p: 2,
                          my: 1,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          backgroundColor: "#f9f9f9",
                        }}
                      >
                        <Typography>
                          <strong>Q{index + 1}</strong>:{" "}
                          {question.questionText}
                        </Typography>
                        <IconButton
                          onClick={() => handleRemove(question.questionId)}
                          size="small"
                          sx={{ color: "red" }}
                        >
                          <CloseIcon />
                        </IconButton>
                      </Box>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}

      <Divider sx={{ my: 2 }} />

      <Button
        variant="contained"
        color="primary"
        fullWidth
        onClick={handleSaveDraft}
        disabled={assignedQuestions.length === 0}
      >
        Save Draft
      </Button>

      <Button
        variant="outlined"
        fullWidth
        sx={{ mt: 2 }}
        onClick={() => navigate(-1)}
      >
        Back
      </Button>
    </Paper>
  );
};

export default AssignedQuestionsPage;
