import { Paper, Typography, Box } from "@mui/material";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

const AssignQuestions = () => {
  const { examId } = useParams(); // ✅ getting examId from route params
  const [questions, setQuestions] = useState([]);
  const [examName, setExamName] = useState("");

  useEffect(() => {
    const fetchExamAndQuestions = async () => {
      const token = sessionStorage.getItem("accessToken");

      // Step 1: Fetch exam details
      const examResponse = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/exams/${examId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const examData = await examResponse.json();
      const { subject, gradeLevelId, examName } = examData;

      setExamName(examName);

      // Step 2: Fetch questions
      const query = new URLSearchParams({
        subject,
        gradeLevel: gradeLevelId,
        pageNumber: 1,
        pageSize: 8,
      }).toString();

      const questionResponse = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/questions?${query}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const questionResult = await questionResponse.json();
      setQuestions(questionResult?.questionResponse || []);
    };

    if (examId) fetchExamAndQuestions();
  }, [examId]);

  return (
    <Paper elevation={3} sx={{ p: 4 }}>
      <Box p={3}>
        <Typography variant="h6">Assign Questions for {examName}</Typography>

        {questions.length === 0 ? (
          <Typography>No questions found.</Typography>
        ) : (
          questions.map((question, index) => (
            <Box key={index} display="flex" alignItems="center" mb={1}>
              <img
                src="https://i.pinimg.com/564x/a6/25/88/a62588dc61ca87e10f1f0cd052123314.jpg"
                alt={`Question ${index + 1}`}
                style={{ width: 40, height: 40, borderRadius: "50%", marginRight: 10 }}
              />
              <Box flexGrow={1}>
                <Typography variant="body1">{question.questionText}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {question.description || "No description"}
                </Typography>
              </Box>
            </Box>
          ))
        )}
      </Box>
    </Paper>
  );
};

export default AssignQuestions;
