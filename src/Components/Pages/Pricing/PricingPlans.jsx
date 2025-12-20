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

const PricingPlans = () => {
  const [isYearly, setIsYearly] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"));

  /* ---------------- FETCH PRICING ---------------- */
  useEffect(() => {
    fetchPricing();
  }, []);

  const fetchPricing = async () => {
    try {
      const res = await axios.get(
        "https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/billing/prices"
      );

      // Only active prices
      const activePrices = res.data.filter(item => item.active);

      // Group by planName
      const groupedPlans = {};

      activePrices.forEach(item => {
        if (!groupedPlans[item.planName]) {
          groupedPlans[item.planName] = {
            title: item.planName,
            monthly: null,
            yearly: null,
          };
        }

        const price = item.unitAmount / 100;

        if (item.interval === "month") {
          groupedPlans[item.planName].monthly = {
            price,
            priceId: item.priceId,
          };
        }

        if (item.interval === "year") {
          groupedPlans[item.planName].yearly = {
            price,
            priceId: item.priceId,
          };
        }
      });

      setPlans(Object.values(groupedPlans));
    } catch (error) {
      console.error("Failed to fetch pricing", error);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- SUBSCRIBE HANDLER ---------------- */
  const handleSubscribe = (plan) => {
    const selectedPrice = isYearly ? plan.yearly : plan.monthly;

    setSelectedPlan({
      ...plan,
      billingType: isYearly ? "Yearly" : "Monthly",
      selectedPrice,
    });

    setOpenModal(true);
  };

  /* ---------------- UI ---------------- */
  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: "1300px",
        mx: "auto",
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 2, sm: 4, md: 6 },
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* Heading */}
      <Typography
        variant={isMobile ? "h6" : isTablet ? "h5" : "h4"}
        textAlign="center"
        fontWeight="bold"
        mb={{ xs: 2, sm: 3, md: 4 }}
      >
        Choose Your Plan
      </Typography>

      {/* Monthly / Yearly Toggle */}
      <Box display="flex" alignItems="center" gap={1} mb={{ xs: 3, sm: 4 }}>
        <Typography variant="body2">Monthly</Typography>
        <Switch checked={isYearly} onChange={() => setIsYearly(!isYearly)} />
        <Typography variant="body2">Yearly</Typography>
      </Box>

      {/* Loader */}
      {loading && <CircularProgress />}

      {/* Pricing Cards */}
      <Grid
        container
        spacing={{ xs: 2, sm: 3, md: 4 }}
        justifyContent="center"
        sx={{ width: "100%" }}
      >
        {!loading &&
          plans.map((plan, index) => {
            const selectedPrice = isYearly ? plan.yearly : plan.monthly;
            if (!selectedPrice) return null;

            return (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card
                  sx={{
                    borderRadius: 3,
                    maxWidth: 330,
                    mx: "auto",
                    minHeight: { sm: 260, md: 290 },
                    textAlign: "center",
                    boxShadow: "0px 3px 10px rgba(0,0,0,0.1)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    p: { xs: 2, sm: 2.5, md: 3 },
                  }}
                >
                  <CardContent>
                    <Typography
                      variant={isMobile ? "body1" : "h6"}
                      fontWeight={600}
                    >
                      {plan.title}
                    </Typography>

                    <Box mt={1}>
                      <Typography
                        component="span"
                        variant={isMobile ? "h6" : "h5"}
                        color="primary"
                        fontWeight="bold"
                      >
                        ${selectedPrice.price.toFixed(2)}
                      </Typography>
                      <Typography
                        component="span"
                        variant="caption"
                        color="text.secondary"
                      >
                        /{isYearly ? "year" : "month"}
                      </Typography>
                    </Box>
                  </CardContent>

                  <Button
                    variant="contained"
                    fullWidth
                    sx={{
                      textTransform: "none",
                      borderRadius: 2,
                      fontSize: { xs: "0.75rem", sm: "0.85rem", md: "0.9rem" },
                      py: 1.2,
                    }}
                    onClick={() => handleSubscribe(plan)}
                  >
                    Subscribe
                  </Button>
                </Card>
              </Grid>
            );
          })}
      </Grid>

      {/* Subscription Modal */}
      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle fontWeight="bold" textAlign="center">
          Confirm Subscription
        </DialogTitle>

        <DialogContent sx={{ textAlign: "center", py: 3 }}>
          {selectedPlan && (
            <>
              <Typography variant="h6">{selectedPlan.title}</Typography>
              <Divider sx={{ my: 2 }} />
              <Typography>
                Billing: <b>{selectedPlan.billingType}</b>
              </Typography>
              <Typography mt={1}>
                Price:{" "}
                <b>${selectedPlan.selectedPrice.price.toFixed(2)}</b>
              </Typography>
            </>
          )}
        </DialogContent>

        <DialogActions sx={{ justifyContent: "center", pb: 2 }}>
          <Button onClick={() => setOpenModal(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              alert("Subscribed!");
              setOpenModal(false);
            }}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PricingPlans;
