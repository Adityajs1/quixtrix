import axios from 'axios';
import Swal from 'sweetalert2';
import { store } from '../store/store';
import { clearAuthSession, setAuthSession } from '../store/authSlice';

// API endpoint base URL (centralized for easy updates)
const API_BASE_URL = 'https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts';

// ========== GETTERS ==========

export const getAccessToken = () => {
  return store.getState().auth.accessToken || sessionStorage.getItem('accessToken');
};

export const getRefreshToken = () => {
  return store.getState().auth.refreshToken || sessionStorage.getItem('refreshToken');
};

export const getUserRole = () => {
  return store.getState().auth.userRole || sessionStorage.getItem('userRole');
};

export const getUsername = () => {
  return store.getState().auth.username || sessionStorage.getItem('username');
};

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

// ========== LOGOUT ==========

export const logout = (redirectToLogin = true) => {
  const keys = [
    'accessToken', 'refreshToken', 'userRole',
    'username', 'rememberedEmail', 'rememberedPassword', 'rememberMe'
  ];
  keys.forEach((key) => sessionStorage.removeItem(key));
  store.dispatch(clearAuthSession());

if (redirectToLogin) {
    handleSessionExpired()
}

};

export const adminlogout = (redirectToLogin = true) => {
  sessionStorage.removeItem('accessToken');
  sessionStorage.removeItem('refreshToken');
  sessionStorage.removeItem('userRole');
  sessionStorage.removeItem('username');
  store.dispatch(clearAuthSession());

  if (redirectToLogin) {
    window.location.href = '/teacher-login';
  }
};

// ========== TOKEN REFRESH ==========

export const refreshAccessToken = async () => {
  try {
    const refreshToken = getRefreshToken();
    if (!refreshToken) throw new Error('No refresh token available');

    const response = await axios.post(`${API_BASE_URL}/refresh`, {
      refreshToken,
    });

    const { accessToken } = response.data;
    store.dispatch(setAuthSession({ accessToken }));

    return accessToken;
  } catch (error) {
    console.error('Token Refresh Error:', error.response?.data || error.message);
    logout();
    throw new Error(
      error.response?.data?.message || 'Session expired. Please log in again.'
    );
  }
};

// ========== INTERCEPTORS ==========

// ✅ Attach token to all outgoing requests
axios.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers['Authorization'] = 'Bearer ' + token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Response interceptor for auto token refresh
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers['Authorization'] = 'Bearer ' + token;
          return axios(originalRequest);
        }).catch(err => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const newAccessToken = await refreshAccessToken();
        axios.defaults.headers.common['Authorization'] = 'Bearer ' + newAccessToken;
        originalRequest.headers['Authorization'] = 'Bearer ' + newAccessToken;
        processQueue(null, newAccessToken);
        return axios(originalRequest);
      } catch (err) {
        processQueue(err, null);
        logout(); // fallback logout
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }
    
    return Promise.reject(error);
  }
);
export const handleSessionExpired = (redirectUrl = "/") => {
  Swal.fire({
    title: "Session Expired",
    text: "You will be redirected to the login page.",
    icon: "warning",
    confirmButtonText: "OK",
    confirmButtonColor: "#3085d6",
    allowOutsideClick: false,
  }).then((result) => {
    if (result.isConfirmed) {
      if(sessionStorage.userRole === 'TEACHER')
      {
        sessionStorage.clear();
        window.location.href = "/teacher-login";
      }
      else if(sessionStorage.userRole === 'STUDENT')
      {
        sessionStorage.clear();
        window.location.href = "/student-login";
      }
      else
      {
        sessionStorage.clear();
        window.location.href = "/login";
      }
    }
  });
};
