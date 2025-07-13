import {
  Paper,
  Typography,
  Box,
  Checkbox,
  Button,
  CircularProgress,
} from "@mui/material";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";

const AssignQuestions = () => {
  const { examId } = useParams();
  const [questions, setQuestions] = useState([]);
  const [examName, setExamName] = useState("");
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);

  // ✅ Fetch exam details & questions
  useEffect(() => {
    const fetchExamAndQuestions = async () => {
      setLoading(true);
      const token = sessionStorage.getItem("accessToken");

      try {
        const examRes = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const exam = await examRes.json();
        const { subject, gradeLevelId, examName } = exam;
        setExamName(examName);

        const query = new URLSearchParams({
          subject,
          gradeLevel: gradeLevelId,
          pageNumber: 1,
          pageSize: 100,
        }).toString();

        const qRes = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions?${query}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const qData = await qRes.json();
        setQuestions(qData?.questionResponse || []);
      } catch (error) {
        Swal.fire("Error", "Failed to fetch questions.", "error");
      } finally {
        setLoading(false);
      }
    };

    if (examId) fetchExamAndQuestions();
  }, [examId]);

  // ✅ Toggle checkbox selection
  const handleToggle = (questionId) => {
    setSelectedQuestions((prev) =>
      prev.includes(questionId)
        ? prev.filter((id) => id !== questionId)
        : [...prev, questionId]
    );
  };

  // ✅ Submit selected questions
  const handleAssign = async () => {
    if (selectedQuestions.length === 0) {
      return Swal.fire("Warning", "Please select at least one question.", "warning");
    }

    setAssigning(true);
    const token = sessionStorage.getItem("accessToken");

    const payload = selectedQuestions.map((id, index) => ({
      questionId: id,
      questionOrder: index + 1,
    }));

    try {
      const res = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}/questions`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (res.ok) {
        Swal.fire("Success", "Questions assigned successfully.", "success");
        setSelectedQuestions([]);
      } else {
        Swal.fire("Error", "Failed to assign questions.", "error");
      }
    } catch (error) {
      Swal.fire("Error", "Something went wrong.", "error");
    } finally {
      setAssigning(false);
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 4 }}>
      <Box p={3}>
        <Typography variant="h6" mb={2}>
          Assign Questions for: {examName}
        </Typography>

        {loading ? (
          <Box display="flex" justifyContent="center" my={5}>
            <CircularProgress />
          </Box>
        ) : questions.length === 0 ? (
          <Typography>No questions found.</Typography>
        ) : (
          questions.map((question, index) => (
            <Box
              key={index}
              display="flex"
              alignItems="center"
              justifyContent="space-between"
              mb={1}
              p={1}
              border="1px solid #ccc"
              borderRadius={2}
            >
              <Box display="flex" alignItems="center">
                <Checkbox
                  checked={selectedQuestions.includes(question.questionId)}
                  onChange={() => handleToggle(question.questionId)}
                />
                <Box>
                  <Typography variant="body1">{question.questionText}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {question.description || "No description"}
                  </Typography>
                </Box>
              </Box>
            </Box>
          ))
        )}

        {questions.length > 0 && (
          <Box mt={3}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleAssign}
              disabled={assigning}
            >
              {assigning ? <CircularProgress size={20} color="inherit" /> : "Assign Selected Questions"}
            </Button>
          </Box>
        )}
      </Box>
    </Paper>
  );
};

export default AssignQuestions;
