import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { getAccessToken } from "../API/Auth";

export const fetchPricing = createAsyncThunk(
  "billing/fetchPricing",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/billing/prices`
      );

      const activePrices = res.data.filter(
        (item) => item.active && item.interval
      );

      const groupedPlans = {};

      activePrices.forEach((item) => {
        if (!groupedPlans[item.planName]) {
          groupedPlans[item.planName] = {
            title: item.planName,
            monthly: null,
            yearly: null,
          };
        }

        const price = item.unitAmount / 100;

        const priceData = {
          price,
          priceId: item.priceId,
          maxPerPlan: Number(item.metadata?.maxPerPlan || 0),
          extraStudentPrice: item.metadata?.newAccount
            ? Number(item.metadata.newAccount)
            : null,
        };

        if (item.interval === "monthly") {
          groupedPlans[item.planName].monthly = priceData;
        }

        if (item.interval === "yearly") {
          groupedPlans[item.planName].yearly = priceData;
        }
      });

      return Object.values(groupedPlans);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const upgradePlan = createAsyncThunk(
  "billing/upgradePlan",
  async ({ subscriptionId, body }, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      const res = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/billing/subscriptions/${subscriptionId}/upgrade`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(body),
        }
      );

      if (!res.ok) throw new Error("Upgrade failed");
      return await res.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const cancelSubscription = createAsyncThunk(
  "billing/cancelSubscription",
  async (subscriptionId, { rejectWithValue }) => {
    const accessToken = getAccessToken();
    try {
      const res = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/billing/subscriptions/${subscriptionId}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!res.ok) throw new Error("Failed to cancel subscription");
      return await res.json();
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createSubscription = createAsyncThunk(
  "billing/createSubscription",
  async ({ accountId, email, subscriptionData }, { rejectWithValue }) => {
    try {
      // 1. Ensure billing account exists
      await axios.post(`https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/billing/accounts`, {
        accountId,
        email,
      });

      // 2. Create subscription
      const res = await axios.post(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/billing/subscriptions`,
        subscriptionData
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchSetupIntent = createAsyncThunk(
  "billing/fetchSetupIntent",
  async (stripeSubscriptionId, { rejectWithValue }) => {
    try {
      const res = await axios.get(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/billing/subscriptions/${stripeSubscriptionId}/setup-intent`
      );
      return res.data.setupIntentClientSecret;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  plans: [],
  loadingPlans: false,
  upgrading: false,
  subscribing: false,
  clientSecret: null,
  error: null,
};

const billingSlice = createSlice({
  name: "billing",
  initialState,
  reducers: {
    clearBillingStatus: (state) => {
      state.subscribing = false;
      state.clientSecret = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPricing.pending, (state) => {
        state.loadingPlans = true;
      })
      .addCase(fetchPricing.fulfilled, (state, action) => {
        state.loadingPlans = false;
        state.plans = action.payload;
      })
      .addCase(fetchPricing.rejected, (state, action) => {
        state.loadingPlans = false;
        state.error = action.payload;
      })
      .addCase(upgradePlan.pending, (state) => {
        state.upgrading = true;
      })
      .addCase(upgradePlan.fulfilled, (state) => {
        state.upgrading = false;
      })
      .addCase(upgradePlan.rejected, (state) => {
        state.upgrading = false;
      })
      .addCase(createSubscription.pending, (state) => {
        state.subscribing = true;
      })
      .addCase(createSubscription.fulfilled, (state) => {
        state.subscribing = false;
      })
      .addCase(createSubscription.rejected, (state, action) => {
        state.subscribing = false;
        state.error = action.payload;
      })
      .addCase(fetchSetupIntent.fulfilled, (state, action) => {
        state.clientSecret = action.payload;
      });
  },
});

export const { clearBillingStatus } = billingSlice.actions;

export const selectBillingData = (state) => state.billing;

export default billingSlice.reducer;
