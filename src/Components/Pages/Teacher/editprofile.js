import React, { useState, useEffect } from "react";
import {
  Box, TextField, Button, Typography, CircularProgress, FormControl,
  InputLabel, Select, MenuItem, Grid
} from "@mui/material";
import Swal from "sweetalert2";
import { getAccessToken, handleSessionExpired } from "../../../API/Auth";


const EditProfileTeacher = ({ onClose, onProfileUpdate }) => {
  const teacherId = sessionStorage.getItem("teacherAccountId");
  //const accessToken = JSON.parse(sessionStorage.getItem("userData"))?.principal?.tokenValue;
  const accessToken = getAccessToken();


  const [formData, setFormData] = useState({
    firstName: sessionStorage.getItem("firstName") || "",
    lastName: sessionStorage.getItem("lastName") || "",
    phoneNumber: sessionStorage.getItem("phoneNumber") || "",
    address: { streetName: "", city: "", state: "", zipCode: "" }
  });


  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);


  const validate = () => {
    const newErrors = {};


    if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";
    if (!formData.phoneNumber.trim()) newErrors.phoneNumber = "Phone number is required";
    else if (!/^\d{10}$/.test(formData.phoneNumber)) newErrors.phoneNumber = "Phone number must be 10 digits";


    if (!formData.address.streetName.trim()) newErrors.streetName = "Street is required";
    if (!formData.address.city.trim()) newErrors.city = "City is required";
    if (!formData.address.state.trim()) newErrors.state = "State is required";
    if (!formData.address.zipCode.trim()) newErrors.zipCode = "Zip code is required";
    else if (!/^\d{5}$/.test(formData.address.zipCode)) newErrors.zipCode = "Zip code must be 5 digits";


    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

useEffect(() => {
    const fetchTeacherData = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
                if (res.status === 401) {
          handleSessionExpired();
          return; 
        }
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


// Single handleChange for top-level fields with sessionStorage update
const handleChange = (field, value) => {
  setFormData((prev) => ({ ...prev, [field]: value }));
  sessionStorage.setItem(field, value);
  console.log("Saved to sessionStorage:", field, value);
};


// For address, stringify the entire address object and save it
const handleAddressChange = (field, value) => {
  setFormData((prev) => {
    const updatedAddress = { ...prev.address, [field]: value };
    sessionStorage.setItem("address", JSON.stringify(updatedAddress));
    return {
      ...prev,
      address: updatedAddress,
    };
  });
};

const handleSave = async () => {
    if (!validate()) return;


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
              if (res.status === 401) {
          handleSessionExpired();
          return; 
        }
      

      if (res.status === 200 || res.status === 204) {
        try {
              const getRes = await fetch(
                `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}`,
                { headers: { Authorization: `Bearer ${accessToken}` } }
              );
              
              const updatedData = await getRes.json();
              console.log('updatedData',updatedData);
              sessionStorage.setItem("firstName", updatedData.firstName || "");
              sessionStorage.setItem("lastName", updatedData.lastName || "");
              sessionStorage.setItem("phoneNumber", updatedData.phoneNumber || "");

              window.dispatchEvent(new CustomEvent("userDataUpdated", { detail: { type: "PROFILE_UPDATED" } }));
              onClose();
              Swal.fire("Success", "Profile updated", "success");
              onProfileUpdate(updatedData); 
              
            } 
        catch (e) {
          Swal.fire("Success", "Profile updated", "success");
        }       
      } else {
        Swal.fire("Error", "Update failed", "error");
      }
    } catch (err) {
      Swal.fire("Error", "Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  }; return (
    <Box sx={{ maxWidth: "800px", margin: "0 auto" }}>
      <Typography variant="h6">Edit Teacher Profile</Typography>
      {loading ? (
        <Box textAlign="center" mt={3}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={2} mt={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="First Name"
              fullWidth
              value={formData.firstName}
              onChange={(e) => handleChange("firstName", e.target.value)}
              error={!!errors.firstName}
              helperText={errors.firstName}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Last Name"
              fullWidth
              value={formData.lastName}
              onChange={(e) => handleChange("lastName", e.target.value)}
              error={!!errors.lastName}
              helperText={errors.lastName}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Phone Number"
              fullWidth
              value={formData.phoneNumber}
              onChange={(e) => handleChange("phoneNumber", e.target.value)}
              error={!!errors.phoneNumber}
              helperText={errors.phoneNumber}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Street"
              fullWidth
              value={formData.address.streetName}
              onChange={(e) => handleAddressChange("streetName", e.target.value)}
              error={!!errors.streetName}
              helperText={errors.streetName}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="City"
              fullWidth
              value={formData.address.city}
              onChange={(e) => handleAddressChange("city", e.target.value)}
              error={!!errors.city}
              helperText={errors.city}
            />
          </Grid>
          <Grid item xs={6}>
            <FormControl  error={!!errors.state}   sx={{
    width: "224px"
  }} >
              <InputLabel id="state-label" fullWidth >State</InputLabel>
         <Select
                                  labelId="state-label"
                                  label="State"
                                  fullWidth
                                   value={formData.address.state}
                onChange={(e) => handleAddressChange("state", e.target.value)}
                                >
                                  <MenuItem value="">Select State</MenuItem>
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
              {errors.state && (
                <Typography variant="caption" color="error">
                  {errors.state}
                </Typography>
              )}
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Zip Code"
              fullWidth
              value={formData.address.zipCode}
              onChange={(e) => handleAddressChange("zipCode", e.target.value)}
              error={!!errors.zipCode}
              helperText={errors.zipCode}
            />
          </Grid>
          <Grid item xs={12}>
            <Box
              display="flex"
              justifyContent="center"
              sx={{
                width: "-webkit-fill-available",
                marginTop: "90px",
                marginLeft: "-110px"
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
    </Box>
  );
};


export default EditProfileTeacher;