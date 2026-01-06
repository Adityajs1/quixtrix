import React, { useState } from "react";
import {
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { Button, Box, CircularProgress, Typography } from "@mui/material";

const StripeSetupForm = ({ onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    setLoading(true);
    setError(null);

    const result = await stripe.confirmSetup({
      elements,
      redirect: "if_required",
    });

    if (result.error) {
      setError(result.error.message);
      setLoading(false);
      return;
    }

    onSuccess();
    setLoading(false);
  };

  return (
    <Box component="form" onSubmit={handleSubmit} mt={3}>
      <PaymentElement />

      {error && (
        <Typography color="error" mt={2}>
          {error}
        </Typography>
      )}

      <Button
        type="submit"
        fullWidth
        variant="contained"
        sx={{ mt: 3 }}
        disabled={!stripe || loading}
      >
        {loading ? <CircularProgress size={24} /> : "Save Card"}
      </Button>
    </Box>
  );
};

export default StripeSetupForm;
