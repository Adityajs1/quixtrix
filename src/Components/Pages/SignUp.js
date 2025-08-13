import React, { useState } from 'react';
import {
  TextField,
  Button,
  Typography,
  Box,
  Paper,
  MenuItem,
  Alert
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Signup() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    city: '',
    state: '',
    zipCode: '',
    emailAddress: '',
    password: '',
    confirmPassword: ''
  });
  const states = [
    "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware",
    "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky",
    "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi",
    "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico",
    "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania",
    "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont",
    "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"
  ];
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const navigate = useNavigate();

  const handleChange = (field) => (e) => {
    setFormData({ ...formData, [field]: e.target.value });
    setErrors({ ...errors, [field]: '' });
    setApiError('');
  };

  const validateForm = () => {
    let valid = true;
    const newErrors = {};

    if (!formData.firstName) newErrors.firstName = 'Please enter First Name';
    if (!formData.lastName) newErrors.lastName = 'Please enter Last Name';
    if (!formData.phoneNumber) {
      newErrors.phoneNumber = 'Please enter Mobile Number';
    } else if (!/^\d{10}$/.test(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Mobile Number must be 10 digits';
    }
    if (!formData.city) newErrors.city = 'Please enter City';
    if (!formData.state) newErrors.state = 'Please enter State';
    if (!formData.zipCode) newErrors.zipCode = 'Please enter Zip Code';
    if (!formData.emailAddress) newErrors.emailAddress = 'Please enter Email Address';
    if (!formData.password) newErrors.password = 'Please enter Password';
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please fill out Confirm Password';
    } else if (!formData.password) {
      newErrors.confirmPassword = 'Please fill out Password first';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Password and Confirm Password must match';
    }

    setErrors(newErrors);
    valid = Object.keys(newErrors).length === 0;
    return valid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      await axios.post('https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/signup', {
        ...formData,
        role: "TEACHER",
      });

      setFormData({
        firstName: '',
        lastName: '',
        phoneNumber: '',
        city: '',
        state: '',
        zipCode: '',
        emailAddress: '',
        password: '',
        confirmPassword: ''
      });

      navigate('/teacher-login');
    } catch (err) {
      setApiError(err?.response?.data?.message || 'Signup failed. Please try again.');
    }
    setLoading(false);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
      }}
    >
      <Paper elevation={3} sx={{ p: 10, width: '100%', maxWidth: 900, borderRadius: 2 }}>
        <Typography variant="h6" align="center" gutterBottom>
          Sign up for a Quixtrix Account
        </Typography>

        {apiError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {apiError}
          </Alert>
        )}


        <form onSubmit={handleSubmit}>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              label="First Name"
              fullWidth
              size="small"
              value={formData.firstName}
              onChange={handleChange('firstName')}
              error={!!errors.firstName}
              helperText={errors.firstName}
            />
            <TextField
              label="Last Name"
              fullWidth
              size="small"
              value={formData.lastName}
              onChange={handleChange('lastName')}
              error={!!errors.lastName}
              helperText={errors.lastName}
            />
          </Box>

          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              label="Mobile Number"
              fullWidth
              size="small"
              value={formData.phoneNumber}
              onChange={handleChange('phoneNumber')}
              error={!!errors.phoneNumber}
              helperText={errors.phoneNumber}
              inputProps={{ maxLength: 10 }}
            />
            <TextField
              label="City"
              fullWidth
              size="small"
              value={formData.city}
              onChange={handleChange('city')}
              error={!!errors.city}
              helperText={errors.city}
            />
            <TextField
              select
              label="State"
              fullWidth
              size="small"
              value={formData.state}
              onChange={handleChange('state')}
              error={!!errors.state}
              helperText={errors.state}
            >
              {states.map((state) => (
                <MenuItem key={state} value={state}>
                  {state}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Zip Code"
              fullWidth
              size="small"
              value={formData.zipCode}
              onChange={handleChange('zipCode')}
              error={!!errors.zipCode}
              helperText={errors.zipCode}
            />
          </Box>

          <TextField
            label="Email Address"
            fullWidth
            size="small"
            value={formData.emailAddress}
            onChange={handleChange('emailAddress')}
            error={!!errors.emailAddress}
            helperText={errors.emailAddress}
            sx={{ mb: 2 }}
          />

          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              label="Password"
              type="password"
              fullWidth
              size="small"
              value={formData.password}
              onChange={handleChange('password')}
              error={!!errors.password}
              helperText={errors.password}
            />
            <TextField
              label="Confirm Password"
              type="password"
              fullWidth
              size="small"
              value={formData.confirmPassword}
              onChange={handleChange('confirmPassword')}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword}
            />
          </Box>

          <Box sx={{ display: 'flex', gap: 2, mt: 4 }}>
            <Button variant="outlined" onClick={() => navigate('/teacher-login')} fullWidth>
              Cancel
            </Button>
            <Button type="submit" variant="contained" fullWidth sx={{ backgroundColor: '#006699' }}>
              Submit
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
}

export default Signup;