import React, { useState } from 'react';
import { Box, TextField, Button, Typography, Paper } from '@mui/material';
import Swal from 'sweetalert2';
import {
  getAccessToken,
  isTokenExpired,
  refreshAccessToken,
  logout,
} from '../../../API/Auth'; // Import the utilities from the auth file

function CreateStudentForm() {
  const [formData, setFormData] = useState({});
  const [responseMessage, setResponseMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value || undefined, // Dynamically update form data, ignoring empty fields
    }));
  };

  const handleSubmit = async (e) => {
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      alert("Access token not found. Please log in again.");
      return;
    }
    e.preventDefault();

    const payload = {
      accountStatus: 'CREATED',
      firstName: formData.firstName,
      lastName: formData.lastName,
      emailAddress: formData.emailAddress,
      phoneNumber: formData.phoneNumber,
      password: formData.password,
      gender: formData.gender,
      personType: 'student', // Added 'personType' field
      address: {
        streetName: formData.street, // Ensure this matches the API documentation
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
      },
      teacherId: formData.teacherId ? parseInt(formData.teacherId, 10) : undefined,
      gradeLevel: formData.gradeLevel ? parseInt(formData.gradeLevel, 10) : undefined,
    };

    // Log the payload for debugging
    console.log('Payload Sent:', JSON.stringify(payload, null, 2));

    try {
      let accessToken = getAccessToken();
      console.log('Retrieved Access Token:', accessToken);

      if (isTokenExpired(accessToken)) {
        console.log('Access token is expired. Refreshing...');
        try {
          accessToken = await refreshAccessToken();
          console.log('Refreshed Access Token:', accessToken);
        } catch (error) {
          console.error('Failed to refresh access token:', error);
          Swal.fire({
            title: 'Session Expired',
            text: 'Your session has expired. Please log in again.',
            icon: 'warning',
            confirmButtonText: 'OK',
          }).then(() => {
            logout();
          });
          return;
        }
      }

      console.log('Access Token:', accessToken);

      const apiEndpoint = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${localStorage.getItem("teacherAccountId")}/students`;
      console.log('API Endpoint:', apiEndpoint);

      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`, // Use application-id as per API documentation
        },
        body: JSON.stringify(payload),
      });

    //   console.log('Response :', response);
      console.log('Response Headers:', response.headers);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Error Response Body:', errorData);
        Swal.fire({
          title: 'Error',
          text: errorData.detail || errorData.message || 'Failed to create student.',
          icon: 'error',
          confirmButtonText: 'Close',
        });
        return;
      }

      const responseData = await response.json();
      console.log('Successful Response Data:', responseData);
    //   localStorage.setItem('studentAccountId', responseData?.studentId || '');
    //   console.log("localStorage studentAccountId",  localStorage.getItem('studentAccountId' ))

      Swal.fire({
        title: 'Success!',
        text: 'Student created successfully!',
        icon: 'success',
        confirmButtonText: 'OK',
      });

      setFormData({}); // Clear the form after successful submission
      setResponseMessage('');
    } catch (error) {
      console.error('Unexpected Error:', error);
      Swal.fire({
        title: 'Error',
        text: error.message || 'An unexpected error occurred.',
        icon: 'error',
        confirmButtonText: 'Close',
      });
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          Create Student
        </Typography>
        <form onSubmit={handleSubmit}>
          {/* First Name and Last Name */}
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              label="First Name"
              name="firstName"
              value={formData.firstName || ''}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              label="Last Name"
              name="lastName"
              value={formData.lastName || ''}
              onChange={handleChange}
              fullWidth
            />
          </Box>

          {/* Phone Number and Email */}
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              label="Phone Number"
              name="phoneNumber"
              value={formData.phoneNumber || ''}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              label="Email Address"
              name="emailAddress"
              value={formData.emailAddress || ''}
              onChange={handleChange}
              fullWidth
              autoComplete="off" // Prevent autofill
            />
          </Box>

          {/* Password and Gender */}
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              label="Password"
              name="password"
              type="password"
              value={formData.password || ''}
              onChange={handleChange}
              fullWidth
              autoComplete="off" // Prevent autofill
            />
            <TextField
              label="Gender"
              name="gender"
              value={formData.gender || ''}
              onChange={handleChange}
              fullWidth
            />
          </Box>

          {/* Street, City, State, and Zip Code */}
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              label="Street"
              name="street"
              value={formData.street || ''}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              label="City"
              name="city"
              value={formData.city || ''}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              label="State"
              name="state"
              value={formData.state || ''}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              label="Zip Code"
              name="zipCode"
              value={formData.zipCode || ''}
              onChange={handleChange}
              fullWidth
            />
          </Box>

          {/* Teacher ID and Grade Level */}
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              label="Teacher ID"
              name="teacherId"
              value={formData.teacherId || localStorage.getItem("teacherAccountId") || ''}
              onChange={handleChange}
              fullWidth
              disabled
            />
            <TextField
              label="Grade Level"
              name="gradeLevel"
              value={formData.gradeLevel || ''}
              onChange={handleChange}
              fullWidth
            />
          </Box>

          <Button type="submit" variant="contained" color="primary" sx={{ mt: 2 }}>
            Submit
          </Button>
        </form>
        {responseMessage && (
          <Typography variant="body1" sx={{ mt: 2 }}>
            {responseMessage}
          </Typography>
        )}
      </Paper>
    </Box>
  );
}

export default CreateStudentForm;