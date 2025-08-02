import {
  Box,
  Typography,
  RadioGroup,
  Radio,
  FormControlLabel,
  Button,
  Paper,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";

const ViewQuestions = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState("");
  const [examName, setExamName] = useState("");
  const [subject, setSubject] = useState("");
  const [gradeLevelId, setGradeLevelId] = useState("");
  const [year, setYear] = useState("");

  const { selectedGrade, selectedSubject, selectedState } = location.state || {};

  useEffect(() => {
    const fetchAssignedQuestions = async () => {
      try {
        setLoading(true);
        const token = sessionStorage.getItem("accessToken");
        const examRes = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const exam = await examRes.json();
        const { subject, gradeLevelId, examName, year } = exam;
        setExamName(examName);
        setSubject(subject);
        setGradeLevelId(gradeLevelId);
        setYear(year || "N/A");

        const response = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}/questions`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data = await response.json();
        setQuestions(data.examQuestions);
      } catch (error) {
        Swal.fire("Error", "Failed to load assigned questions.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchAssignedQuestions();
  }, [examId]);

  const currentQuestion = questions[currentIndex];

  const handleOptionChange = (e) => {
    setSelectedOption(e.target.value);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption("");
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setSelectedOption("");
    }
  };

  return (
    <Box p={3}>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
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
          sx={{ textTransform: "none", fontWeight: "bold" }}
        >
          Back
        </Button>

        <Box textAlign="center" flex={1}>
          <Typography variant="h5" fontWeight="bold">
            {examName}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Subject: {subject} | Grade: {gradeLevelId} | Year: {year}
          </Typography>
        </Box>

        <Typography variant="subtitle1" fontWeight="bold">
          Total Questions: {questions.length}
        </Typography>
      </Box>

      {currentQuestion && (
        <Paper elevation={3} sx={{ p: 4, maxWidth: 700, mx: "auto" }}>
          <Typography variant="subtitle1" gutterBottom fontWeight="bold">
            Question {currentIndex + 1}
          </Typography>

          <Typography variant="h6" mb={2}>
            {currentQuestion.questionText}
          </Typography>

          <RadioGroup value={currentQuestion.answers.find(a => a.isCorrect)?.answerLetterNumber} disabled>
            {currentQuestion.answers.map((opt, idx) => {
                const isCorrect = opt.isCorrect;
                return (
                <Box
                    key={idx}
                    sx={{
                    border: isCorrect ? "2px solid green" : "1px solid #ccc",
                    borderRadius: 2,
                    backgroundColor: isCorrect ? "#e6f4ea" : "transparent",
                    mb: 1,
                    p: 1.5,
                    }}
                >
                    <FormControlLabel
                    value={opt.answerLetterNumber}
                    control={<Radio />}
                    label={`${opt.answerLetterNumber}. ${opt.answerText}`}
                    />
                </Box>
                );
            })}
            </RadioGroup>

          <Box mt={4} display="flex" justifyContent="space-between">
            <Button
              variant="outlined"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
            >
              Previous
            </Button>
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={currentIndex === questions.length - 1}
            >
              Next
            </Button>
          </Box>
        </Paper>
      )}
    </Box>
  );
};

export default ViewQuestions;
