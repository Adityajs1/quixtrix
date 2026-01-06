import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  CircularProgress,
} from "@mui/material";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import Swal from "sweetalert2";
import { useState } from "react";

const CardSetupModal = ({ open, onClose }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!stripe || !elements) return;

    setLoading(true);

    const { error } = await stripe.confirmCardSetup({
      elements,
      confirmParams: {
        return_url: window.location.origin + "/teacher-dashboard",
      },
      redirect: "if_required",
    });

    setLoading(false);

    if (error) {
      Swal.fire("Error", error.message, "error");
    } else {
      Swal.fire("Success", "Card saved successfully", "success");
      onClose();
      window.location.reload();
    }
  };

  return (
    <Dialog open={open} maxWidth="sm" fullWidth>
      <DialogTitle>Add Card</DialogTitle>

      <DialogContent>
        <Box mt={2}>
          <CardElement />
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={!stripe || loading}
        >
          {loading ? <CircularProgress size={22} /> : "Confirm"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CardSetupModal;
