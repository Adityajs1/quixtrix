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
import { InlineMath, BlockMath } from 'react-katex';
import { handleSessionExpired } from "../../../API/Auth";

const ViewQuestion = () => {
  const { questionId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [question, setQuestion] = useState([]);
  const [loading, setLoading] = useState(true);
  const [examName, setExamName] = useState("");
  const [subject, setSubject] = useState("");
  const [gradeLevelId, setGradeLevelId] = useState("");
  const [year, setYear] = useState("");
  const role = sessionStorage.getItem("userRole");
  const [page, setPage] = useState(1);
  const rowsPerPage = 10;

  const { selectedGrade, selectedSubject,publishQuestion, currentEditQuestion, editForm } = location.state || {};

  // console.log({selectedGrade, selectedSubject,publishQuestion, currentEditQuestion, editForm})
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
        console.log('question data ',data);
        setQuestion(data);
      } catch (error) {
        Swal.fire("Error", "Failed to load assigned questions.", "error");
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
    <Box p={3}>
      <style>{` .katex-html { display: none; } `}</style>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
        {/* <div></div> */}
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() =>
            navigate("/dashboard/questions", {
              state: {
                selectedGrade,
                selectedSubject,
              },
            })
          }
          sx={{ textTransform: "none", fontWeight: "bold" }}
        >
          Back
        </Button>

        
          <Typography variant="h6" fontWeight="bold" sx={{ mr: "15%" }}>
            Subject: {question.subject} | Grade: {question.gradeLevelId} 
          </Typography>
          {role === "ADMIN" && <Button
          variant="contained"
          // startIcon={<ArrowBackIcon />}
          onClick={() =>
            navigate("/dashboard/questions", {
              state: {
                selectedGrade,
                selectedSubject,
                publishQuestion,
                editForm,
                currentEditQuestion
              },
            })
          }
          sx={{ textTransform: "none", fontWeight: "bold" }}
          disabled={question?.status}
        > 
          Publish
        </Button>}
        {role !== "ADMIN" && <Typography variant="subtitle1" fontWeight="bold">
          {/* Total Questions: {questions.length} */}
        </Typography>}
        
      </Box>

      <Paper
        sx={{ p: 3, mb: 3, maxWidth: 900, mx: "auto" }}
      >

      <Typography variant="h6" mb={2}>
        {/* {question.questionText} */}
        <QuestionRenderer text={question.questionText} />
      </Typography>

        <RadioGroup value={question?.answers?.find((a) => a.isCorrect)?.answerLetterNumber}>
          {question?.answers?.map((opt, idx) => {
            const isCorrect = opt.isCorrect;
            return (
              <Box
                key={idx}
                sx={{
                  border: role === "ADMIN" || role === "TEACHER"
                          ? isCorrect ? "2px solid green" : "1px solid #ccc" : "1px solid #ccc",
                  borderRadius: 2,
                  backgroundColor: role === "ADMIN" || role === "TEACHER"
                          ? isCorrect ? "#e6f4ea" : "transparent" : "none",
                  mb: 1,
                  p: 1.5,
                }}
              >
                {/* <FormControlLabel
                  value={opt.answerLetterNumber}
                  control={<Radio disabled />}
                  label={`${opt.answerLetterNumber}. ${opt.answerText}`}
                /> */}

                <Typography variant="p" mb={2}>{opt.answerLetterNumber}<QuestionRenderer text={`${opt.answerText}`} /></Typography>
                
              </Box>
            );
          })}
        </RadioGroup>
      </Paper>
    </Box>
  );
};

export default ViewQuestion;
