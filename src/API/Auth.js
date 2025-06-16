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

    // Save tokens and user info to sessionStorage
    sessionStorage.setItem('accessToken', accessToken);
    sessionStorage.setItem('refreshToken', refreshToken);
    sessionStorage.setItem('userRole', responseRole);
    sessionStorage.setItem('username', username);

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
  const userRole = sessionStorage.getItem('userRole');
  console.log('User role:', userRole);
  return userRole;
};

// Function to get the username
export const getUsername = () => {
  return sessionStorage.getItem('username');
};

// Function to get the access token
export const getAccessToken = () => {
  const accessToken = sessionStorage.getItem('accessToken') ||
  sessionStorage.getItem("accessToken");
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

// Function to logout
export const logout = (redirectToLogin = true) => {
  sessionStorage.removeItem('accessToken');
  sessionStorage.removeItem('refreshToken');
  sessionStorage.removeItem('userRole');
  sessionStorage.removeItem('username');
  sessionStorage.removeItem("rememberedEmail");
  sessionStorage.removeItem("rememberedPassword");
  sessionStorage.removeItem("rememberMe");
  sessionStorage.removeItem("accessToken");
  if (redirectToLogin) {
    window.location.href = '/teacher-login';
  }
};

export const adminlogout = (redirectToLogin = true) => {
  sessionStorage.removeItem('accessToken');
  sessionStorage.removeItem('refreshToken');
  sessionStorage.removeItem('userRole');
  sessionStorage.removeItem('username');

  if (redirectToLogin) {
    window.location.href = '/teacher-login';
  }
};

// Function to refresh the access token
export const refreshAccessToken = async () => {
  try {
    const refreshToken = sessionStorage.getItem('refreshToken');
    if (!refreshToken) throw new Error('No refresh token available');

    const response = await axios.post(`${API_BASE_URL}/refresh`, {
      refreshToken,
    });

    const { accessToken } = response.data;
    sessionStorage.setItem('accessToken', accessToken);
    sessionStorage.getItem('accessToken', accessToken);
    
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
