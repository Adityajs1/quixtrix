import {
  Paper,
  Typography,
  Box,
  Button,
  CircularProgress,
  TextField,
  MenuItem,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { InlineMath, BlockMath } from 'react-katex';
import { handleSessionExpired } from "../../../API/Auth";

const AssignQuestions = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedGrade, selectedSubject, selectedState } = location.state || {};

  const [questions, setQuestions] = useState([]);
  const [examName, setExamName] = useState("");
  const [subject, setSubject] = useState("");
  const [gradeLevelId, setGradeLevelId] = useState("");
  const [year, setYear] = useState("");
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [alreadyAssigned, setAlreadyAssigned] = useState([]);
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [filtering, setFiltering] = useState(false);
  

  useEffect(() => {
    const fetchExamAndQuestions = async () => {
      setLoading(true);
      const token = sessionStorage.getItem("accessToken");

      try {
        const examRes = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (examRes?.status === 401) {
          handleSessionExpired();
          return; 
        }
        const exam = await examRes.json();
        const { subject, gradeLevelId, examName, year } = exam;
        setExamName(examName);
        setSubject(subject);
        setGradeLevelId(gradeLevelId);
        setYear(year || "N/A");

        const query = new URLSearchParams({
          subject,
          gradeLevel: gradeLevelId,
          pageNumber: 1,
          pageSize: 100,
        }).toString();

        const qRes = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions?${query}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const qData = await qRes.json();
        setQuestions(qData?.questionResponse || []);

        const assignedRes = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}/questions`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const assignedData = await assignedRes.json();
        const assignedIds = assignedData?.examQuestions?.map((q) => q.questionId) || [];
        setAlreadyAssigned(assignedIds);
      } catch (error) {
        Swal.fire("Error", "Failed to fetch data.", "error");
      } finally {
        setLoading(false);
      }
    };

    if (examId) fetchExamAndQuestions();
  }, [examId]);

  const handleToggle = (questionId) => {
    setSelectedQuestions((prev) =>
      prev.includes(questionId)
        ? prev.filter((id) => id !== questionId)
        : [...prev, questionId]
    );
  };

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
        setAlreadyAssigned((prev) => [...prev, ...selectedQuestions]);
      } else {
        Swal.fire("Error", "Failed to assign questions.", "error");
      }
    } catch (error) {
      Swal.fire("Error", "Something went wrong.", "error");
    } finally {
      setAssigning(false);
    }
  };

  const filteredQuestions = questions.filter(
    (q) =>
      q.questionText.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (difficulty ? q.difficulty === difficulty : true)
  );
  const isMathExpression = (text) => {
      return /[\\^_={}\[\]]/.test(text); 
    };
  
  const QuestionRenderer = ({ text }) => {
    if (!text) return null;
    return isMathExpression(text) ? (
      <BlockMath math={text.replace(/ ([A-Za-z])/g, ' \\ $1')} />
    ) : (
      <Typography variant="body1">{text}</Typography>
      // <Typography variant="body1">i am here</Typography>
    );
  };
  return (
    <Paper elevation={3} sx={{ p: 4 }}>
      {/* Header */}
      <style>{` .katex-html { display: none; } `}</style>
      <Box p={3} display="flex" justifyContent="space-between" alignItems="center">
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() =>
            navigate("/dashboard/exams", {
              state: {
                selectedGrade,
                selectedSubject,
                selectedState,
              },
            })
          }
          sx={{
            minWidth: "100px",
            textTransform: "none",
            fontWeight: "bold",
          }}
        >
          Back
        </Button>

        <Box flex={1} textAlign="center">
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Assign Questions for: {examName}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Subject: {subject} | Grade: {gradeLevelId} | Year: {year}
          </Typography>
        </Box>

        <Button
          variant="outlined"
          color="secondary"
          onClick={() =>
            navigate(`/dashboard/assigned-questions/${examId}`, {
              state: {
                selectedQuestions: questions.filter((q) =>
                  selectedQuestions.includes(q.questionId)
                ),
                examName,
              },
            })
          }
        >
          Exam: {alreadyAssigned.length + selectedQuestions.length} / {questions.length}
        </Button>
      </Box>

      {/* Search + Filter */}
      <Box display="flex" gap={2} mb={3}>
        <TextField
          variant="outlined"
          placeholder="Search questions..."
          value={searchTerm}
          onChange={(e) => {
            setFiltering(true);
            setSearchTerm(e.target.value);
            setTimeout(() => setFiltering(false), 500);
          }}
          size="small"
          fullWidth
        />
        <TextField
          select
          label="Difficulty"
          value={difficulty}
          onChange={(e) => {
            setFiltering(true);
            setDifficulty(e.target.value);
            setTimeout(() => setFiltering(false), 500);
          }}
          size="small"
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All</MenuItem>
          <MenuItem value="Easy">Easy</MenuItem>
          <MenuItem value="Medium">Medium</MenuItem>
          <MenuItem value="Hard">Hard</MenuItem>
        </TextField>
      </Box>

      {/* Question List */}
      {loading || filtering ? (
        <Box display="flex" justifyContent="center" my={5}>
          <CircularProgress />
        </Box>
      ) : filteredQuestions.length === 0 ? (
        <Typography textAlign="center" color="text.secondary" mt={5}>
          No questions found.
        </Typography>
      ) : (
        filteredQuestions.map((question, index) => (
          <Box
            key={index}
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            mb={1}
            p={2}
            border="1px solid #ccc"
            borderRadius={2}
          >
            <Box>
              <Typography variant="body1">
                {/* {question.questionText} */}
                <QuestionRenderer text={question.questionText} />
                </Typography>
              <Typography variant="body2" color="text.secondary">
                {question.description || "No description"}
              </Typography>
              <Typography variant="caption" color="primary">
                Difficulty: {question.difficulty}
              </Typography>
            </Box>

            {alreadyAssigned.includes(question.questionId) ? (
              <Button variant="contained" disabled size="small" color="success">
                Already Added
              </Button>
            ) : (
              <Button
                variant={
                  selectedQuestions.includes(question.questionId)
                    ? "outlined"
                    : "contained"
                }
                color={
                  selectedQuestions.includes(question.questionId)
                    ? "error"
                    : "primary"
                }
                size="small"
                onClick={() => handleToggle(question.questionId)}
              >
                {selectedQuestions.includes(question.questionId)
                  ? "Remove"
                  : "Add to Exam"}
              </Button>
            )}
          </Box>
        ))
      )}
    </Paper>
  );
};

export default AssignQuestions;
