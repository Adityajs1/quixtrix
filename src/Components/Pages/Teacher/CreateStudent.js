import React, { useState } from 'react';
import {
  Box, TextField, Button, Typography, Paper,
  FormControl, InputLabel, Select, MenuItem, FormHelperText
} from '@mui/material';
import Swal from 'sweetalert2';
import {
  getAccessToken,
  isTokenExpired,
  refreshAccessToken,
  logout,
  handleSessionExpired,
} from '../../../API/Auth';
import { useNavigate } from 'react-router-dom';

function CreateStudentForm() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [responseMessage, setResponseMessage] = useState('');

  const usStates = [
    "Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut",
    "Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa",
    "Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan",
    "Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada",
    "New Hampshire","New Jersey","New Mexico","New York","North Carolina",
    "North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island",
    "South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont",
    "Virginia","Washington","West Virginia","Wisconsin","Wyoming"
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  /* ---------------- VALIDATION ---------------- */
  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName) newErrors.firstName = 'First name is required';
    if (!formData.lastName) newErrors.lastName = 'Last name is required';

    if (!formData.emailAddress) {
      newErrors.emailAddress = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emailAddress)) {
      newErrors.emailAddress = 'Invalid email format';
    }

    if (!formData.phoneNumber) {
      newErrors.phoneNumber = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Enter valid 10-digit phone number';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Minimum 6 characters required';
    }

    if (!formData.gender) newErrors.gender = 'Gender is required';
    if (!formData.street) newErrors.street = 'Street is required';
    if (!formData.city) newErrors.city = 'City is required';
    if (!formData.state) newErrors.state = 'State is required';

    if (!formData.zipCode) {
      newErrors.zipCode = 'Zip code is required';
    } else if (!/^\d{5}$/.test(formData.zipCode)) {
      newErrors.zipCode = 'Invalid zip code';
    }

    if (!formData.gradeLevel) newErrors.gradeLevel = 'Grade level is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      accountStatus: 'CREATED',
      firstName: formData.firstName,
      lastName: formData.lastName,
      emailAddress: formData.emailAddress,
      phoneNumber: formData.phoneNumber,
      password: formData.password,
      gender: formData.gender,
      personType: 'student',
      address: {
        streetName: formData.street,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
      },
      teacherId: parseInt(sessionStorage.getItem("teacherAccountId"), 10),
      gradeLevel: parseInt(formData.gradeLevel, 10),
    };

    try {
      let accessToken = getAccessToken();

      if (isTokenExpired(accessToken)) {
        accessToken = await refreshAccessToken();
      }

      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${sessionStorage.getItem("teacherAccountId")}/students`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (response.status === 401) {
        handleSessionExpired();
        return;
      }

      if (!response.ok) {
        const errorData = await response.json();
        Swal.fire('Error', errorData.message || 'Failed to create student', 'error');
        return;
      }

      Swal.fire('Success', 'Student created successfully!', 'success');
      setFormData({});
      setErrors({});
    } catch (error) {
      Swal.fire('Error', error.message, 'error');
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5">Add Student</Typography>

        <form onSubmit={handleSubmit}>
          {/* Names */}
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              label="First Name"
              name="firstName"
              value={formData.firstName || ''}
              onChange={handleChange}
              error={!!errors.firstName}
              helperText={errors.firstName}
              fullWidth
            />
            <TextField
              label="Last Name"
              name="lastName"
              value={formData.lastName || ''}
              onChange={handleChange}
              error={!!errors.lastName}
              helperText={errors.lastName}
              fullWidth
            />
          </Box>

          {/* Phone + Email */}
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              label="Phone Number"
              name="phoneNumber"
              value={formData.phoneNumber || ''}
              onChange={handleChange}
              error={!!errors.phoneNumber}
              helperText={errors.phoneNumber}
              fullWidth
            />
            <TextField
              label="Email Address"
              name="emailAddress"
              value={formData.emailAddress || ''}
              onChange={handleChange}
              error={!!errors.emailAddress}
              helperText={errors.emailAddress}
              fullWidth
            />
          </Box>

          {/* Password + Gender */}
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              label="Password"
              type="password"
              name="password"
              value={formData.password || ''}
              onChange={handleChange}
              error={!!errors.password}
              helperText={errors.password}
              fullWidth
            />
            <FormControl fullWidth error={!!errors.gender}>
              <InputLabel>Gender</InputLabel>
              <Select name="gender" value={formData.gender || ''} onChange={handleChange}>
                <MenuItem value="">Select</MenuItem>
                <MenuItem value="Male">Male</MenuItem>
                <MenuItem value="Female">Female</MenuItem>
              </Select>
              <FormHelperText>{errors.gender}</FormHelperText>
            </FormControl>
          </Box>

          {/* Address */}
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField label="Street" name="street" value={formData.street || ''}
              onChange={handleChange} error={!!errors.street} helperText={errors.street} fullWidth />
            <TextField label="City" name="city" value={formData.city || ''}
              onChange={handleChange} error={!!errors.city} helperText={errors.city} fullWidth />
            <FormControl fullWidth error={!!errors.state}>
              <InputLabel>State</InputLabel>
              <Select name="state" value={formData.state || ''} onChange={handleChange}>
                <MenuItem value="">Select</MenuItem>
                {usStates.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
              <FormHelperText>{errors.state}</FormHelperText>
            </FormControl>
            <TextField label="Zip Code" name="zipCode" value={formData.zipCode || ''}
              onChange={handleChange} error={!!errors.zipCode} helperText={errors.zipCode} fullWidth />
          </Box>

          {/* Grade */}
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              label="Teacher ID"
              value={sessionStorage.getItem("teacherAccountId")}
              disabled
              fullWidth
            />
            <FormControl fullWidth error={!!errors.gradeLevel}>
              <InputLabel>Grade Level</InputLabel>
              <Select name="gradeLevel" value={formData.gradeLevel || ''} onChange={handleChange}>
                <MenuItem value="">Select</MenuItem>
                {[...Array(11)].map((_, i) => (
                  <MenuItem key={i} value={i + 2}>{i + 2}</MenuItem>
                ))}
              </Select>
              <FormHelperText>{errors.gradeLevel}</FormHelperText>
            </FormControl>
          </Box>

          <Button variant="outlined" onClick={() => navigate(-1)} sx={{ mr: 2 }}>
            Back
          </Button>
          <Button type="submit" variant="contained">
            Submit
          </Button>
        </form>
      </Paper>
    </Box>
  );
}

export default CreateStudentForm;
