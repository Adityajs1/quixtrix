import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { getAccessToken, handleSessionExpired } from "../API/Auth";
import { updateAuthProfile } from "./authSlice";

export const fetchProfile = createAsyncThunk(
  "profile/fetchProfile",
  async ({ role, teacherId }, { dispatch, rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      let url;
      let method = "GET";
      let body = null;

      if (role === "TEACHER") {
        url = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}`;
      } else {
        url = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/authenticate?token=${accessToken}`;
        method = "POST";
        body = { token: accessToken };
      }

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : null,
      });

      if (response.status === 401) {
        handleSessionExpired();
        return rejectWithValue("Session expired");
      }

      const data = await response.json();
      let userData = data;
      if (role !== "TEACHER" && data?.principal?.claims) {
        userData = data.principal.claims;
      }
      
      dispatch(updateAuthProfile(userData));
      return userData;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchSubscription = createAsyncThunk(
  "profile/fetchSubscription",
  async (teacherId, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/billing/subscriptions/${teacherId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch subscription");
      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchEligibility = createAsyncThunk(
  "profile/fetchEligibility",
  async (teacherId, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      const response = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/students/add-eligibility`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            accept: "application/json",
          },
        }
      );
      if (!response.ok) throw new Error("Failed to fetch eligibility");
      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updatePassword = createAsyncThunk(
  "profile/updatePassword",
  async (newPassword, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      const response = await fetch(
        "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/accounts/update-password",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ password: newPassword }),
        }
      );

      if (response.status === 401) {
        handleSessionExpired();
        return rejectWithValue("Session expired");
      }

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to update password");
      }

      return true;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  userData: {},
  subscriptionData: null,
  eligibilityData: null,
  loading: false,
  error: null,
};

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    clearProfile: (state) => {
      return initialState;
    },
    updateLocalSubscription: (state, action) => {
        if (state.subscriptionData) {
            state.subscriptionData.status = action.payload;
        }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.userData = action.payload;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchSubscription.fulfilled, (state, action) => {
        state.subscriptionData = action.payload;
      })
      .addCase(fetchEligibility.fulfilled, (state, action) => {
        state.eligibilityData = action.payload;
      });
  },
});

export const { clearProfile, updateLocalSubscription } = profileSlice.actions;

export const selectProfileData = (state) => state.profile;

export default profileSlice.reducer;
