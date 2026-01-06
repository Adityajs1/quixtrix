import React, { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Switch,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  useMediaQuery,
  useTheme,
  CircularProgress,
} from "@mui/material";
import axios from "axios";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import StripeSetupForm from "../stripe/StripeSetupForm";

const stripePromise = loadStripe(
  process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY
);

const API_BASE =
  "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/billing";

const PricingPlans = () => {
  const [isYearly, setIsYearly] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(false);
  const [clientSecret, setClientSecret] = useState(null);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"));

  const accountId = Number(sessionStorage.getItem("teacherAccountId"));
  const email = sessionStorage.getItem("emailAddress");

  /* ================= FETCH PRICING ================= */
  useEffect(() => {
    fetchPricing();
  }, []);

  const fetchPricing = async () => {
    try {
      const res = await axios.get(`${API_BASE}/prices`);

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

        if (item.interval === "month") {
          groupedPlans[item.planName].monthly = priceData;
        }

        if (item.interval === "year") {
          groupedPlans[item.planName].yearly = priceData;
        }
      });

      setPlans(Object.values(groupedPlans));
    } catch (error) {
      console.error("Failed to fetch pricing", error);
    } finally {
      setLoading(false);
    }
  };

  /* ================= SUBSCRIBE CLICK ================= */
  const handleSubscribe = (plan) => {
    const selectedPrice = isYearly ? plan.yearly : plan.monthly;
    if (!selectedPrice) return;

    setSelectedPlan({
      ...plan,
      billingType: isYearly ? "Yearly" : "Monthly",
      selectedPrice,
    });

    setOpenModal(true);
  };

  /* ================= CREATE SUBSCRIPTION + SETUP INTENT ================= */
  const handleCreateSubscription = async () => {
    if (!selectedPlan) return;

    try {
      setSubscribing(true);

      // Create / Get Stripe Customer
      await axios.post(`${API_BASE}/accounts`, {
        accountId,
        email,
      });

      // Create Subscription
      const subscriptionRes = await axios.post(
        `${API_BASE}/subscriptions`,
        {
          accountId,
          priceId: selectedPlan.selectedPrice.priceId,
          cancelAtPeriodEnd: false,
          trialPeriodDays: 7,
        }
      );

      const stripeSubscriptionId =
        subscriptionRes.data?.stripeSubscriptionId;

      if (!stripeSubscriptionId) {
        throw new Error("Subscription ID missing");
      }

      // Create Setup Intent
      const setupIntentRes = await axios.get(
        `${API_BASE}/subscriptions/${stripeSubscriptionId}/setup-intent`
      );

      setClientSecret(setupIntentRes.data.setupIntentClientSecret);
      setOpenModal(false);
    } catch (error) {
      console.error("Subscription failed", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setSubscribing(false);
    }
  };

  /* ================= UI ================= */
  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: 1300,
        mx: "auto",
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 3, md: 6 },
        textAlign: "center",
      }}
    >
      <Typography
        variant={isMobile ? "h6" : isTablet ? "h5" : "h4"}
        fontWeight="bold"
        mb={3}
      >
        Choose Your Plan
      </Typography>

      <Box display="flex" justifyContent="center" alignItems="center" gap={1}>
        <Typography>Monthly</Typography>
        <Switch checked={isYearly} onChange={() => setIsYearly(!isYearly)} />
        <Typography>Yearly</Typography>
      </Box>

      {loading && <CircularProgress sx={{ mt: 4 }} />}

      <Grid container spacing={3} justifyContent="center" mt={2}>
        {!loading &&
          plans.map((plan, index) => {
            const selectedPrice = isYearly ? plan.yearly : plan.monthly;
            if (!selectedPrice) return null;

            return (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card sx={{ p: 3, borderRadius: 3 }}>
                  <CardContent>
                    <Typography variant="h6" fontWeight={600}>
                      {plan.title}
                    </Typography>

                    <Typography variant="h4" color="primary" mt={2}>
                      ${selectedPrice.price.toFixed(2)}
                      <Typography component="span" variant="caption">
                        /{isYearly ? "year" : "month"}
                      </Typography>
                    </Typography>

                    <Typography variant="body2" mt={2}>
                      Max Students: <b>{selectedPrice.maxPerPlan}</b>
                    </Typography>

                    {selectedPrice.extraStudentPrice && (
                      <Typography variant="body2" color="text.secondary">
                        Extra Student: <b>${selectedPrice.extraStudentPrice} / student</b>
                      </Typography>
                    )}
                  </CardContent>


                  <Button
                    fullWidth
                    variant="contained"
                    sx={{ mt: 2 }}
                    onClick={() => handleSubscribe(plan)}
                  >
                    Subscribe
                  </Button>
                </Card>
              </Grid>
            );
          })}
      </Grid>

      {/* ================= CONFIRM MODAL ================= */}
      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle textAlign="center" fontWeight="bold">
          Confirm Subscription
        </DialogTitle>

        <DialogContent sx={{ textAlign: "center" }}>
          {!clientSecret && selectedPlan && (
            <>
              <Typography variant="h6">{selectedPlan.title}</Typography>
              <Divider sx={{ my: 2 }} />
              <Typography>
                Billing: <b>{selectedPlan.billingType}</b>
              </Typography>
              <Typography mt={1}>
                Price:{" "}
                <b>
                  $
                  {selectedPlan.selectedPrice.price.toFixed(2)}
                </b>
              </Typography>
              <Typography mt={1}>
                Max Students:{" "}
                <b>{selectedPlan.selectedPrice.maxPerPlan}</b>
              </Typography>

              {selectedPlan.selectedPrice.extraStudentPrice && (
                <Typography mt={1}>
                  Extra Student Charge: $
                  <b>
                    {
                      selectedPlan.selectedPrice
                        .extraStudentPrice
                    }
                  </b>{" "}
                  / student
                </Typography>
              )}
            </>
          )}

          {clientSecret && (
            <Elements
              stripe={stripePromise}
              options={{ clientSecret }}
            >
              <StripeSetupForm
                clientSecret={clientSecret}
                onSuccess={() => {
                  alert("Card saved successfully!");
                  setOpenModal(false);
                  setClientSecret(null);
                }}
              />
            </Elements>
          )}
        </DialogContent>

        {!clientSecret && (
          <DialogActions sx={{ justifyContent: "center", pb: 3 }}>
            <Button onClick={() => setOpenModal(false)}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleCreateSubscription}
              disabled={subscribing}
            >
              {subscribing
                ? "Processing..."
                : "Confirm Subscription"}
            </Button>
          </DialogActions>
        )}
      </Dialog>
    </Box>
  );
};

export default PricingPlans;
