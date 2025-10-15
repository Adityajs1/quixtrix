import {
  Box,
  Typography,
  RadioGroup,
  Radio,
  FormControlLabel,
  Button,
  Paper,
  CircularProgress,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { InlineMath, BlockMath } from "react-katex";
import { handleSessionExpired } from "../../../API/Auth";
import { IMAGE_BASE_URL } from "../../../config";

const ViewQuestion = () => {
  const { questionId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [question, setQuestion] = useState([]);
  const [loading, setLoading] = useState(true);
  const role = sessionStorage.getItem("userRole");
  const { selectedGrade, selectedSubject, publishQuestion, currentEditQuestion, editForm } =
    location.state || {};

  useEffect(() => {
    const fetchAssignedQuestions = async () => {
      try {
        const token = sessionStorage.getItem("accessToken");
        const response = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions/${questionId}/answers`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.status === 401) {
          handleSessionExpired();
          return;
        }

        const data = await response.json();
        console.log("question data ", data);
        setQuestion(data);
      } catch (error) {
        Swal.fire("Error", "Failed to load question.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchAssignedQuestions();
  }, [questionId]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
        <CircularProgress />
      </Box>
    );
  }

  const isMathExpression = (text) => /[\\^_={}\[\]]/.test(text);

  const QuestionRenderer = ({ text }) => {
    if (!text) return null;
    return isMathExpression(text) ? (
      <BlockMath math={text.replace(/ ([A-Za-z])/g, " \\ $1")} />
    ) : (
      <Typography variant="body1">{text}</Typography>
    );
  };

  return (
    <Box p={3}>
      <style>{`.katex-html { display: none; }`}</style>

      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2} position="relative">
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() =>
            navigate("/dashboard/questions", {
              state: { selectedGrade, selectedSubject },
            })
          }
          sx={{ textTransform: "none", fontWeight: "bold" }}
        >
          Back
        </Button>

        <Typography variant="h6" fontWeight="bold" sx={{
              position: "absolute",
              left: "50%",
              transform: "translateX(-50%)",
              textAlign: "center",
            }}
        >
          Subject: {question.subject} | Grade: {question.gradeLevelId}
        </Typography>

        {role === "ADMIN" && (
          <Button
            variant="contained"
            onClick={() =>
              navigate("/dashboard/questions", {
                state: {
                  selectedGrade,
                  selectedSubject,
                  publishQuestion,
                  editForm,
                  currentEditQuestion,
                },
              })
            }
            sx={{ textTransform: "none", fontWeight: "bold" }}
            disabled={question?.status}
          >
            Publish
          </Button>
        )}
      </Box>

      <Paper sx={{ p: 3, mb: 3, maxWidth: 900, mx: "auto" }}>
        {/* ✅ Question Text */}
        <Typography variant="h6" mb={2}>
          <QuestionRenderer text={question.questionText} />
        </Typography>

        {/* ✅ Question Image (if exists) */}
        {question?.imageGuid && (
          // <Box mb={2} textAlign="center">
          //   <img
          //     src={`${IMAGE_BASE_URL}${question.imageGuid}`}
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
            src={`${IMAGE_BASE_URL}${question.imageGuid}`}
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
          value={question?.answers?.find((a) => a.isCorrect)?.answerLetterNumber}
        >
          {[...(question?.answers || [])]
          .sort((a, b) =>
            a.answerLetterNumber.localeCompare(b.answerLetterNumber)
          ).map((opt, idx) => {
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
                      : "1px solid #ccc",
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
                    <Box>
                      <Typography variant="body1" fontWeight="bold">
                        {opt.answerLetterNumber}.
                      </Typography>

                      {opt.answerText && (
                        <QuestionRenderer text={opt.answerText} />
                      )}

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
                  }
                />
              </Box>
            );
          })}
        </RadioGroup>
      </Paper>
    </Box>
  );
};

export default ViewQuestion;
