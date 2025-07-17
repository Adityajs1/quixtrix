import { useLocation } from "react-router-dom";
import { Box, Paper, Typography } from "@mui/material";

const AssignedQuestionsPage = () => {
  const location = useLocation();
  const selectedQuestions = location.state?.selectedQuestions || [];

  return (
    <Paper sx={{ p: 4 }}>
      <Typography variant="h5" gutterBottom>
        Assigned Questions
      </Typography>
      {selectedQuestions.length === 0 ? (
        <Typography>No questions assigned.</Typography>
      ) : (
        selectedQuestions.map((id, index) => (
          <Box key={index} my={1}>
            <Typography>Question ID: {id}</Typography>
          </Box>
        ))
      )}
    </Paper>
  );
};

export default AssignedQuestionsPage;
