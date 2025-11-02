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
  // console.log( {applyFiter, editExam ,publishExam})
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

  console.log(examData, "examexamexam");

  const handleChangePage = (_, newPage) => {
    setPage(newPage);
  };

  const paginatedQuestions = questions.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );
  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="60vh"
      >
        <CircularProgress />
      </Box>
    );
  }
  function isMathExpression(text) {
    // Detects LaTeX-like syntax, not just numbers or symbols.
    const latexPatterns = [
      /\\frac/,
      /\\sqrt/,
      /\\sum/,
      /\\int/,
      /\^/,
      /_/,
      /\\pi/,
      /\\theta/,
    ];
    return latexPatterns.some((pattern) => pattern.test(text));
  }

  const QuestionRenderer = ({ text }) => {
    if (!text) return null;
    return isMathExpression(text) ? (
      <BlockMath math={text.replace(/ ([A-Za-z])/g, " \\ $1")} />
    ) : (
      <Typography variant="body1">{text}</Typography>
      // <Typography variant="body1">i am here</Typography>
    );
  };
  return (
    <Box px={3}>
      <style>{` .katex-html { display: none; } `}</style>

      {role === "ADMIN" && (
        <Box
          sx={{ display: "flex", justifyContent: "end", justifyItems: "end" }}
        >
          <Button
            variant="contained"
            onClick={() =>
              navigate("/dashboard/exams", {
                state: {
                  selectedGrade,
                  selectedSubject,
                  editExam,
                  selectedState,
                  publishExam,
                },
              })
            }
            sx={{ textTransform: "none", fontWeight: "bold" }}
          >
            Publish
          </Button>
        </Box>
      )}

      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        mb={3}
      >
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() =>
            navigate("/dashboard/exams", {
              state: {
                selectedGrade,
                selectedSubject,
                selectedState,
                applyFiter,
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
        <div>
          <Typography variant="subtitle1" fontWeight="bold">
            Total Questions: {questions.length}
          </Typography>
        </div>
      </Box>

      {!loading &&
        paginatedQuestions.map((q, index) => (
          <Paper
            key={index}
            elevation={3}
            sx={{ p: 3, mb: 3, maxWidth: 900, mx: "auto" }}
          >
            <Typography variant="subtitle1" gutterBottom fontWeight="bold">
              Question {(page - 1) * rowsPerPage + index + 1}
            </Typography>

            <Typography variant="h6" mb={2}>
              {/* {q.questionText} */}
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

            <RadioGroup
              value={q.answers.find((a) => a.isCorrect)?.answerLetterNumber}
            >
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
                      mb: 1,
                      p: 1.5,
                    }}
                  >
                    <FormControlLabel
                      value={
                        role === "ADMIN" || role === "TEACHER"
                          ? opt.answerLetterNumber
                          : null
                      }
                      control={<Radio disabled />}
                      label={
                        <Box display="flex" alignItems="center">
                          <Typography sx={{ mr: 1, color: "black" }}>
                            {`${opt.answerLetterNumber}.`}
                          </Typography>
                          {isMathExpression(opt.answerText) ? (
                            <InlineMath
                              math={`\\color{black}{${opt.answerText}}`}
                              errorColor="black"
                            />
                          ) : (
                            <Typography sx={{ color: "black" }}>
                              {opt.answerText}
                            </Typography>
                          )}
                        </Box>
                      }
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
          </Paper>
        ))}
      {loading ? (
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress />
        </Box>
      ) : questions.length === 0 ? (
        <Box textAlign="center" mt={8}>
          <SearchIcon style={{ fontSize: 80, color: "#ccc" }} />
          <Typography variant="h6" mt={2} fontWeight="bold">
            No Question Found
          </Typography>
        </Box>
      ) : null}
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
