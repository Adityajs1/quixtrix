import { useState, useEffect, useMemo } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
} from "@mui/material";
import Swal from "sweetalert2";

const quizData = [
  { question: "The expanded form of a number is shown. 90,000 + 200 + 40 + 1", options: ["9,241", "92,041", "90,241", "90,421"], answer: "90,241" },
  { question: "Which planet is known as the Red Planet?", options: ["Earth", "Mars", "Venus", "Jupiter"], answer: "Mars" },
  { question: "What is 5 × 6?", options: ["11", "30", "56", "36"], answer: "30" },
  { question: "Who wrote 'Hamlet'?", options: ["Shakespeare", "Homer", "Dante", "Milton"], answer: "Shakespeare" },
  { question: "Which gas do plants absorb for photosynthesis?", options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], answer: "Carbon Dioxide" },
];
const questionTabQuiz = [
  { question: "Write the quadratic equation whose roots are 7 + √3 and 7 - √3", options: ["x2−10x+46=0", "x2−14x+49=0", "x2+10x+36=0", "x2+10x+6=0"], answer: "90,241" },
];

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

const ExamAttempt = ({ handToggle, setExamStartPopup, tabValue }) => {
  const [current, setCurrent] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(tabValue === 0 ? 300 : 60);
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((pre) => pre - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleOptionChange = ((option) => {
    setSelectedAnswers({ ...selectedAnswers, [current]: option })
});

  const handleNext = () => {
    setCurrent((pre) => pre + 1);
  };

  const handlePrev = () => setCurrent((pre) => pre - 1);

  const handleSubmit = () => {
    setExamStartPopup(false);
    handToggle(false);
  };

  const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${seconds % 60 < 10 ? "0" : ""}${seconds % 60}`;

  const activeQuiz =useMemo(()=>{
   return tabValue === 0 ? quizData : questionTabQuiz;
  },[tabValue]);

    useEffect(() => {
    if (timeLeft === 0) {
      Swal.fire({
        title: "Time's Up!",
        text: "Your exam time is over.",
        icon: "warning",
        confirmButtonText: "SUBMIT",
        allowOutsideClick: false,
      }).then(() => {
        setExamStartPopup(false); 
        handToggle(false);
      });
    }
  }, [timeLeft, handToggle, setExamStartPopup]);

  return (
    <Box display="flex" justifyContent="center" m={2}>
      <Card sx={{ width: "100%" }}>
        <Box sx={styles.header}>
          <Typography variant="h6">General Aptitude Exam</Typography>
          <Box display="flex" alignItems="center" gap={2}>
            <Typography variant="body1">⏱ {formatTime(timeLeft)}</Typography>
            <Button variant="contained" size="small" onClick={handleSubmit} sx={{ background: "#fff", color: "#2196f3", fontWeight: "bold" }}>
              Submit
            </Button>
          </Box>
        </Box>

        <CardContent>
            <>
              <Box display="flex" alignItems="center" mb={2}>
                <Box sx={styles.questionNumber}>{current + 1}</Box>
                <Typography variant="h6">{activeQuiz[current].question}</Typography>
              </Box>

              <RadioGroup value={selectedAnswers[current] || ""} onChange={(e) => handleOptionChange(e.target.value)}>
                {activeQuiz[current].options.map((option, index) => (
                  <Box key={index} sx={styles.optionBox(selectedAnswers[current] === option)}>
                    <FormControlLabel
                      value={option}
                      control={<Radio sx={{ "&.Mui-checked": { color: "#4CAF50" }, p: 0.5 }} />}
                      label={option}
                      sx={styles.optionLabel}
                    />
                  </Box>
                ))}
              </RadioGroup>

              <Box mt={2} display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="body2">Question {current + 1} of {activeQuiz.length}</Typography>
                <Box display="flex" gap={2}>
                  {current > 0 && <Button variant="outlined" onClick={handlePrev} sx={styles.navButton}>Previous</Button>}
                {activeQuiz?.length > 1 && <Button variant="contained" onClick={handleNext}
                   disabled={!selectedAnswers[current] || current === activeQuiz.length - 1}
                    sx={styles.navButton}>
                    Next
                  </Button>}
                </Box>
              </Box>
            </>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ExamAttempt;
