import React from "react";
import { Box, TextField, Button, Typography } from "@mui/material";

const EditProfileTeacher = ({ userData }) => {
  return (
    <Box>
      <Typography variant="h6" gutterBottom>Edit Teacher Profile</Typography>
      <TextField label="First Name" defaultValue={userData.firstName} fullWidth margin="normal" />
      <TextField label="Last Name" defaultValue={userData.lastName} fullWidth margin="normal" />
      <TextField label="Phone Number" defaultValue={userData.phoneNumber} fullWidth margin="normal" />
      <Button variant="contained" color="primary" sx={{ mt: 2 }}>
        Save Changes
      </Button>
    </Box>
  );
};

export default EditProfileTeacher;
