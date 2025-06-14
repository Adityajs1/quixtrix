import React, { useState, useEffect } from "react";
import {
  Box, TextField, Button, Typography, CircularProgress, FormControl,
  InputLabel, Select, MenuItem, Grid
} from "@mui/material";
import Swal from "sweetalert2";

const EditProfileTeacher = ({ onClose }) => {
  const teacherId = localStorage.getItem("teacherAccountId");
  const accessToken = JSON.parse(localStorage.getItem("userData"))?.principal?.tokenValue;

  const [formData, setFormData] = useState({
    firstName: localStorage.getItem("firstName") || "",
    lastName: localStorage.getItem("lastName") || "",
    phoneNumber: localStorage.getItem("phoneNumber") || "",
    address: { streetName: "", city: "", state: "", zipCode: "" }
  });

  const usStates = ["Alabama", "Alaska", "Arizona", "California", "Texas"];
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchTeacherData = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        const data = await res.json();
        setFormData({
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          phoneNumber: data.phoneNumber || "",
          address: {
            streetName: data.address?.streetName || "",
            city: data.address?.city || "",
            state: data.address?.state || "",
            zipCode: data.address?.zipCode || "",
          }
        });
      } catch (err) {
        Swal.fire("Error", "Failed to fetch data", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchTeacherData();
  }, [teacherId, accessToken]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    localStorage.setItem(field, value);
    window.dispatchEvent(new Event("storage"));

  };

  const handleAddressChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      address: { ...prev.address, [field]: value }
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            firstName: formData.firstName,
            lastName: formData.lastName,
            phoneNumber: formData.phoneNumber,
            personType: "teacher",
            address: formData.address
          })
        }
      );
      if (res.ok) {
        const getRes = await fetch(
        `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const updatedData = await getRes.json();


      localStorage.setItem("firstName", updatedData.firstName || "");
      localStorage.setItem("lastName", updatedData.lastName || "");
      localStorage.setItem("phoneNumber", updatedData.phoneNumber || "");
        Swal.fire("Success", "Profile updated", "success");
        onClose();
      } else {
        Swal.fire("Error", "Update failed", "error");
      }
    } catch (err) {
      Swal.fire("Error", "Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: '800px', margin: '0 auto' }}>
  <Typography variant="h6">Edit Teacher Profile</Typography>
  {loading ? (
    <Box textAlign="center" mt={3}><CircularProgress /></Box>
  ) : (
    <Grid container spacing={2} mt={2}>
      <Grid item xs={12} sm={6}>
        <TextField label="First Name" fullWidth value={formData.firstName}
          onChange={(e) => handleChange("firstName", e.target.value)} />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField label="Last Name" fullWidth value={formData.lastName}
          onChange={(e) => handleChange("lastName", e.target.value)} />
      </Grid>

      <Grid item xs={12} sm={6}>
        <TextField label="Phone Number" fullWidth value={formData.phoneNumber}
          onChange={(e) => handleChange("phoneNumber", e.target.value)} />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField label="Street" fullWidth value={formData.address.streetName}
          onChange={(e) => handleAddressChange("streetName", e.target.value)} />
      </Grid>

      <Grid item xs={12} sm={6}>
        <TextField label="City" fullWidth value={formData.address.city}
          onChange={(e) => handleAddressChange("city", e.target.value)} />
      </Grid>
      {/* <Grid item xs={12} sm={3}>
        <FormControl fullWidth>
          <InputLabel>State</InputLabel>
          <Select value={formData.address.state} fullWidth
            onChange={(e) => handleAddressChange("state", e.target.value)} label="State">
            <MenuItem value="">Select State</MenuItem>
            {usStates.map((state) => (
              <MenuItem key={state} value={state}>{state}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid> */}
      <Grid item xs={6} className="select-grid">
                      <FormControl fullWidth>
                        <InputLabel id="state-label" fullWidth>
                          State
                        </InputLabel>
                      <Select value={formData.address.state} fullWidth
            onChange={(e) => handleAddressChange("state", e.target.value)} label="State">
                          {/* <MenuItem value="">Select State</MenuItem> */}
                          {[
                            "Alabama",
                            "Alaska",
                            "Arizona",
                            "Arkansas",
                            "California",
                            "Colorado",
                            "Connecticut",
                            "Delaware",
                            "Florida",
                            "Georgia",
                            "Hawaii",
                            "Idaho",
                            "Illinois",
                            "Indiana",
                            "Iowa",
                            "Kansas",
                            "Kentucky",
                            "Louisiana",
                            "Maine",
                            "Maryland",
                            "Massachusetts",
                            "Michigan",
                            "Minnesota",
                            "Mississippi",
                            "Missouri",
                            "Montana",
                            "Nebraska",
                            "Nevada",
                            "New Hampshire",
                            "New Jersey",
                            "New Mexico",
                            "New York",
                            "North Carolina",
                            "North Dakota",
                            "Ohio",
                            "Oklahoma",
                            "Oregon",
                            "Pennsylvania",
                            "Rhode Island",
                            "South Carolina",
                            "South Dakota",
                            "Tennessee",
                            "Texas",
                            "Utah",
                            "Vermont",
                            "Virginia",
                            "Washington",
                            "West Virginia",
                            "Wisconsin",
                            "Wyoming",
                          ].map((state) => (
                            <MenuItem key={state} value={state}>
                              {state}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
      <Grid item xs={12}>
  <TextField label="Zip Code" fullWidth value={formData.address.zipCode}
    onChange={(e) => handleAddressChange("zipCode", e.target.value)} />
</Grid>

<Grid item xs={12}>
<Box
  display="flex"
  justifyContent="center"
  sx={{
    width: '-webkit-fill-available',
    mt: 0, 
    marginTop: '90px',
    marginLeft: '-110px',
  }}
>
    <Button variant="outlined" onClick={onClose} sx={{ mr: 2 }}>
      Cancel
    </Button>
    <Button variant="contained" onClick={handleSave}>
      Save
    </Button>
  </Box>
</Grid>
    </Grid>
  )}

    <style>
        {`
      .css-mur6j8 {
        margin-left: 35px;
}

.css-mp9f0v.css-mp9f0v.css-mp9f0v {
    padding-right: 144px;
}
    `}
    
      </style>
</Box>

  );
};

export default EditProfileTeacher;
