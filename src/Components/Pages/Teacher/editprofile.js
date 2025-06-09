import React, { useState, useEffect } from "react";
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
    firstName: "",
    lastName: "",
    phoneNumber: "",
    emailAddress: "",
    gender: "",
    accountStatus: "ACTIVE",
    address: {
      streetName: "",
      city: "",
      state: "",
      zipCode: "",
    },
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchTeacherData = async () => {
      if (!teacherId || !accessToken) {
        Swal.fire("Error", "Missing teacherId or token", "error");
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch teacher data");
        }

        const data = await response.json();

        setFormData({
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          phoneNumber: data.phoneNumber || "",
          emailAddress: data.emailAddress || "",
          gender: data.gender || "",
          accountStatus: data.accountStatus || "ACTIVE",
          address: {
            streetName: data.address?.streetName || "",
            city: data.address?.city || "",
            state: data.address?.state || "",
            zipCode: data.address?.zipCode || "",
          },
        });
      } catch (err) {
        Swal.fire("Error", "Failed to fetch teacher data", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchTeacherData();
  }, [teacherId, accessToken]);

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
      Swal.fire("Error", "Missing teacherId or token", "error");
      return;
    }

    const payload = {
      accountStatus: formData.accountStatus,
      firstName: formData.firstName,
      lastName: formData.lastName,
      emailAddress: formData.emailAddress,
      phoneNumber: formData.phoneNumber,
      gender: formData.gender,
      personType: "teacher", 
      address: {
        streetName: formData.address.streetName,
        city: formData.address.city,
        state: formData.address.state,
        zipCode: formData.address.zipCode,
      },
    };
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

      const raw = await response.text();

      if (response.ok) {
        Swal.fire("Success", "Profile updated", "success");
        onClose();
      } else {
        Swal.fire("Error", "Update failed", "error");
      }
    } catch (err) {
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

      {loading ? (
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress />
        </Box>
      ) : (
        <>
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
                value={formData.emailAddress}
                onChange={(e) => handleChange("emailAddress", e.target.value)}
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
                onChange={(e) =>
                  handleAddressChange("streetName", e.target.value)
                }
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
              Save Changes
            </Button>
          </Box>
        </>
      )}
    </Box>
  );
};

export default EditProfileTeacher;
