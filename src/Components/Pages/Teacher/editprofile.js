import React, { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
} from '@mui/material';

const EditProfile = ({ open, onClose, initialData }) => {
  const [formData, setFormData] = useState({
    accountStatus: '',
    firstName: '',
    lastName: '',
    emailAddress: '',
    phoneNumber: '',
    gender: '',
    personType: '',
    password: '',
    address: {
      streetName: '',
      city: '',
      state: '',
      zipCode: '',
    },
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name in formData.address) {
      setFormData((prevData) => ({
        ...prevData,
        address: {
          ...prevData.address,
          [name]: value,
        },
      }));
    } else {
      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };

  const handleUpdate = async () => {
    const userData = JSON.parse(localStorage.getItem('userData'));
    const teacherId = userData.accountId;
    const accessToken = userData.tokenValue;

    const payload = {
      accountStatus: formData.accountStatus,
      firstName: formData.firstName,
      lastName: formData.lastName,
      emailAddress: formData.emailAddress,
      phoneNumber: formData.phoneNumber,
      gender: formData.gender?.toUpperCase(),
      personType: formData.personType?.toUpperCase(),
      streetName: formData.address?.streetName,
      city: formData.address?.city,
      state: formData.address?.state,
      zipCode: formData.address?.zipCode,
    };

    if (formData.password?.trim()) {
      payload.password = formData.password;
    }

    console.log("Payload to send:", payload);

    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        }
      );

      const rawText = await response.text();
      console.log("📥 Raw response text:", rawText);

      if (!response.ok) {
        console.error("❌ API Error Response:", JSON.parse(rawText));
      } else {
        console.log("✅ Profile updated successfully");
        onClose(); // Close the modal
      }
    } catch (error) {
      console.error("❌ Network error:", error);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Edit Teacher Profile</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} mt={1}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="First Name"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Last Name"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Email"
              name="emailAddress"
              value={formData.emailAddress}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Phone Number"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              fullWidth
              placeholder="MALE / FEMALE"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Person Type"
              name="personType"
              value={formData.personType}
              onChange={handleChange}
              fullWidth
              placeholder="TEACHER"
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              fullWidth
              placeholder="Leave empty to keep unchanged"
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Street Name"
              name="streetName"
              value={formData.address.streetName}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={4}>
            <TextField
              label="City"
              name="city"
              value={formData.address.city}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={4}>
            <TextField
              label="State"
              name="state"
              value={formData.address.state}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
          <Grid item xs={4}>
            <TextField
              label="Zip Code"
              name="zipCode"
              value={formData.address.zipCode}
              onChange={handleChange}
              fullWidth
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" color="primary" onClick={handleUpdate}>
          Update
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditProfile;
