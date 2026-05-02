import React from 'react';
import {
  Paper, Box, Typography, Button, Stepper, Step,
  StepLabel, CircularProgress, Chip
} from '@mui/material';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import PaymentsIcon from '@mui/icons-material/Payments';
import LockOpenIcon from '@mui/icons-material/LockOpen';

const STEPS = ['Payment Received', 'Job Marked Complete', 'Service Provider Paid'];

const STATE_TO_STEP = {
  paid: 0,
  jobComplete: 1,
  servicePaid: 2,
};

export default function ConditionalPayment({
  bookingId,
  bookingState,
  isLoading,
  onMarkComplete,
  onReleasePayment,
}) {
  const activeStep = STATE_TO_STEP[bookingState] ?? 0;

  return (
    <Paper
      sx={{
        p: 3, mt: 3, borderRadius: 3,
        border: '1px solid #e2e8f0',
        boxShadow: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h6" fontWeight={600}>
          Conditional Service Payment
        </Typography>
        <Chip
          label={`Booking #${bookingId}`}
          size="small"
          color="primary"
          variant="outlined"
        />
      </Box>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        The service provider's share is held in escrow. Release it only after the job is complete.
      </Typography>

      <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 3 }}>
        {STEPS.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {bookingState === 'paid' && (
        <Button
          fullWidth
          variant="outlined"
          color="warning"
          size="large"
          onClick={onMarkComplete}
          disabled={isLoading}
          startIcon={isLoading ? <CircularProgress size={18} color="inherit" /> : <TaskAltIcon />}
          sx={{ borderRadius: 2, fontWeight: 600 }}
        >
          {isLoading ? 'Processing...' : 'Mark Job Complete'}
        </Button>
      )}

      {bookingState === 'jobComplete' && (
        <Button
          fullWidth
          variant="contained"
          color="success"
          size="large"
          onClick={onReleasePayment}
          disabled={isLoading}
          startIcon={isLoading ? <CircularProgress size={18} color="inherit" /> : <LockOpenIcon />}
          sx={{ borderRadius: 2, fontWeight: 600 }}
        >
          {isLoading ? 'Processing...' : 'Release Service Payment'}
        </Button>
      )}

      {bookingState === 'servicePaid' && (
        <Box
          sx={{
            display: 'flex', alignItems: 'center', gap: 1.5,
            p: 2, borderRadius: 2,
            backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0',
          }}
        >
          <PaymentsIcon color="success" />
          <Typography variant="body2" color="success.dark" fontWeight={500}>
            Service provider has been paid. All funds fully distributed on-chain.
          </Typography>
        </Box>
      )}
    </Paper>
  );
}
