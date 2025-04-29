import axios from 'axios';

// API endpoint base URL (centralized for easy updates)
const API_BASE_URL = 'https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts';

// API endpoint for login
export const login = async (email, password, role) => {
  try {
    
    const response = await axios.post(`${API_BASE_URL}/login`, {
      emailAddress: email,
      password: password,
      role: role,  // Include role in the request
    });
console.log("it is my auth file ",response)
    const { accessToken, refreshToken, role: responseRole, username } = response.data;

    // Save tokens and user info to localStorage
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('userRole', responseRole); // Save role separately
    localStorage.setItem('username', username); // Save username separately

    return response.data; // Returns login data including tokens and role
  } catch (error) {
    console.error('Login Error:', error.response?.data || error.message);
    throw new Error(
      error.response?.data?.message ||
      'The Username, Password, or Role you have entered is incorrect. Please try again.'
    );
  }
};

// Function to get the user role
export const getUserRole = () => {
  const userRole = localStorage.getItem('userRole');
  console.log('User role:', userRole);
  return userRole; // Return user role if available, otherwise null
};

// Function to get the username
export const getUsername = () => {
  return localStorage.getItem('username'); // Return username if available, otherwise null
};

// Function to get the access token
export const getAccessToken = () => {
  const accessToken =  localStorage.getItem('accessToken');
  console.log("accessToken",accessToken);
  return accessToken;
};

// Function to check if the token is expired
export const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1])); // Decode JWT payload
    const currentTime = Math.floor(Date.now() / 1000); // Current time in seconds
    return payload.exp < currentTime; // Compare expiration time with the current time
  } catch (error) {
    console.error('Invalid Token:', error);
    return true; // Treat invalid tokens as expired
  }
};

// Function to logout
export const logout = (redirectToLogin = true) => {
  // Clear all stored tokens and user data
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('userRole');
  localStorage.removeItem('username');

  // Optionally redirect to the login page
  if (redirectToLogin) {
    window.location.href = '/login';
  }
};

// Function to refresh the access token
export const refreshAccessToken = async () => {
  try {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) throw new Error('No refresh token available');

    const response = await axios.post(`${API_BASE_URL}/refresh`, {
      refreshToken,
    });

    const { accessToken } = response.data;

    // Update access token in localStorage
    localStorage.setItem('accessToken', accessToken);

    return accessToken;
  } catch (error) {
    console.error('Token Refresh Error:', error.response?.data || error.message);
    logout(); // Logout if refresh fails
    throw new Error(
      error.response?.data?.message || 'Session expired. Please log in again.'
    );
  }
};
