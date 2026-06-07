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
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSingleQuestionResult, selectSingleQuestionResult, selectResultsLoading, clearResults } from "../../../store/resultsSlice";
import Swal from "sweetalert2";
import { BlockMath } from "react-katex";
import { handleSessionExpired } from "../../../API/Auth";
import { IMAGE_BASE_URL } from "../../../config";

const ViewQuestionResult = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const dispatch = useDispatch();

  const { QuestionResult, selectedRow } = state || {};
  const role = sessionStorage.getItem("userRole");

  const questionData = useSelector(selectSingleQuestionResult);
  const loading = useSelector(selectResultsLoading);

  const quesInfo = selectedRow?.questions?.[0] || {};

  useEffect(() => {
    if (quesInfo?.questionId) {
      dispatch(fetchSingleQuestionResult({ 
        questionId: quesInfo.questionId, 
        resultData: QuestionResult 
      }));
    }
    return () => {
      dispatch(clearResults());
    };
  }, [quesInfo?.questionId, QuestionResult, dispatch]);

  const isMathExpression = (text) => /[\\^_={}\[\]]/.test(text);

  const QuestionRenderer = ({ text }) => {
    if (!text) return null;
    return isMathExpression(text) ? (
      <BlockMath
        math={text.replace(/ ([A-Za-z])/g, " \\ $1")}
        style={{ overflowX: "auto" }}
      />
    ) : (
      <Typography variant="body1" sx={{ wordBreak: "break-word" }}>
        {text}
      </Typography>
    );
  };

  if (loading || !questionData) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="60vh"
      >
        {loading ? <CircularProgress /> : <Typography>No Question Found</Typography>}
      </Box>
    );
  }

  return (
    <Box
      px={{ xs: 2, md: 4 }}
      py={2}
      sx={{
        maxWidth: "100%",
        overflowX: "hidden",
      }}
    >
      <style>{` .katex-html { display: none; } `}</style>

      {/* Header */}
      <Box
        display="flex"
        flexDirection={{ xs: "column", md: "row" }}
        alignItems="center"
        justifyContent="space-between"
        gap={2}
        mb={3}
      >
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ textTransform: "none", fontWeight: "bold" }}
        >
          Back
        </Button>

        <Box textAlign={{ xs: "left", md: "center" }} flex={1}>
          <Typography variant="subtitle1" color="text.secondary">
            Subject: {quesInfo?.subject} | Grade: {quesInfo?.gradeLevelId}
          </Typography>
        </Box>
      </Box>

      {/* Student Info */}
      <Box mb={3}>
        <Typography variant="subtitle1">
          Student:{" "}
          <b>
            {selectedRow?.firstName} {selectedRow?.lastName}
          </b>
        </Typography>
      </Box>

      {/* Question Card */}
      <Paper
        elevation={3}
        sx={{
          p: { xs: 2, md: 3 },
          mb: 3,
          maxWidth: 900,
          mx: "auto",
          width: "100%",
        }}
      >
        <Typography variant="subtitle1" gutterBottom fontWeight="bold">
          Question
        </Typography>

        <Box
          sx={{
            fontSize: { xs: "16px", md: "20px" },
            mb: 2,
            overflowX: "auto",
          }}
        >
          <QuestionRenderer text={questionData?.questionText} />
        </Box>

        {questionData?.imageGuid && (
          <Box
            component="img"
            src={`${IMAGE_BASE_URL}${questionData.imageGuid}`}
            alt="Question"
            sx={{
              maxWidth: { xs: "100%", md: 400 },
              maxHeight: 300,
              width: "100%",
              objectFit: "contain",
              borderRadius: 2,
              display: "block",
              mx: "auto",
              mb: 2,
            }}
          />
        )}

        <RadioGroup value={questionData?.selectedOption || ""}>
          {questionData.answers.map((opt) => {
            const isCorrect =
              questionData.correctAnswerId === opt.answerLetterNumber;
            const isSelected =
              questionData.selectedOption === opt.answerLetterNumber;

            let borderColor = "1px solid #ccc";
            let bgColor = "transparent";

            if (isCorrect) {
              borderColor = "2px solid green";
              bgColor = "#e6f4ea";
            }
            if (isSelected && !isCorrect) {
              borderColor = "2px solid red";
              bgColor = "#fdecea";
            }

            return (
              <Box
                key={opt.answerId}
                sx={{
                  border: borderColor,
                  borderRadius: 2,
                  backgroundColor: bgColor,
                  mb: 2,
                  p: 2,
                  width: "100%",
                }}
              >
                <FormControlLabel
                  value={opt.answerLetterNumber}
                  control={<Radio disabled />}
                  label={
                    <Typography sx={{ wordBreak: "break-word" }}>
                      {opt.answerLetterNumber}. {opt.answerText}
                    </Typography>
                  }
                />

                {opt.imageGuid && (
                  <Box
                    component="img"
                    src={`${IMAGE_BASE_URL}${opt.imageGuid}`}
                    alt={`Option ${opt.answerLetterNumber}`}
                    sx={{
                      maxWidth: { xs: "100%", md: 200 },
                      maxHeight: 180,
                      width: "100%",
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

        {!questionData.selectedOption && (
          <Typography color="error" variant="body2">
            Not Answered
          </Typography>
        )}
      </Paper>
    </Box>
  );
};

export default ViewQuestionResult;
