import axios from 'axios';

// API endpoint base URL (centralized for easy updates)
const API_BASE_URL = 'https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts';

// API endpoint for login
/*export const login = async (email, password, role) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/login`, {
      emailAddress: email,
      password: password,
      role: role,
    });
    console.log("it is my auth file ", response);

    const { accessToken, refreshToken, role: responseRole, username } = response.data;

    // Save tokens and user info to localStorage
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('userRole', responseRole);
    localStorage.setItem('username', username);

    return response.data;
  } catch (error) {
    console.error('Login Error:', error.response?.data || error.message);
    throw new Error(
      error.response?.data?.message ||
      'The Username, Password, or Role you have entered is incorrect. Please try again.'
    );
  }
};*/

// Function to get the user role
export const getUserRole = () => {
  const userRole = localStorage.getItem('userRole');
  console.log('User role:', userRole);
  return userRole;
};

// Function to get the username
export const getUsername = () => {
  return localStorage.getItem('username');
};

// Function to get the access token
export const getAccessToken = () => {
  const accessToken = localStorage.getItem('accessToken');
  console.log("accessToken", accessToken);
  return accessToken;
};

// Function to check if the token is expired
export const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Math.floor(Date.now() / 1000);
    return payload.exp < currentTime;
  } catch (error) {
    console.error('Invalid Token:', error);
    return true;
  }
};

export const logout = (redirectToLogin = true) => {
  // 🔐 Get remembered credentials before removing anything
  const rememberedEmail = localStorage.getItem("rememberedEmail");
  const rememberedPassword = localStorage.getItem("rememberedPassword");

  // 🔄 Clear all data
  localStorage.clear();

  // ✅ Restore remembered credentials (if they existed)
  if (rememberedEmail && rememberedPassword) {
    localStorage.setItem("rememberedEmail", rememberedEmail);
    localStorage.setItem("rememberedPassword", rememberedPassword);
  }

  if (redirectToLogin) {
    window.location.href = '/';
  }
};

// Function to logout for admin
export const adminlogout = (redirectToLogin = true) => {
  const rememberedEmail = localStorage.getItem("rememberedEmail");
  const rememberedPassword = localStorage.getItem("rememberedPassword");

  localStorage.clear();

  if (rememberedEmail && rememberedPassword) {
    localStorage.setItem("rememberedEmail", rememberedEmail);
    localStorage.setItem("rememberedPassword", rememberedPassword);
  }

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
    localStorage.setItem('accessToken', accessToken);
    return accessToken;
  } catch (error) {
    console.error('Token Refresh Error:', error.response?.data || error.message);
    logout();
    throw new Error(
      error.response?.data?.message || 'Session expired. Please log in again.'
    );
  }
};



// ✅ Axios Response Interceptor for handling token expiration
axios.interceptors.response.use(
  (response) => {
    // If response is OK, just return it
    return response;
  },
  (error) => {
    // If the server responds with 401 Unauthorized
    if (error.response && error.response.status === 401) {
      alert('Your session has expired. Please log in again.');
      logout(); // Clear data and redirect
    }

    return Promise.reject(error); // Forward the error
  }
);
