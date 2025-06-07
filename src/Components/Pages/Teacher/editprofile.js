import React, { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  CircularProgress,
  Grid,
} from "@mui/material";
import Swal from "sweetalert2";

const EditProfileTeacher = ({ onClose }) => {
  const userData = JSON.parse(localStorage.getItem("userData"));

  const teacherId = userData?.principal?.claims?.accountId;
  const accessToken = userData?.principal?.tokenValue;

  const [formData, setFormData] = useState({
    firstName: userData?.principal?.claims?.firstName || "",
    lastName: userData?.principal?.claims?.lastName || "",
    phoneNumber: userData?.principal?.claims?.phoneNumber || "",
    emailAddress: userData?.principal?.claims?.emailAddress || "",
    gender: userData?.principal?.claims?.gender || "",
    password: "", // required
    accountStatus: userData?.principal?.claims?.accountStatus || "ACTIVE",
    address: {
      streetName: "",
      city: "",
      state: "",
      zipCode: "",
    },
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddressChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      address: {
        ...prev.address,
        [field]: value,
      },
    }));
  };

  const handleSave = async () => {
    if (!teacherId || !accessToken) {
      Swal.fire("Error", "Missing teacherId or accessToken", "error");
      return;
    }

    const payload = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      phoneNumber: formData.phoneNumber,
      emailAddress: formData.emailAddress,
      gender: formData.gender || "OTHER",
      password: formData.password || "string",
      accountStatus: formData.accountStatus || "ACTIVE",
      address: {
        streetName: formData.address.streetName || "N/A",
        city: formData.address.city || "N/A",
        state: formData.address.state || "N/A",
        zipCode: formData.address.zipCode || "000000",
      },
    };

    console.log("📦 Payload to send:", payload);

    setLoading(true);
    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (response.ok) {
        Swal.fire({
          icon: "success",
          title: "Profile updated!",
          showConfirmButton: false,
          timer: 1500,
        }).then(() => {
          onClose();
        });
      } else {
        const error = await response.json();
        console.error("❌ API Error Response:", error);
        Swal.fire("Error", error.detail || "Update failed", "error");
      }
    } catch (error) {
      console.error("❌ Request Exception:", error);
      Swal.fire("Error", "Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Edit Teacher Profile
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField
            label="First Name"
            fullWidth
            value={formData.firstName}
            onChange={(e) => handleChange("firstName", e.target.value)}
            margin="normal"
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            label="Last Name"
            fullWidth
            value={formData.lastName}
            onChange={(e) => handleChange("lastName", e.target.value)}
            margin="normal"
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Email"
            fullWidth
            disabled
            value={formData.emailAddress}
            margin="normal"
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Phone Number"
            fullWidth
            value={formData.phoneNumber}
            onChange={(e) => handleChange("phoneNumber", e.target.value)}
            margin="normal"
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Gender"
            fullWidth
            value={formData.gender}
            onChange={(e) => handleChange("gender", e.target.value)}
            margin="normal"
          />
        </Grid>

        <Grid item xs={12}>
          <Typography variant="subtitle1">Address</Typography>
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Street"
            fullWidth
            value={formData.address.streetName}
            onChange={(e) => handleAddressChange("streetName", e.target.value)}
            margin="normal"
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            label="City"
            fullWidth
            value={formData.address.city}
            onChange={(e) => handleAddressChange("city", e.target.value)}
            margin="normal"
          />
        </Grid>
        <Grid item xs={12} sm={3}>
          <TextField
            label="State"
            fullWidth
            value={formData.address.state}
            onChange={(e) => handleAddressChange("state", e.target.value)}
            margin="normal"
          />
        </Grid>
        <Grid item xs={12} sm={3}>
          <TextField
            label="Zip Code"
            fullWidth
            value={formData.address.zipCode}
            onChange={(e) => handleAddressChange("zipCode", e.target.value)}
            margin="normal"
          />
        </Grid>
      </Grid>

      <Box display="flex" justifyContent="flex-end" gap={2} mt={3}>
        <Button variant="outlined" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSave}
          disabled={loading}
        >
          {loading ? <CircularProgress size={24} /> : "Save Changes"}
        </Button>
      </Box>
    </Box>
  );
};

export default EditProfileTeacher;
