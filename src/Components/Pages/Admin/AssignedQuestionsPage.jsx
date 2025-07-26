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
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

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

  // Agar backend se questionOrder na aaye toh temporary assign karenge
  const assignOrderIfMissing = (questions) =>
    questions.map((q, idx) => ({
      ...q,
      questionOrder: q.questionOrder ?? idx + 1,
    }));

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

        // Newly added questions jo backend me nahi hain unko add karo
        const uniqueNew = newlyAdded.filter(
          (newQ) => !apiQuestions.some((q) => q.questionId === newQ.questionId)
        );

        if (uniqueNew.length > 0) setShowSaveReminder(true);

        let merged = [...apiQuestions, ...uniqueNew];
        merged = assignOrderIfMissing(merged);

        // Sort by questionOrder for correct display
        merged.sort((a, b) => a.questionOrder - b.questionOrder);
        setAssignedQuestions(merged);
      } catch (error) {
        Swal.fire("Error", "Failed to load assigned questions.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchAssignedQuestions();
  }, [examId, newlyAdded]);

  // Question remove karne ka function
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

  // Save draft with updated question order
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
        Swal.fire({
          icon: "success",
          title: "Saved",
          text: "Draft saved successfully",
          timer: 1500,
          showConfirmButton: false,
        });
        setShowSaveReminder(false);
      } else {
        Swal.fire("Error", "Failed to save draft", "error");
      }
    } catch (error) {
      Swal.fire("Error", "Something went wrong", "error");
    }
  };

  // Drag and drop handle karne wala function
  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const reordered = Array.from(assignedQuestions);
    const [removed] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, removed);

    // Local state me questionOrder update kar rahe hain
    const updatedWithOrder = reordered.map((q, idx) => ({
      ...q,
      questionOrder: idx + 1,
    }));

    setAssignedQuestions(updatedWithOrder);
    setShowSaveReminder(true);
  };

  return (
    <Paper sx={{ p: 4, maxWidth: 800, mx: "auto", mt: 4 }}>
      <Typography variant="h6" gutterBottom>
        {examName} ({assignedQuestions.length} Questions)
      </Typography>

      {showSaveReminder && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Aapne naye questions add ya reorder kiye hain. Kripya <strong>Save Draft</strong> pe click karen taki changes save ho jayein.
        </Alert>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" my={3}>
          <CircularProgress />
        </Box>
      ) : assignedQuestions.length === 0 ? (
        <Typography>Koi question assigned nahi hai.</Typography>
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
                          cursor: "grab",
                        }}
                      >
                        <Typography>
                          <strong>Q{question.questionOrder}</strong>: {question.questionText}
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
