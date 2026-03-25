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
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { useNavigate } from "react-router-dom";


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
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const navigate = useNavigate();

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

        if (item.interval === "monthly") {
          groupedPlans[item.planName].monthly = priceData;
        }

        if (item.interval === "yearly") {
          groupedPlans[item.planName].yearly = priceData;
        }
      });
      //console.log('groupedPlans ',groupedPlans);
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

  /* ================= CREATE SUBSCRIPTION ================= */
  const handleCreateSubscription = async () => {
    if (!selectedPlan) return;
    console.log('selectedPlan',selectedPlan);
    try {
      setSubscribing(true);

      await axios.post(`${API_BASE}/accounts`, {
        accountId,
        email,
      });

      const subscriptionRes = await axios.post(
        `${API_BASE}/subscriptions`,
        {
          accountId: accountId,
          priceId: selectedPlan.selectedPrice.priceId,
          cancelAtPeriodEnd: true,
          trialPeriodDays: 7,
          billingCycle: selectedPlan.billingType,
          planName: selectedPlan.title,
        }
      );

      const stripeSubscriptionId =
        subscriptionRes.data?.stripeSubscriptionId;

      if (!stripeSubscriptionId) {
        throw new Error("Subscription ID missing");
      }

      const setupIntentRes = await axios.get(
        `${API_BASE}/subscriptions/${stripeSubscriptionId}/setup-intent`
      );

      setClientSecret(setupIntentRes.data.setupIntentClientSecret);
      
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
                <Card
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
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
                        Extra Student:{" "}
                        <b>${selectedPrice.extraStudentPrice} / student</b>
                      </Typography>
                    )}
                  </CardContent>

                  <Button
                    fullWidth
                    variant="contained"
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
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: 1,
          },
        }}
      >
        <DialogTitle
          sx={{
            textAlign: "center",
            fontWeight: 700,
            fontSize: "1.4rem",
          }}
        >
          Confirm Subscription
        </DialogTitle>

        <DialogContent>
          {!clientSecret && selectedPlan && (
            <Card
              elevation={0}
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
                p: 2,
              }}
            >
              <Typography variant="h6" fontWeight={600} textAlign="center">
                {selectedPlan.title}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography color="text.secondary">Billing</Typography>
                <Typography fontWeight={600}>
                  {selectedPlan.billingType}
                </Typography>
              </Box>

              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography color="text.secondary">Price</Typography>
                <Typography fontWeight={600}>
                  ${selectedPlan.selectedPrice.price.toFixed(2)}
                </Typography>
              </Box>

              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography color="text.secondary">Max Students</Typography>
                <Typography fontWeight={600}>
                  {selectedPlan.selectedPrice.maxPerPlan}
                </Typography>
              </Box>

              {selectedPlan.selectedPrice.extraStudentPrice && (
                <Box display="flex" justifyContent="space-between">
                  <Typography color="text.secondary">
                    Extra Student
                  </Typography>
                  <Typography fontWeight={600}>
                    ${selectedPlan.selectedPrice.extraStudentPrice} / student
                  </Typography>
                </Box>
              )}
            </Card>
          )}

          {clientSecret && (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <StripeSetupForm
                clientSecret={clientSecret}
                onSuccess={() => {
                  setOpenModal(false);
                  setClientSecret(null);
                  setPaymentSuccess(true);
                  setTimeout(() => {
                    navigate("/teacher-dashboard");
                  }, 2000);
                }}
              />
            </Elements>
          )}
        </DialogContent>

        {!clientSecret && (
          <DialogActions
            sx={{
              px: 3,
              pb: 3,
              justifyContent: "space-between",
            }}
          >
            <Button onClick={() => setOpenModal(false)} color="inherit">
              Cancel
            </Button>

            <Button
              variant="contained"
              size="large"
              onClick={handleCreateSubscription}
              disabled={subscribing}
              sx={{ minWidth: 200 }}
            >
              {subscribing ? "Processing..." : "Confirm Subscription"}
            </Button>
          </DialogActions>
        )}
      </Dialog>
      <Dialog
        open={paymentSuccess}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            textAlign: "center",
            p: 3,
          },
        }}
      >
        <Box display="flex" justifyContent="center" mb={2}>
          <CheckCircleOutlineIcon
            sx={{ fontSize: 80, color: "success.main" }}
          />
        </Box>

        <Typography variant="h5" fontWeight={700}>
          Payment Successful!
        </Typography>

        <Typography color="text.secondary" mt={1}>
          Your subscription is now active.
        </Typography>

        <Button
          variant="contained"
          size="large"
          sx={{ mt: 3 }}
          onClick={() => navigate("/teacher-dashboard")}
          fullWidth
        >
          Go to Dashboard
        </Button>
      </Dialog>


    </Box>
  );
};

export default PricingPlans;
