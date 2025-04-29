import React, { useState } from 'react';
import { Box, Button, Typography, Paper } from '@mui/material';

const questions = [
  {
    question: "What is the capital of France?",
    options: ["Berlin", "Madrid", "Paris", "Lisbon"]
  },
  {
    question: "What is 2 + 2?",
    options: ["3", "4", "5", "6"]
  }
];

function Test() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);

  const handleOptionSelect = (i) => {
    setSelected(i);
  };

  const next = () => {
    if (index < questions.length - 1) {
      setIndex(index + 1);
      setSelected(null);
    }
  };

  const prev = () => {
    if (index > 0) {
      setIndex(index - 1);
      setSelected(null);
    }
  };

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto', mt: 5 }}>
      <Typography variant="h5" gutterBottom>
        Question {index + 1}
      </Typography>
      <Typography variant="h6" gutterBottom>
        {questions[index].question}
      </Typography>
      <Box>
        {questions[index].options.map((opt, i) => (
          <Paper
            key={i}
            onClick={() => handleOptionSelect(i)}
            sx={{
              p: 2,
              mt: 1,
              cursor: 'pointer',
              border: selected === i ? '2px solid blue' : '1px solid #ccc',
              backgroundColor: selected === i ? '#e3f2fd' : 'white'
            }}
          >
            {opt}
          </Paper>
        ))}
      </Box>
      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
        <Button disabled={index === 0} onClick={prev}>Previous</Button>
        <Button disabled={index === questions.length - 1} onClick={next}>Next</Button>
      </Box>
    </Box>
  );
}

export default Test;
