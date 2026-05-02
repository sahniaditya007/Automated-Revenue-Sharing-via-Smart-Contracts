import React, { useState } from 'react';
import {
  Card, CardContent, Typography, TextField, Button,
  Box, InputAdornment, Alert, Divider, Tooltip, IconButton, Stack
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CircularProgress from '@mui/material/CircularProgress';

// Default Hardhat test accounts for easy local demo
const DEMO_OWNER = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8';
const DEMO_SERVICE = '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC';

// Default split percentages
const DEFAULT_OWNER_PERCENT = 80;
const DEFAULT_PLATFORM_PERCENT = 10;
const DEFAULT_SERVICE_PERCENT = 10;

function isValidAddress(addr) {
  return /^0x[0-9a-fA-F]{40}$/.test(addr);
}

function toInt(val) {
  const n = parseInt(val, 10);
  return isNaN(n) ? 0 : n;
}

export default function BookingScreen({ onPay, isLoading, error, disabled }) {
  const [amount, setAmount] = useState('0.05');
  const [ownerAddress, setOwnerAddress] = useState(DEMO_OWNER);
  const [serviceAddress, setServiceAddress] = useState(DEMO_SERVICE);
  const [ownerPercent, setOwnerPercent] = useState(String(DEFAULT_OWNER_PERCENT));
  const [platformPercent, setPlatformPercent] = useState(String(DEFAULT_PLATFORM_PERCENT));
  const [servicePercent, setServicePercent] = useState(String(DEFAULT_SERVICE_PERCENT));

  const percentSum = toInt(ownerPercent) + toInt(platformPercent) + toInt(servicePercent);
  const percentsValid =
    percentSum === 100 &&
    toInt(ownerPercent) >= 0 &&
    toInt(platformPercent) >= 0 &&
    toInt(servicePercent) >= 0;

  const amountValid = amount && !isNaN(amount) && Number(amount) > 0;
  const ownerValid = isValidAddress(ownerAddress);
  const serviceValid = isValidAddress(serviceAddress);
  const canSubmit = amountValid && ownerValid && serviceValid && percentsValid && !isLoading && !disabled;

  const handlePay = () => {
    if (!canSubmit) return;
    onPay({
      amount,
      ownerAddress,
      serviceProviderAddress: serviceAddress,
      ownerPercent: toInt(ownerPercent),
      platformPercent: toInt(platformPercent),
      servicePercent: toInt(servicePercent),
    });
  };

  return (
    <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          Create New Booking
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Payment is automatically split on-chain — owner and platform receive instantly,
          service provider is paid after job completion.
        </Typography>

        {disabled && (
          <Alert severity="info" sx={{ mb: 3 }}>
            Connect your wallet to create a booking.
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => {}}>
            {error}
          </Alert>
        )}

        {/* Booking Amount */}
        <TextField
          fullWidth
          label="Booking Amount"
          variant="outlined"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={isLoading || disabled}
          error={!!amount && !amountValid}
          helperText={!!amount && !amountValid ? 'Enter a valid positive number' : ''}
          InputProps={{
            startAdornment: <InputAdornment position="start">ETH</InputAdornment>,
          }}
          sx={{ mb: 3 }}
        />

        <Divider sx={{ mb: 3 }}>
          <Typography variant="caption" color="text.secondary">
            Recipient Addresses
          </Typography>
        </Divider>

        {/* Owner Address */}
        <TextField
          fullWidth
          label="Property Owner Address"
          variant="outlined"
          value={ownerAddress}
          onChange={(e) => setOwnerAddress(e.target.value)}
          disabled={isLoading || disabled}
          error={!!ownerAddress && !ownerValid}
          helperText={!!ownerAddress && !ownerValid ? 'Invalid Ethereum address' : `Receives ${ownerPercent || 0}% instantly`}
          InputProps={{
            endAdornment: (
              <Tooltip title="The property owner receives their share immediately when payment is made.">
                <IconButton size="small" tabIndex={-1}>
                  <InfoOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            ),
          }}
          sx={{ mb: 2 }}
        />

        {/* Service Provider Address */}
        <TextField
          fullWidth
          label="Service Provider Address"
          variant="outlined"
          value={serviceAddress}
          onChange={(e) => setServiceAddress(e.target.value)}
          disabled={isLoading || disabled}
          error={!!serviceAddress && !serviceValid}
          helperText={!!serviceAddress && !serviceValid ? 'Invalid Ethereum address' : `Receives ${servicePercent || 0}% after job completion`}
          InputProps={{
            endAdornment: (
              <Tooltip title="The service provider's share is held in escrow until the job is marked complete.">
                <IconButton size="small" tabIndex={-1}>
                  <InfoOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            ),
          }}
          sx={{ mb: 3 }}
        />

        <Divider sx={{ mb: 3 }}>
          <Typography variant="caption" color="text.secondary">
            Revenue Split (%)
          </Typography>
        </Divider>

        {/* Percentage Inputs */}
        <Stack direction="row" spacing={2} sx={{ mb: 1 }}>
          <TextField
            label="Owner %"
            variant="outlined"
            type="number"
            value={ownerPercent}
            onChange={(e) => setOwnerPercent(e.target.value)}
            disabled={isLoading || disabled}
            inputProps={{ min: 0, max: 100 }}
            error={!percentsValid && !!ownerPercent}
            sx={{ flex: 1 }}
          />
          <TextField
            label="Platform %"
            variant="outlined"
            type="number"
            value={platformPercent}
            onChange={(e) => setPlatformPercent(e.target.value)}
            disabled={isLoading || disabled}
            inputProps={{ min: 0, max: 100 }}
            error={!percentsValid && !!platformPercent}
            sx={{ flex: 1 }}
          />
          <TextField
            label="Service %"
            variant="outlined"
            type="number"
            value={servicePercent}
            onChange={(e) => setServicePercent(e.target.value)}
            disabled={isLoading || disabled}
            inputProps={{ min: 0, max: 100 }}
            error={!percentsValid && !!servicePercent}
            sx={{ flex: 1 }}
          />
        </Stack>

        {/* Live sum feedback */}
        <Box sx={{ mb: 3, minHeight: 24 }}>
          {percentSum !== 100 ? (
            <Typography variant="caption" color="error">
              Percentages must sum to 100 — current total: {percentSum}
            </Typography>
          ) : (
            <Typography variant="caption" color="success.main">
              ✓ Split adds up to 100%
            </Typography>
          )}
        </Box>

        <Button
          fullWidth
          variant="contained"
          size="large"
          color="primary"
          onClick={handlePay}
          disabled={!canSubmit}
          startIcon={isLoading ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
          sx={{ py: 1.5, borderRadius: 2, fontSize: '1.05rem', fontWeight: 600 }}
        >
          {isLoading ? 'Processing...' : 'Pay & Split'}
        </Button>
      </CardContent>
    </Card>
  );
}
