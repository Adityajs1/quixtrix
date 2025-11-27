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
  navButton: { minWidth: 120 },
  optionLabel: {
    width: "100%",
    margin: 0,
    "& .MuiFormControlLabel-label": {
      fontSize: "0.85rem",
      lineHeight: "1.3",
    },
  },
};

const ExamAttempt = ({
  handToggle,
  tabValue,
  examName,
  examDataQuestion,
  selectedRowData,
  refreshAssignments,
}) => {
  const [current, setCurrent] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [attemptedAnswers, setAttemptedAnswers] = useState({});
  const [checkedQuestions, setCheckedQuestions] = useState({});
  const [correctAnswers, setCorrectAnswers] = useState({});
  const teacherId = sessionStorage.getItem("teacherAccountId");
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleExit = () => {
    Swal.fire({
      title: "Are you sure?",
      text: "Do you really want to exit? Your progress might not be saved.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Exit",
      cancelButtonText: "No, Stay",
      target: document.body,
    }).then((result) => {
      if (result.isConfirmed) {
        updateExamStatus(
          teacherId,
          selectedRowData?.studentId,
          selectedRowData?.assignmentId,
          "PAUSE",
          timeLeft
        );
        if (refreshAssignments) refreshAssignments();

        // Small delay to avoid "setState on unmounted component" issues
        setTimeout(() => {
          try {
            if (typeof handToggle === "function") handToggle(false);
          } catch (e) {
            console.warn("handToggle failed:", e);
          }
        }, 150);
      }
    });
  };

  const handleOptionChange = (option) => {
    setSelectedAnswers({ ...selectedAnswers, [current]: option });
  };

  const updateExamStatus = async (
    teacherId,
    studentId,
    assignmentId,
    status,
    examDuration = "0"
  ) => {
    try {
      const token = sessionStorage.getItem("accessToken");
      const url = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students/${studentId}/assignments/${assignmentId}`;

      const payload = {
        assignmentType: "EXAM",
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

  // map API's correctAnswerId (letters or array) to option.answerId(s)
  const mapCorrectLettersToAnswerIds = (correctRaw, options = []) => {
    if (!correctRaw) return [];

    // ensure we have array of tokens like ["A","D"]
    let tokens = [];
    if (Array.isArray(correctRaw)) tokens = correctRaw.map(String);
    else tokens = String(correctRaw).split(",").map((s) => s.trim());

    const matched = [];
    tokens.forEach((t) => {
      // first try match by answerLetterNumber
      const byLetter = options.find(
        (opt) => String(opt.answerLetterNumber).trim() === String(t).trim()
      );
      if (byLetter) {
        matched.push(byLetter.answerId);
      } else {
        // try matching by answerId in case API returned ids
        const byId = options.find(
          (opt) => String(opt.answerId).trim() === String(t).trim()
        );
        if (byId) matched.push(byId.answerId);
      }
    });

    // unique
    return Array.from(new Set(matched));
  };

  // ✅ handleCheckAnswer: call evaluate, map correct letter(s) to answerId(s), store them
  const handleCheckAnswer = () => {
    const studentId = selectedRowData?.studentId;
    const assignmentId = selectedRowData?.assignmentId;
    const examId = selectedRowData?.exam?.examId;
    const questionId = activeQuiz[current]?.questionId;

    const submittedAnswerId = selectedAnswers[current];
    if (!submittedAnswerId) return;

    axios
      .post(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/students/${studentId}/exam-assignments/${assignmentId}/exams/${examId}/questions/${questionId}/evaluate`,
        {
          submittedAnswer: activeQuiz[current]?.options.find(
            (opt) => opt.answerId === submittedAnswerId
          )?.answerLetterNumber,
        }
      )
      .then((res) => {
        // API returns correctAnswerId as letters like "A" or "A,D" — convert to option.answerId(s)
        const mappedCorrectIds = mapCorrectLettersToAnswerIds(
          res.data?.correctAnswerId,
          activeQuiz[current]?.options || []
        );

        setCorrectAnswers((prev) => ({
          ...prev,
          [current]: mappedCorrectIds, // store array of answerId(s)
        }));

        // mark checked -> used by UI to show colors and lock the question
        setCheckedQuestions((prev) => ({ ...prev, [current]: true }));
      })
      .catch((err) => {
        console.error(err);
        Swal.fire({
          title: "Error",
          text: "Could not fetch correct answer. Try again.",
          icon: "error",
          confirmButtonText: "OK",
          target: document.body,
        });
      });
  };

  const handleNext = () => setCurrent((prev) => prev + 1);
  const handlePrev = () => setCurrent((prev) => prev - 1);

  const submitPopup = () => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, submit it!",
      target: document.body,
    }).then((result) => {
      if (result.isConfirmed) {
        const payload = {
          answers: Object.keys(selectedAnswers).map((Id) => {
            const question = activeQuiz[Id];
            const selectedAnswerId = selectedAnswers[Id];
            const selectedOption =
              question?.options.find(
                (option) => option.answerId === selectedAnswerId
              )?.answerLetterNumber || "null";
            return {
              questionId: Number(question?.questionId || Id),
              selectedOption: String(selectedOption),
            };
          }),
          attemptNumber: 1,
        };

        axios
          .post(
            `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/students/${selectedRowData?.studentId}/exam-assignments/${selectedRowData?.assignmentId}/exams/${selectedRowData?.exam?.examId}/evaluate`,
            payload
          )
          .then((res) => {
            Swal.fire({
              title: "Submitted!",
              text: "Your exam was submitted successfully.",
              icon: "success",
              confirmButtonText: "OK",
              target: document.body,
            }).then(() => {
              updateExamStatus(
                teacherId,
                selectedRowData?.studentId,
                selectedRowData?.assignmentId,
                "COMPLETED",
                timeLeft
              );
              if (refreshAssignments) refreshAssignments();
              // small delay to avoid issues
              setTimeout(() => {
                try {
                  if (typeof handToggle === "function") handToggle(false);
                } catch (e) {
                  console.warn("handToggle failed:", e);
                }
              }, 150);
            });
          })
          .catch((err) => {
            console.error("Error submitting:", err);
            Swal.fire({
              title: "Error",
              text: "There was an issue submitting your exam. Please try again.",
              icon: "error",
              confirmButtonText: "OK",
              target: document.body,
            });
          });
      }
    });
  };

  const handleSubmit = () => {
    submitPopup();
  };

  const formatTime = (seconds) =>
    `${Math.floor(seconds / 60)}:${seconds % 60 < 10 ? "0" : ""}${
      seconds % 60
    }`;

  const activeQuiz = useMemo(() => {
    return examDataQuestion.length > 0 ? examDataQuestion : [];
  }, [examDataQuestion]);

  // fetch answer for attempted question
  const fetchAnswerForQuestion = async (questionId, index) => {
    try {
      const token = sessionStorage.getItem("accessToken");
      const studentId = selectedRowData?.studentId;
      const assignmentId = selectedRowData?.assignmentId;
      const examId = selectedRowData?.exam?.examId;

      const url = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/students/${studentId}/exam-assignments/${assignmentId}/exams/${examId}/questions/${questionId}/answer`;

      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data?.selectedOption) {
        const selectedOpt = activeQuiz[index]?.options.find(
          (opt) => opt.answerLetterNumber === res.data.selectedOption
        );

        if (selectedOpt) {
          setSelectedAnswers((prev) => ({
            ...prev,
            [index]: selectedOpt.answerId,
          }));
          setAttemptedAnswers((prev) => ({
            ...prev,
            [index]: true,
          }));
        }
      }
    } catch (err) {
      console.error("Failed to fetch answer:", err);
    }
  };

  useEffect(() => {
    if (activeQuiz.length > 0) {
      const question = activeQuiz[current];
      console.log(`🧩 QUESTION ${current + 1}`, question?.question);
      console.log("📦 OPTIONS:", question?.options);
      if (question?.questionId) fetchAnswerForQuestion(question.questionId, current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, activeQuiz]);

  return (
    <Dialog fullScreen open TransitionComponent={Transition}>
      {/* ------- RESPONSIVE HEADER -------- */}
      <AppBar sx={{ position: "relative", background: "#1976d2" }}>
        <Toolbar
          sx={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap", // enables mobile wrapping
            rowGap: 1,
            py: 1,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              flex: { xs: "1 1 100%", sm: "0 0 auto" },
              justifyContent: { xs: "center", sm: "flex-start" },
            }}
          >
            <Typography
              variant="h5"
              sx={{
                color: "white",
                fontWeight: "bold",
                textAlign: "center",
                fontSize: { xs: "1.1rem", sm: "1.4rem" },
              }}
            >
              Quixtrix
            </Typography>
          </Box>

          <Typography
            variant="subtitle1"
            sx={{
              flex: { xs: "1 1 100%", sm: "0 0 auto" },
              textAlign: "center",
              color: "#fff",
              fontWeight: "600",
              fontSize: { xs: "14px", sm: "16px" },
            }}
          >
            {examName}
          </Typography>

          {/* Timer + Buttons */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              flex: { xs: "1 1 100%", sm: "0 0 auto" },
              justifyContent: { xs: "center", sm: "flex-end" },
              mt: { xs: 1, sm: 0 },
            }}
          >
            <Typography
              sx={{
                color: "#fff",
                fontWeight: "bold",
                fontSize: { xs: "14px", sm: "16px" },
              }}
            >
              ⏱ {formatTime(timeLeft)}
            </Typography>

            <Button
              variant="contained"
              onClick={handleSubmit}
              sx={{
                background: "#fff",
                color: "#1976d2",
                fontWeight: "bold",
                px: { xs: 1.5, sm: 2 },
                fontSize: { xs: "12px", sm: "14px" },
              }}
            >
              Submit
            </Button>

            <Button
              variant="outlined"
              onClick={handleExit}
              sx={{
                background: "#fff",
                color: "red",
                fontWeight: "bold",
                px: { xs: 1.5, sm: 2 },
                fontSize: { xs: "12px", sm: "14px" },
              }}
            >
              Exit
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Box p={{ xs: 1.5, sm: 2, md: 3 }}>
        <CardContent sx={{ maxWidth: 900, mx: "auto" }}>
          {activeQuiz.length > 0 ? (
            <>
              {/* Question Block */}
              <Box mb={4}>
                <Box display="flex" alignItems="center" mb={2} sx={{ flexWrap: "wrap", gap: 1 }}>
                  <Box sx={styles.questionNumber}>{current + 1}</Box>
                  <Typography variant="h6" fontWeight="bold" sx={{ fontSize: { xs: "1rem", md: "1.2rem" } }}>
                    Question {current + 1}
                  </Typography>
                </Box>

                {/* Question Text */}
                <Box
                  sx={{
                    backgroundColor: "#fff",
                    borderRadius: 2,
                    p: { xs: 1.5, md: 2 },
                    mb: 2,
                    border: "1px solid #e0e0e0",
                    fontSize: { xs: "0.9rem", md: "1rem" },
                    overflowWrap: "anywhere",
                  }}
                >
                  {renderQuestion(activeQuiz[current]?.question, null)}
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
                      maxWidth: { xs: "100%", sm: 450 },
                      maxHeight: { xs: 220, sm: 320 },
                      objectFit: "contain",
                      borderRadius: 2,
                      mx: "auto",
                      my: 2,
                      boxShadow: "0 0 6px rgba(0,0,0,0.1)",
                      backgroundColor: "#fff",
                      p: 1,
                    }}
                  />
                )}
              </Box>

              {/* Options Section */}
              <Box>
                <RadioGroup
                  value={selectedAnswers[current] || ""}
                  onChange={(e) => handleOptionChange(Number(e.target.value))}
                >
                  {activeQuiz[current]?.options?.map((option) => {
                    const isSelected = selectedAnswers[current] === option.answerId;
                    const isChecked = checkedQuestions[current];
                    const correctIds = correctAnswers[current] || [];
                    const isCorrect = correctIds.includes(option.answerId);
                    const isWrongSelected = isChecked && isSelected && !isCorrect;
                    const locked = isChecked;

                    let borderColor = "#ddd";
                    if (isChecked) {
                      if (isCorrect) borderColor = "#4CAF50";
                      else if (isWrongSelected) borderColor = "#F44336";
                    } else if (isSelected) {
                      borderColor = "#2196f3";
                    }

                    return (
                      <Box
                        key={option.answerId}
                        sx={{
                          border: `2px solid ${borderColor}`,
                          borderRadius: 2,
                          mb: 2,
                          backgroundColor: "#fff",
                          p: 1.5,
                          transition: "all 0.2s ease",
                          "&:hover": {
                            borderColor: locked ? borderColor : "#1976d2",
                            boxShadow: locked ? "none" : "0 0 6px rgba(25,118,210,0.2)",
                          },
                        }}
                      >
                        <FormControlLabel
                          value={option.answerId}
                          control={
                            <Radio
                              sx={{
                                "&.Mui-checked": { color: "#1976d2" },
                                p: 0.5,
                              }}
                              disabled={locked}
                            />
                          }
                          label={
                            <Box display="flex" flexDirection="column" gap={1}>
                              {/* Option Text */}
                              <Box sx={{ pl: 1 }}>{renderQuestion(option.answerText, null)}</Box>

                              {/* Option Image */}
                              {option.imageGuid && (
                                <Box
                                  component="img"
                                  src={`${IMAGE_BASE_URL}${option.imageGuid}`}
                                  alt={`Option ${option.answerLetterNumber}`}
                                  sx={{
                                    maxWidth: 220,
                                    maxHeight: 180,
                                    width: "100%",
                                    objectFit: "contain",
                                    borderRadius: 2,
                                    mx: "auto",
                                    mt: 1,
                                    backgroundColor: "#fff",
                                    boxShadow: "0 0 4px rgba(0,0,0,0.08)",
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
              </Box>

              {/* Navigation Buttons */}
              <Box mt={4} display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap">
                <Typography variant="body2" color="textSecondary" sx={{ width: "100%", textAlign: "center" }}>
                  Question {current + 1} of {activeQuiz.length}
                </Typography>
                <Box display="flex" gap={2} sx={{ width: "100%", justifyContent: "center" }}>
                  {current > 0 && (
                    <Button variant="outlined" onClick={handlePrev} sx={styles.navButton}>
                      Previous
                    </Button>
                  )}
                  {current < activeQuiz.length - 1 && (
                    <Button variant="contained" onClick={handleNext} disabled={!selectedAnswers[current]} sx={styles.navButton}>
                      Next
                    </Button>
                  )}
                  <Button variant="outlined" onClick={handleCheckAnswer} disabled={!selectedAnswers[current] || checkedQuestions[current]}>
                    Check Answer
                  </Button>
                </Box>
              </Box>
            </>
          ) : (
            <Box display="flex" justifyContent="center" alignItems="center" height="60vh" width="100%">
              <Typography variant="h5" sx={{ fontWeight: "bold", color: "#555" }}>
                No Questions Found
              </Typography>
            </Box>
          )}
        </CardContent>
      </Box>
    </Dialog>
  );
};

export default ExamAttempt;
