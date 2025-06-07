import React, { useState } from "react";
import { Box, TextField, Button, Typography, Grid } from "@mui/material";
import { getAccessToken } from "../../../API/Auth";

const EditProfileTeacher = ({ userData, onClose }) => {
  const [formData, setFormData] = useState({
    firstName: userData.firstName || "",
    lastName: userData.lastName || "",
    phoneNumber: userData.phoneNumber || "",
  });

  const handleChange = (field) => (e) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleCancel = () => {
    // Reset to original data
    setFormData({
      firstName: userData.firstName || "",
      lastName: userData.lastName || "",
      phoneNumber: userData.phoneNumber || "",
    });
    if (onClose) onClose(); // Optional: Close modal if `onClose` is passed
  };

  const handleSave = async () => {
    const accessToken = getAccessToken();
    const teacherId = userData?.userId || userData?.id;

    if (!accessToken || !teacherId) {
      alert("Missing access token or teacher ID.");
      return;
    }

    const payload = {
      accountStatus: "CREATED",
      firstName: formData.firstName,
      lastName: formData.lastName,
      emailAddress: userData.emailAddress,
      phoneNumber: formData.phoneNumber,
      password: "string", // Required by API, even if not changing it
      gender: userData.gender || "Male",
      address: {
        streetName: userData?.address?.streetName || "N/A",
        city: userData?.address?.city || "N/A",
        state: userData?.address?.state || "N/A",
        zipCode: userData?.address?.zipCode || "00000",
      },
    };

    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (response.ok) {
        alert("Profile updated successfully!");
        if (onClose) onClose();
      } else {
        const errorData = await response.json();
        console.error("Error:", errorData);
        alert("Failed to update profile.");
      }
    } catch (error) {
      console.error("Update error:", error);
      alert("An error occurred while updating the profile.");
    }
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>Edit Teacher Profile</Typography>
      <TextField
        label="First Name"
        value={formData.firstName}
        onChange={handleChange("firstName")}
        fullWidth
        margin="normal"
      />
      <TextField
        label="Last Name"
        value={formData.lastName}
        onChange={handleChange("lastName")}
        fullWidth
        margin="normal"
      />
      <TextField
        label="Phone Number"
        value={formData.phoneNumber}
        onChange={handleChange("phoneNumber")}
        fullWidth
        margin="normal"
      />
      <Grid container spacing={2} sx={{ mt: 2 }}>
        <Grid item xs={6}>
          <Button fullWidth variant="outlined" color="secondary" onClick={handleCancel}>
            Cancel
          </Button>
        </Grid>
        <Grid item xs={6}>
          <Button fullWidth variant="contained" color="primary" onClick={handleSave}>
            Save Changes
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};

export default EditProfileTeacher;
