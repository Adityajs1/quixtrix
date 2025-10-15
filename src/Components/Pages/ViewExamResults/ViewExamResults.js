import {
  Box,
  Typography,
  RadioGroup,
  Radio,
  FormControlLabel,
  Button,
  Paper,
  Pagination,
  CircularProgress,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import SearchIcon from "@mui/icons-material/Search";
import { BlockMath } from "react-katex";
import { handleSessionExpired } from "../../../API/Auth";
import { IMAGE_BASE_URL } from "../../../config";

const ViewExamResults = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { examResult, selectedRow } = state || {};
  const role = sessionStorage.getItem("userRole");

  const [page, setPage] = useState(1);
  const rowsPerPage = 5;
  const [mergedQuestions, setMergedQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const examInfo = selectedRow?.exam || {};
  const studentDetails = examResult?.details || [];

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const token = sessionStorage.getItem("accessToken");

        // Fetch each question detail from API
        const promises = studentDetails.map(async (q) => {
          const res = await fetch(
            `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions/${q.questionId}/answers`,
            { headers: { Authorization: `Bearer ${token}` } }
          );

          if (res.status === 401) {
            handleSessionExpired();
            return null;
          }

          const questionData = await res.json();

          return {
            ...q, // student attempt details
            questionText: questionData.questionText,
            answers: questionData.answers,
          };
        });

        const results = await Promise.all(promises);
        setMergedQuestions(results.filter(Boolean)); // filter out null
      } catch (error) {
        Swal.fire("Error", "Failed to load question details.", "error");
      } finally {
        setLoading(false);
      }
    };

    if (studentDetails.length > 0) {
      fetchQuestions();
    }
  }, [studentDetails]);

  const handleChangePage = (_, newPage) => {
    setPage(newPage);
  };

  const paginatedQuestions = mergedQuestions.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const isMathExpression = (text) => {
    return /[\\^_={}\[\]]/.test(text);
  };

  const QuestionRenderer = ({ text }) => {
    if (!text) return null;
    return isMathExpression(text) ? (
      <BlockMath math={text.replace(/ ([A-Za-z])/g, " \\ $1")} />
    ) : (
      <Typography variant="body1">{text}</Typography>
    );
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box px={3}>
      <style>{` .katex-html { display: none; } `}</style>

      {/* Top Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ textTransform: "none", fontWeight: "bold" }}
        >
          Back
        </Button>

        <Box textAlign="center" flex={1}>
          <Typography variant="h5" fontWeight="bold">
            {examInfo.examName}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Subject: {examInfo.subject} | Grade: {examInfo.gradeLevelId} | Year: {examInfo.year}
          </Typography>
        </Box>
        <div>
          <Typography variant="subtitle1" fontWeight="bold">
            Total Questions: {examResult?.totalQuestions}
          </Typography>
        </div>
      </Box>

      {/* Student Info */}
      <Box mb={3}>
        <Typography variant="subtitle1">
          Student: <b>{selectedRow?.firstName} {selectedRow?.lastName}</b>
        </Typography>
        <Typography variant="subtitle2">
          Score: <b>{examResult?.scorePercent !== undefined ? Number(examResult.scorePercent).toFixed(2) : "N/A"}%</b> ({examResult?.correctCount}/{examResult?.totalQuestions})
        </Typography>
      </Box>

      {/* Questions */}
      {paginatedQuestions.length === 0 ? (
        <Box textAlign="center" mt={8}>
          <SearchIcon style={{ fontSize: 80, color: "#ccc" }} />
          <Typography variant="h6" mt={2} fontWeight="bold">
            No Question Found
          </Typography>
        </Box>
      ) : (
        paginatedQuestions.map((q, index) => (
          <Paper
            key={q.questionId}
            elevation={3}
            sx={{ p: 3, mb: 3, maxWidth: 900, mx: "auto" }}
          >
            <Typography variant="subtitle1" gutterBottom fontWeight="bold">
              Question {(page - 1) * rowsPerPage + index + 1}
            </Typography>

            <Typography variant="h6" mb={2}>
              <QuestionRenderer text={q.questionText} />
            </Typography>

            {q?.imageGuid && (
              // <Box mb={2} textAlign="center">
              //   <img
              //     src={`${IMAGE_BASE_URL}${q.imageGuid}`}
              //     alt="Question"
              //     style={{
              //       maxWidth: "100%",
              //       height: "auto",
              //       borderRadius: "10px",
              //       marginTop: "10px",
              //     }}
              //   />
              // </Box>
              <Box
                  component="img"
                  src={`${IMAGE_BASE_URL}${q.imageGuid}`}
                  alt="Question"
                  sx={{
                    maxWidth: 400,
                    maxHeight: 300,
                    width: "100%",
                    objectFit: "contain",
                    borderRadius: 2,
                  }}
                />
            )}

            <RadioGroup value={q.selectedOption || ""}>
              {q.answers.map((opt) => {
                const isCorrect = q.correctAnswerId === opt.answerLetterNumber;
                const isSelected = q.selectedOption === opt.answerLetterNumber;

                return (
                  <Box
                    key={opt.answerId}
                    sx={{
                      border:
                        isCorrect
                          ? "2px solid green"
                          : isSelected
                          ? "2px solid red"
                          : "1px solid #ccc",
                      borderRadius: 2,
                      backgroundColor: isCorrect
                        ? "#e6f4ea"
                        : isSelected
                        ? "#fdecea"
                        : "transparent",
                      mb: 1,
                      p: 1.5,
                    }}
                  >
                    <FormControlLabel
                      value={opt.answerLetterNumber}
                      control={<Radio disabled />}
                      label={`${opt.answerLetterNumber}. ${opt.answerText}`}
                    />
                    {opt.imageGuid && (
                      // <Box mt={1}>
                      //   <img
                      //     src={`${IMAGE_BASE_URL}${opt.imageGuid}`}
                      //     alt={`Option ${opt.answerLetterNumber}`}
                      //     style={{
                      //       maxWidth: "100%",
                      //       height: "auto",
                      //       borderRadius: "8px",
                      //     }}
                      //   />
                      // </Box>
                      <Box
                          component="img"
                          src={`${IMAGE_BASE_URL}${opt.imageGuid}`}
                          alt={`Option ${opt.answerLetterNumber}`}
                          sx={{
                            maxWidth: 200,
                            maxHeight: 180,
                            width: "100%",
                            objectFit: "contain",
                            borderRadius: 2,
                          }}
                        />
                    )}
                  </Box>
                );
              })}
            </RadioGroup>

            {!q.selectedOption && (
              <Typography color="error" variant="body2">
                Not Answered
              </Typography>
            )}
          </Paper>
        ))
      )}

      {/* Pagination */}
      {mergedQuestions.length > rowsPerPage && (
        <Box display="flex" justifyContent="center" mt={4}>
          <Pagination
            count={Math.ceil(mergedQuestions.length / rowsPerPage)}
            page={page}
            onChange={handleChangePage}
            color="primary"
          />
        </Box>
      )}
    </Box>
  );
};

export default ViewExamResults;
