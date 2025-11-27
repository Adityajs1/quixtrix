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

  const {
    selectedGrade,
    selectedSubject,
    publishQuestion,
    currentEditQuestion,
    editForm,
  } = location.state || {};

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
      <Typography
        variant="body1"
        sx={{
          wordBreak: "break-word",
          whiteSpace: "normal",
          overflowWrap: "break-word",
        }}
      >
        {text}
      </Typography>
    );
  };

  return (
    <Box p={{ xs: 2, sm: 3 }}>
      <style>{`.katex-html { display: none; }`}</style>

      {/* ---------- TOP BAR ---------- */}
      <Box
        display="flex"
        flexDirection={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        justifyContent="space-between"
        mb={2}
        gap={2}
      >
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() =>
            navigate("/dashboard/questions", {
              state: { selectedGrade, selectedSubject },
            })
          }
          sx={{ textTransform: "none", fontWeight: "bold", width: { xs: "100%", sm: "auto" }}}
        >
          Back
        </Button>

        <Typography
          variant="h6"
          fontWeight="bold"
          sx={{
            textAlign: "center",
            width: "100%",
            fontSize: { xs: "15px", sm: "18px" },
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
            sx={{
              textTransform: "none",
              fontWeight: "bold",
              width: { xs: "100%", sm: "auto" },
            }}
            disabled={question?.status}
          >
            Publish
          </Button>
        )}
      </Box>

      {/* ---------- QUESTION CARD ---------- */}
      <Paper
        sx={{
          p: { xs: 2, sm: 3 },
          mb: 3,
          maxWidth: 900,
          mx: "auto",
          width: "100%",
        }}
      >
        {/* QUESTION TEXT */}
        <Typography
          variant="h6"
          mb={2}
          sx={{
            overflowWrap: "anywhere",
            wordBreak: "break-word",
          }}
        >
          <QuestionRenderer text={question.questionText} />
        </Typography>

        {/* QUESTION IMAGE */}
        {question?.imageGuid && (
          <Box
            component="img"
            src={`${IMAGE_BASE_URL}${question.imageGuid}`}
            alt="Question"
            sx={{
              width: "100%",
              maxWidth: { xs: "100%", sm: 400 },
              maxHeight: 300,
              objectFit: "contain",
              borderRadius: 2,
              mb: 2,
            }}
          />
        )}

        {/* ---------- OPTIONS ---------- */}
        <RadioGroup
          value={question?.answers?.find((a) => a.isCorrect)?.answerLetterNumber}
        >
          {[...(question?.answers || [])]
            .sort((a, b) => a.answerLetterNumber.localeCompare(b.answerLetterNumber))
            .map((opt, idx) => {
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
                    p: 2,
                  }}
                >
                  <FormControlLabel
                    value={opt.answerLetterNumber}
                    control={<Radio disabled />}
                    label={
                      <Box width="100%">
                        <Typography
                          variant="body1"
                          fontWeight="bold"
                          sx={{ wordBreak: "break-word" }}
                        >
                          {opt.answerLetterNumber}.
                        </Typography>

                        {opt.answerText && (
                          <QuestionRenderer text={opt.answerText} />
                        )}

                        {opt.imageGuid && (
                          <Box
                            component="img"
                            src={`${IMAGE_BASE_URL}${opt.imageGuid}`}
                            alt={`Option ${opt.answerLetterNumber}`}
                            sx={{
                              width: "100%",
                              maxWidth: { xs: "100%", sm: 200 },
                              maxHeight: 180,
                              objectFit: "contain",
                              borderRadius: 2,
                              mt: 1,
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
