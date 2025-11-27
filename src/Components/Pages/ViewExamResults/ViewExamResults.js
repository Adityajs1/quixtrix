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

  // ------------------------------
  // Fetch Questions
  // ------------------------------
  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const token = sessionStorage.getItem("accessToken");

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
            ...q,
            questionText: questionData.questionText,
            answers: questionData.answers,
            imageGuid: questionData.imageGuid,
          };
        });

        const results = await Promise.all(promises);
        setMergedQuestions(results.filter(Boolean));
      } catch (error) {
        Swal.fire("Error", "Failed to load question details.", "error");
      } finally {
        setLoading(false);
      }
    };

    if (studentDetails.length > 0) fetchQuestions();
  }, [studentDetails]);

  const handleChangePage = (_, newPage) => setPage(newPage);

  const paginatedQuestions = mergedQuestions.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  // ------------------------------
  // Math Detection
  // ------------------------------
  function isMathExpression(text) {
    const patterns = [
      /\\frac/, /\\sqrt/, /\\sum/, /\\int/, /\^/, /_/, /\\pi/, /\\theta/
    ];
    return patterns.some((p) => p.test(text));
  }

  // ------------------------------
  // Question Renderer (Wrapped)
  // ------------------------------
  const QuestionRenderer = ({ text }) => {
    if (!text) return null;

    return isMathExpression(text) ? (
      <Box
        sx={{
          overflowX: "auto",
          maxWidth: "100%",
          whiteSpace: "normal",
          wordBreak: "break-word",
          overflowWrap: "break-word",
        }}
      >
        <BlockMath math={text.replace(/ ([A-Za-z])/g, " \\ $1")} />
      </Box>
    ) : (
      <Typography
        variant="body1"
        sx={{
          whiteSpace: "normal",
          wordBreak: "break-word",
          overflowWrap: "break-word",
        }}
      >
        {text}
      </Typography>
    );
  };

  // ------------------------------
  // Loader
  // ------------------------------
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
        <CircularProgress />
      </Box>
    );
  }

  // ------------------------------
  // UI Rendering
  // ------------------------------
  return (
    <Box px={{ xs: 1.5, sm: 3 }} py={{ xs: 2, sm: 3 }}>
      {/* Top Header */}
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        flexDirection={{ xs: "column", md: "row" }}
        textAlign={{ xs: "center", md: "left" }}
        gap={2}
        mb={3}
      >
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{
            textTransform: "none",
            fontWeight: "bold",
            alignSelf: { xs: "flex-start", md: "center" },
          }}
        >
          Back
        </Button>

        <Box flex={1}>
          <Typography variant="h5" fontWeight="bold">
            {examInfo.examName}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Subject: {examInfo.subject} | Grade: {examInfo.gradeLevelId} | Year:{" "}
            {examInfo.year}
          </Typography>
        </Box>

        <Typography variant="subtitle1" fontWeight="bold">
          Total: {examResult?.totalQuestions}
        </Typography>
      </Box>

      {/* Student Info */}
      <Box mb={3}>
        <Typography variant="subtitle1">
          Student:{" "}
          <b>
            {selectedRow?.firstName} {selectedRow?.lastName}
          </b>
        </Typography>

        <Typography variant="subtitle2">
          Score:{" "}
          <b>
            {examResult?.scorePercent
              ? Number(examResult.scorePercent).toFixed(2)
              : "N/A"}
            %
          </b>{" "}
          ({examResult?.correctCount}/{examResult?.totalQuestions})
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
            sx={{
              p: { xs: 2, sm: 3 },
              mb: 3,
              width: "100%",
              maxWidth: 900,
              mx: "auto",
            }}
          >
            <Typography variant="subtitle1" gutterBottom fontWeight="bold">
              Question {(page - 1) * rowsPerPage + index + 1}
            </Typography>

            <Typography
              variant="h6"
              mb={2}
              sx={{
                whiteSpace: "normal",
                wordBreak: "break-word",
                overflowWrap: "break-word",
              }}
            >
              <QuestionRenderer text={q.questionText} />
            </Typography>

            {q?.imageGuid && (
              <Box
                component="img"
                src={`${IMAGE_BASE_URL}${q.imageGuid}`}
                alt="Question"
                sx={{
                  maxWidth: { xs: "100%", sm: 400 },
                  maxHeight: { xs: 250, sm: 300 },
                  objectFit: "contain",
                  borderRadius: 2,
                  mb: 2,
                }}
              />
            )}

            {/* Options */}
            <RadioGroup value={q.selectedOption || ""}>
              {q.answers.map((opt) => {
                const isCorrect = q.correctAnswerId === opt.answerLetterNumber;
                const isSelected = q.selectedOption === opt.answerLetterNumber;

                const renderAnswerText = (opt) => {
                  let text = opt.answerText || "";
                  text = text.replaceAll("\\\\", "\\");

                  if (text.startsWith("\\(") && text.endsWith("\\)")) {
                    text = text.slice(2, -2);
                  }

                  const isLatex =
                    isMathExpression(text) ||
                    /\\frac|\\sqrt|\\pi|\\theta/.test(text);

                  return (
                    <Box
                      display="flex"
                      alignItems="center"
                      flexWrap="wrap"
                      sx={{ whiteSpace: "normal", overflowWrap: "break-word" }}
                    >
                      <Typography sx={{ mr: 1 }}>
                        {`${opt.answerLetterNumber}.`}
                      </Typography>

                      {isLatex ? (
                        <BlockMath math={text} errorColor="black" />
                      ) : (
                        <Typography>{text}</Typography>
                      )}
                    </Box>
                  );
                };

                return (
                  <Box
                    key={opt.answerId}
                    sx={{
                      border: isCorrect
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
                      label={renderAnswerText(opt)}
                    />

                    {opt.imageGuid && (
                      <Box
                        component="img"
                        src={`${IMAGE_BASE_URL}${opt.imageGuid}`}
                        alt="Option"
                        sx={{
                          maxWidth: { xs: "100%", sm: 200 },
                          maxHeight: { xs: 150, sm: 180 },
                          objectFit: "contain",
                          borderRadius: 2,
                          mt: 1,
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
