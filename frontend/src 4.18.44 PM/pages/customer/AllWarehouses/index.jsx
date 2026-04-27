// src/pages/customer/AllWarehouses/index.jsx
import React, { useState } from 'react';
import axios from 'axios'; // Install if needed: npm install axios
import { Box, Button, TextField, Select, MenuItem, FormControl, InputLabel, Typography, Card, CardContent, Grid } from '@mui/material';

const WarehouseMatching = () => {
  const [searchParams, setSearchParams] = useState({
    location: '', // e.g., 'New York'
    capacity: '', // e.g., 100 (in sq ft or units)
    maxPrice: '', // e.g., 500 (per month)
    // Add more filters as needed
  });
  const [warehouses, setWarehouses] = useState([]); // To store matched warehouses
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    setSearchParams({ ...searchParams, [e.target.name]: e.target.value });
  };

  const handleSearch = async () => {
    setLoading(true);
    setError(null);
    try {
      // Call backend API (we'll implement this later in backend)
      const response = await axios.get('/api/warehouses/match', { params: searchParams });
      setWarehouses(response.data);
    } catch (err) {
      setError('Error fetching warehouses');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>
        Warehouse Matching
      </Typography>
      
      {/* Search Filters */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <TextField
            label="Location"
            name="location"
            value={searchParams.location}
            onChange={handleInputChange}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <TextField
            label="Minimum Capacity (sq ft)"
            name="capacity"
            type="number"
            value={searchParams.capacity}
            onChange={handleInputChange}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <TextField
            label="Max Price ($/month)"
            name="maxPrice"
            type="number"
            value={searchParams.maxPrice}
            onChange={handleInputChange}
            fullWidth
          />
        </Grid>
        {/* Add more filters like service type dropdown */}
        <Grid item xs={12}>
          <Button variant="contained" color="primary" onClick={handleSearch} disabled={loading}>
            {loading ? 'Searching...' : 'Search Warehouses'}
          </Button>
        </Grid>
      </Grid>

      {/* Results */}
      {error && <Typography color="error">{error}</Typography>}
      <Grid container spacing={2}>
        {warehouses.map((warehouse) => (
          <Grid item xs={12} md={4} key={warehouse._id}>
            <Card>
              <CardContent>
                <Typography variant="h6">{warehouse.name}</Typography>
                <Typography>Location: {warehouse.location}</Typography>
                <Typography>Capacity: {warehouse.capacity} sq ft</Typography>
                <Typography>Price: ${warehouse.price}/month</Typography>
                {/* Add booking button later */}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      {warehouses.length === 0 && !loading && <Typography>No warehouses found.</Typography>}
    </Box>
  );
};

export default WarehouseMatching;