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
  useMediaQuery,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { InlineMath, BlockMath } from "react-katex";
import { handleSessionExpired } from "../../../API/Auth";
import SearchIcon from "@mui/icons-material/Search";
import { IMAGE_BASE_URL } from "../../../config";

const ViewQuestions = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const isMobile = useMediaQuery("(max-width: 768px)");

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [examName, setExamName] = useState("");
  const [subject, setSubject] = useState("");
  const [gradeLevelId, setGradeLevelId] = useState("");
  const [year, setYear] = useState("");

  const [page, setPage] = useState(1);
  const rowsPerPage = 10;
  const role = sessionStorage.getItem("userRole");
  const [examData, setExamData] = useState([]);

  const {
    selectedGrade,
    selectedSubject,
    selectedState,
    applyFiter,
    editExam,
    publishExam,
  } = location.state || {};

  useEffect(() => {
    const fetchAssignedQuestions = async () => {
      setLoading(true);
      try {
        const token = sessionStorage.getItem("accessToken");

        const examRes = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (examRes.status === 401) {
          handleSessionExpired();
          return;
        }
        const exam = await examRes.json();
        const { subject, gradeLevelId, examName, year } = exam;
        setExamName(examName);
        setSubject(subject);
        setGradeLevelId(gradeLevelId);
        setYear(year || "N/A");
        setExamData(exam);

        const response = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}/questions`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.status === 401) {
          handleSessionExpired();
          return;
        }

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

  const handleChangePage = (_, newPage) => {
    setPage(newPage);
  };

  const paginatedQuestions = questions.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  function isMathExpression(text) {
    const latexPatterns = [
      /\\frac/, /\\sqrt/, /\\sum/, /\\int/, /\^/, /_/, /\\pi/, /\\theta/
    ];
    return latexPatterns.some((pattern) => pattern.test(text));
  }

  const QuestionRenderer = ({ text }) => {
    if (!text) return null;

    return isMathExpression(text) ? (
      <BlockMath math={text} />
    ) : (
      <Typography
        variant="body1"
        sx={{
          whiteSpace: "normal",
          wordBreak: "break-word",
        }}
      >
        {text}
      </Typography>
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
    <Box px={isMobile ? 1 : 3} width="100%">
      <style>{` .katex-html { display: none; } `}</style>

      {/* Publish Button (Admin Only) */}
      {role === "ADMIN" && (
        <Box display="flex" justifyContent="flex-end" mb={2}>
          <Button
            variant="contained"
            onClick={() =>
              navigate("/dashboard/exams", {
                state: { selectedGrade, selectedSubject, editExam, selectedState, publishExam },
              })
            }
            sx={{
              textTransform: "none",
              fontWeight: "bold",
              fontSize: isMobile ? "0.8rem" : "1rem",
            }}
          >
            Publish
          </Button>
        </Box>
      )}

      {/* Header Section */}
      <Box
        display="flex"
        flexDirection={isMobile ? "column" : "row"}
        alignItems={isMobile ? "flex-start" : "center"}
        justifyContent="space-between"
        mb={3}
        gap={2}
      >
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() =>
            navigate("/dashboard/exams", {
              state: { selectedGrade, selectedSubject, selectedState, applyFiter },
            })
          }
          sx={{ textTransform: "none", fontWeight: "bold" }}
        >
          Back
        </Button>

        {/* Exam Title */}
        <Box textAlign="center" flex={1}>
          <Typography
            variant={isMobile ? "h6" : "h5"}
            fontWeight="bold"
            sx={{ wordBreak: "break-word" }}
          >
            {examName}
          </Typography>
          <Typography variant="subtitle2" color="text.secondary">
            Subject: {subject} | Grade: {gradeLevelId} | Year: {year}
          </Typography>
        </Box>

        {/* Total Questions */}
        <Typography variant="subtitle1" fontWeight="bold">
          Total Questions: {questions.length}
        </Typography>
      </Box>

      {/* Questions List */}
      {paginatedQuestions.map((q, index) => (
        <Paper
          key={index}
          elevation={3}
          sx={{
            p: isMobile ? 2 : 3,
            mb: 3,
            width: "100%",
            maxWidth: "100%",
            overflow: "hidden",
          }}
        >
          <Typography variant="subtitle1" gutterBottom fontWeight="bold">
            Question {(page - 1) * rowsPerPage + index + 1}
          </Typography>

          {/* Question Text */}
          <Typography
            variant="h6"
            mb={2}
            sx={{ wordBreak: "break-word", whiteSpace: "normal" }}
          >
            <QuestionRenderer text={q.questionText} />
          </Typography>

          {/* Question Image */}
          {q?.imageGuid && (
            <Box
              component="img"
              src={`${IMAGE_BASE_URL}${q.imageGuid}`}
              alt="Question"
              sx={{
                width: "100%",
                maxHeight: isMobile ? 250 : 350,
                objectFit: "contain",
                borderRadius: 2,
                mt: 1,
              }}
            />
          )}

          {/* Options */}
          <RadioGroup value={q.answers.find((a) => a.isCorrect)?.answerLetterNumber}>
            {q.answers.map((opt, idx) => {
              const isCorrect = opt.isCorrect;

              return (
                <Box
                  key={idx}
                  sx={{
                    border:
                      role === "ADMIN" || role === "TEACHER"
                        ? isCorrect
                          ? "2px solid green"
                          : "1px solid #ccc"
                        : "none",
                    borderRadius: 2,
                    backgroundColor:
                      role === "ADMIN" || role === "TEACHER"
                        ? isCorrect
                          ? "#e6f4ea"
                          : "transparent"
                        : "none",
                    mb: 1.5,
                    p: 1.5,
                  }}
                >
                  <FormControlLabel
                    value={opt.answerLetterNumber}
                    control={<Radio disabled />}
                    label={
                      <Box display="flex" alignItems="center" flexWrap="wrap">
                        <Typography sx={{ mr: 1, color: "black" }}>
                          {opt.answerLetterNumber}.
                        </Typography>

                        {isMathExpression(opt.answerText) ? (
                          <InlineMath
                            math={`\\color{black}{${opt.answerText}}`}
                            errorColor="black"
                          />
                        ) : (
                          <Typography sx={{ color: "black" }}>{opt.answerText}</Typography>
                        )}
                      </Box>
                    }
                  />

                  {/* Option Image */}
                  {opt.imageGuid && (
                    <Box
                      component="img"
                      src={`${IMAGE_BASE_URL}${opt.imageGuid}`}
                      alt={`Option ${opt.answerLetterNumber}`}
                      sx={{
                        width: "100%",
                        maxHeight: isMobile ? 180 : 220,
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
        </Paper>
      ))}

      {/* No Questions */}
      {!loading && questions.length === 0 && (
        <Box textAlign="center" mt={8}>
          <SearchIcon style={{ fontSize: 70, color: "#aaa" }} />
          <Typography variant="h6" mt={2} fontWeight="bold">
            No Question Found
          </Typography>
        </Box>
      )}

      {/* Pagination */}
      {questions.length > rowsPerPage && (
        <Box display="flex" justifyContent="center" mt={4}>
          <Pagination
            count={Math.ceil(questions.length / rowsPerPage)}
            page={page}
            onChange={handleChangePage}
            color="primary"
          />
        </Box>
      )}
    </Box>
  );
};

export default ViewQuestions;
