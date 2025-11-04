import { useState, useEffect, useMemo } from "react";
import {
  Box,
  CardContent,
  Typography,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
  Dialog,
  AppBar,
  Toolbar,
  Slide,
} from "@mui/material";
import Swal from "sweetalert2";
import axios from "axios";
import { renderQuestion } from "../../Utils/Mathjs";
import { IMAGE_BASE_URL } from "../../../config";

const Transition = (props) => <Slide direction="up" {...props} />;

const styles = {
  header: {
    background: "linear-gradient(135deg, #2196f3, #21cbf3)",
    color: "#fff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    p: 1.5,
    borderTopLeftRadius: "4px",
    borderTopRightRadius: "4px",
  },
  questionNumber: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    backgroundColor: "#1976d2",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    mr: 2,
    fontWeight: "bold",
    fontSize: "16px",
  },
  optionBox: (selected) => ({
    border: selected ? "2px solid #4CAF50" : "1px solid #ccc",
    borderRadius: "6px",
    mb: 1,
    p: "4px 8px",
    transition: "0.2s",
    "&:hover": { borderColor: "#4CAF50" },
  }),
  optionLabel: {
    width: "100%",
    margin: 0,
    minHeight: "28px",
    "& .MuiFormControlLabel-label": {
      fontSize: "0.85rem",
      lineHeight: "1.2",
    },
  },
  navButton: { minWidth: 120 },
};

const QuestionAttempt = ({ handToggle, tabValue, examName , examDataQuestion, selectedRowData, refreshAssignments  }) => {
  const [current, setCurrent] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  //const [timeLeft, setTimeLeft] = useState(tabValue === 0 ? 300 : 60);
  const teacherId = sessionStorage.getItem("teacherAccountId");
  // useEffect(() => {
  //   if (timeLeft <= 0) return;
  //   const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
  //   return () => clearInterval(timer);
  // }, [timeLeft]);

  const [timeLeft, setTimeLeft] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev + 1); 
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleOptionChange = (option) => {
    setSelectedAnswers({ ...selectedAnswers, [current]: option });
  };
  const updateQuestionStatus = async (teacherId, studentId, assignmentId, status, examDuration = "0") => {
    try {
      const token = sessionStorage.getItem("accessToken");
      const url = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students/${studentId}/assignments/${assignmentId}`;

      const payload = {
        assignmentType: "QUESTION",
        status: status,
        examDuration: String(examDuration),
      };

      await axios.patch(url, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log(`Status updated → ${status}`);
    } catch (error) {
      console.error("Failed to update status", error);
    }
  };
  const handleNext = () => setCurrent((prev) => prev + 1);
  const handlePrev = () => setCurrent((prev) => prev - 1);
  const submitPopup = () => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, submit it!" ,
      target: document.body
    }).then((result) => {
      if (result.isConfirmed) {
      const question = activeQuiz[current];
      const questionId = selectedRowData?.questions[0]?.questionId;
      const selectedAnswerId = selectedAnswers[current];
        console.log('question', question);
      if (!selectedAnswerId) {
        Swal.fire("Error", "Please select an option before submitting.", "error");
        return;
      }
      axios
        .get(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions/${questionId}/answers`
        )
        .then((res) => {
          const answers = res.data.answers || [];
          console.log('answer ',answers);
          const selectedAnswer = answers.find(
            (a) => a.answerId === selectedAnswerId
          );

          const selectedOption = selectedAnswer?.answerLetterNumber || "";

          if (!selectedOption) {
            Swal.fire("Error", "Could not map selected answer to a letter.", "error");
            return;
          }

          const payload = {
            examId: selectedRowData?.exam?.examId || 0,
            submittedAnswer: selectedOption,
            attemptNumber: 1,
          };

          const url = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/students/${
            selectedRowData?.studentId
          }/question-assignments/${
            selectedRowData?.assignmentId
          }/questions/${questionId}/evaluate`;

          console.log("url", url, "payload", payload);

          return axios.post(url, payload);
        })
        .then((res) => {
          if (res) {
            Swal.fire({
              title: "Submitted!",
              text: "Your Question was submitted successfully.",
              icon: "success",
              confirmButtonText: "OK",
              target: document.body,
            }).then(() => {
              updateQuestionStatus(
                teacherId,
                selectedRowData?.studentId,
                selectedRowData?.assignmentId,
                "COMPLETED",
                timeLeft
              );
              if (refreshAssignments) refreshAssignments();
              handToggle(false);
            });
          }
        })
        .catch((err) => {
          console.error("Error submitting:", err);
          Swal.fire({
            title: "Error",
            text: "There was an issue submitting your Question. Please try again.",
            icon: "error",
            confirmButtonText: "OK",
            target: document.body,
          });
        });
      }
    })};
  const handleSubmit = () => {
    submitPopup();
  };

  const formatTime = (seconds) =>
    `${Math.floor(seconds / 60)}:${seconds % 60 < 10 ? "0" : ""}${seconds % 60}`;

  const handleExit = () => {
    Swal.fire({
      title: "Are you sure?",
      text: "Do you really want to exit? Your progress might not be saved.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Exit",
      cancelButtonText: "No, Stay",
      target: document.body
    }).then((result) => {
      if (result.isConfirmed) {
        updateQuestionStatus(
          teacherId,
          selectedRowData?.studentId,
          selectedRowData?.assignmentId,
          "PAUSE",
          timeLeft
        );
        if (refreshAssignments) refreshAssignments();
        handToggle(false); 
      }
    });
  };

  // useEffect(() => {
  //   if (timeLeft === 0) {
  //     Swal.fire({
  //       title: "Time's Up!",
  //       text: "Your exam time is over.",
  //       icon: "warning",
  //       confirmButtonText: "SUBMIT",
  //       allowOutsideClick: false,
  //       target: document.body
  //     }).then(() => {
  //       // handToggle(false);
  //       submitPopup();
  //     });
  //   }
  // }, [timeLeft, handToggle]);

  const activeQuiz = useMemo(() => {
    return examDataQuestion.length > 0 ? examDataQuestion : [];
  }, [examDataQuestion]);

  // console.log("Active Quiz:",selectedRowData?.studentId, activeQuiz,selectedAnswers);
  //console.log({selectedRowData,selectedAnswers,activeQuiz},"selectedRowData")

  return (
    <Dialog fullScreen open TransitionComponent={Transition}>
      <AppBar sx={{ position: "relative", background: "#1976d2" }}>
        <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <svg
              width="42"
              height="52"
              viewBox="0 0 42 52"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="1"
                y="1"
                width="40"
                height="50"
                rx="20"
                stroke="white"
                strokeWidth="2"
              />
              <path
                d="M18.5085 30.8864H23.7358L26.3636 34.267L28.9489 37.2784L33.821 43.3864H28.0824L24.7301 39.267L23.0114 36.8239L18.5085 30.8864ZM34.2614 26.4545C34.2614 29.6269 33.66 32.3258 32.4574 34.5511C31.2642 36.7765 29.6354 38.4763 27.571 39.6506C25.5161 40.8153 23.2055 41.3977 20.6392 41.3977C18.054 41.3977 15.7339 40.8106 13.679 39.6364C11.6241 38.4621 10 36.7623 8.80682 34.5369C7.61364 32.3116 7.01705 29.6174 7.01705 26.4545C7.01705 23.2822 7.61364 20.5833 8.80682 18.358C10 16.1326 11.6241 14.4375 13.679 13.2727C15.7339 12.0985 18.054 11.5114 20.6392 11.5114C23.2055 11.5114 25.5161 12.0985 27.571 13.2727C29.6354 14.4375 31.2642 16.1326 32.4574 18.358C33.66 20.5833 34.2614 23.2822 34.2614 26.4545ZM28.0256 26.4545C28.0256 24.3996 27.7178 22.6667 27.1023 21.2557C26.4962 19.8447 25.6392 18.7746 24.5312 18.0455C23.4233 17.3163 22.1259 16.9517 20.6392 16.9517C19.1525 16.9517 17.8551 17.3163 16.7472 18.0455C15.6392 18.7746 14.7775 19.8447 14.1619 21.2557C13.5559 22.6667 13.2528 24.3996 13.2528 26.4545C13.2528 28.5095 13.5559 30.2424 14.1619 31.6534C14.7775 33.0644 15.6392 34.1345 16.7472 34.8636C17.8551 35.5928 19.1525 35.9574 20.6392 35.9574C22.1259 35.9574 23.4233 35.5928 24.5312 34.8636C25.6392 34.1345 26.4962 33.0644 27.1023 31.6534C27.7178 30.2424 28.0256 28.5095 28.0256 26.4545Z"
                fill="#C70707"
              />
            </svg>
            <Typography variant="h4" sx={{ color: 'white', fontSize: 'bold' }}>
              Quixtrix
            </Typography>
          </Box>
          <Typography variant="h6">{examName}</Typography>
          <Box display="flex" alignItems="center" gap={2}>
            <Typography sx={{ color: "#fff", fontWeight: "bold" }}>
              ⏱ {formatTime(timeLeft)}
            </Typography>
            <Button
              variant="contained"
              onClick={handleSubmit}
              sx={{ background: "#fff", color: "#2196f3", fontWeight: "bold" }}
            >
              Submit
            </Button>
            <Button
              variant="outlined"
              onClick={handleExit}
              sx={{ background: "#fff", color: "red", fontWeight: "bold" }}
            >
              Exit
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Box p={3}>
       <CardContent>
  {activeQuiz.length > 0 ? (
    <>
      {/* Question Section */}
      <Box mb={3} textAlign="center">
        <Box display="flex" justifyContent="center" alignItems="center" mb={2}>
          <Box sx={styles.questionNumber}>{current + 1}</Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              fontSize: "1.05rem",
              color: "#333",
              lineHeight: 1.5,
              textAlign: "left",
              maxWidth: "80%",
            }}
          >
            {renderQuestion(activeQuiz[current]?.question)}
          </Typography>
        </Box>

        {/* Question Image */}
        {activeQuiz[current]?.imageGuid && (
          <Box
            component="img"
            src={`${IMAGE_BASE_URL}${activeQuiz[current]?.imageGuid}`}
            alt="Question"
            sx={{
              display: "block",
              width: "100%",
              maxWidth: 500,
              maxHeight: 350,
              objectFit: "contain",
              borderRadius: "8px",
              mx: "auto",
              my: 2,
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              backgroundColor: "#fff",
              p: 1.5,
            }}
          />
        )}
      </Box>

      {/* Options */}
      <RadioGroup
        value={selectedAnswers[current] || ""}
        onChange={(e) => handleOptionChange(Number(e.target.value))}
      >
        {activeQuiz[current]?.options?.map((option) => {
          const selected = selectedAnswers[current] === option.answerId;
          return (
            <Box key={option.answerId} sx={styles.optionBox(selected)}>
              <FormControlLabel
                value={option.answerId}
                control={
                  <Radio
                    sx={{
                      "&.Mui-checked": { color: "#1976d2" },
                      p: 0.5,
                    }}
                  />
                }
                label={
                  <Box display="flex" flexDirection="column" alignItems="flex-start" gap={1}>
                    <Typography
                      sx={{
                        fontSize: "0.9rem",
                        color: "#333",
                        lineHeight: 1.4,
                      }}
                    >
                      {renderQuestion(option.answerText)}
                    </Typography>

                    {option.imageGuid && (
                      <Box
                        component="img"
                        src={`${IMAGE_BASE_URL}${option.imageGuid}`}
                        alt={`Option ${option.answerLetterNumber}`}
                        sx={{
                          width: "100%",
                          maxWidth: 260,
                          maxHeight: 200,
                          objectFit: "contain",
                          borderRadius: "6px",
                          backgroundColor: "#fff",
                          boxShadow: "0 0 6px rgba(0,0,0,0.08)",
                          p: 0.5,
                          mt: 1,
                        }}
                      />
                    )}
                  </Box>
                }
                sx={styles.optionLabel}
              />
            </Box>
          );
        })}
      </RadioGroup>

      {/* Navigation */}
      <Box
        mt={4}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <Typography variant="body2" sx={{ color: "#666" }}>
          Question {current + 1} of {activeQuiz.length}
        </Typography>
        <Box display="flex" gap={2}>
          {current > 0 && (
            <Button variant="outlined" onClick={() => setCurrent((p) => p - 1)}>
              Previous
            </Button>
          )}
          {current < activeQuiz.length - 1 && (
            <Button
              variant="contained"
              onClick={() => setCurrent((p) => p + 1)}
              disabled={!selectedAnswers[current]}
            >
              Next
            </Button>
          )}
        </Box>
      </Box>
    </>
  ) : (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      height="60vh"
    >
      <Typography variant="h5" sx={{ fontWeight: "bold", color: "#555" }}>
        No Question Found
      </Typography>
    </Box>
  )}
</CardContent>

      </Box>
    </Dialog>
  );
};

export default QuestionAttempt;
