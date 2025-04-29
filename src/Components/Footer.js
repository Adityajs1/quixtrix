import React from 'react';
import { Box, Typography } from '@mui/material';

function Footer() {
  return (
    <Box sx={{ py: 2, textAlign: 'center', bgcolor: 'primary.main' }}>
      <Typography variant="body2" sx={{ color: 'white' }}>
        Copyright © 2025 Quixtrix LLC
      </Typography>
    </Box>
  );
}

export default Footer;
