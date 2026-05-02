import React from 'react';
import {
  Card, CardContent, Typography, Box, Divider, Chip, LinearProgress
} from '@mui/material';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import CorporateFareIcon from '@mui/icons-material/CorporateFare';
import CleaningServicesIcon from '@mui/icons-material/CleaningServices';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

export default function RevenueBreakdown({
  amount,
  ownerPercent,
  platformPercent,
  servicePercent,
  currency = 'ETH',
  bookingState,
}) {
  const amountNum = parseFloat(amount) || 0;
  const ownerShare = (amountNum * ownerPercent) / 100;
  const platformShare = (amountNum * platformPercent) / 100;
  const serviceShare = (amountNum * servicePercent) / 100;

  const isPaid = bookingState === 'paid' || bookingState === 'jobComplete' || bookingState === 'servicePaid';
  const isJobComplete = bookingState === 'jobComplete' || bookingState === 'servicePaid';
  const isServicePaid = bookingState === 'servicePaid';

  const serviceStatus = () => {
    if (isServicePaid) return { label: 'Paid', color: 'success', icon: <CheckCircleIcon fontSize="small" /> };
    if (isJobComplete) return { label: 'Ready to Release', color: 'warning', icon: <LockOpenIcon fontSize="small" /> };
    if (isPaid) return { label: 'Escrowed', color: 'default', icon: <LockIcon fontSize="small" /> };
    return null;
  };

  const svcStatus = serviceStatus();

  return (
    <Card sx={{ borderRadius: 3, boxShadow: 3, position: 'sticky', top: 24 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
          Revenue Breakdown
        </Typography>
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          {amountNum.toFixed(4)} {currency}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Total booking value
        </Typography>

        <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>

          {/* Owner */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <HomeWorkIcon color="primary" fontSize="small" />
                <Typography variant="body2" fontWeight={500}>Owner</Typography>
                {isPaid && (
                  <Chip label="Paid" size="small" color="success" sx={{ height: 18, fontSize: '0.65rem' }} />
                )}
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Typography variant="body1" fontWeight={600}>{ownerShare.toFixed(4)} {currency}</Typography>
                <Typography variant="caption" color="text.secondary">{ownerPercent}%</Typography>
              </Box>
            </Box>
            <LinearProgress
              variant="determinate"
              value={ownerPercent}
              color="primary"
              sx={{ height: 6, borderRadius: 3 }}
            />
          </Box>

          <Divider />

          {/* Platform */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CorporateFareIcon color="secondary" fontSize="small" />
                <Typography variant="body2" fontWeight={500}>Platform</Typography>
                {isPaid && (
                  <Chip label="Paid" size="small" color="success" sx={{ height: 18, fontSize: '0.65rem' }} />
                )}
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Typography variant="body1" fontWeight={600}>{platformShare.toFixed(4)} {currency}</Typography>
                <Typography variant="caption" color="text.secondary">{platformPercent}%</Typography>
              </Box>
            </Box>
            <LinearProgress
              variant="determinate"
              value={platformPercent}
              color="secondary"
              sx={{ height: 6, borderRadius: 3 }}
            />
          </Box>

          <Divider />

          {/* Service Provider */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CleaningServicesIcon color="success" fontSize="small" />
                <Typography variant="body2" fontWeight={500}>Service Provider</Typography>
                {svcStatus && (
                  <Chip
                    label={svcStatus.label}
                    size="small"
                    color={svcStatus.color}
                    icon={svcStatus.icon}
                    sx={{ height: 18, fontSize: '0.65rem' }}
                  />
                )}
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Typography variant="body1" fontWeight={600}>{serviceShare.toFixed(4)} {currency}</Typography>
                <Typography variant="caption" color="text.secondary">{servicePercent}%</Typography>
              </Box>
            </Box>
            <LinearProgress
              variant="determinate"
              value={servicePercent}
              color="success"
              sx={{ height: 6, borderRadius: 3 }}
            />
          </Box>
        </Box>

        {/* Escrow note */}
        {isPaid && !isServicePaid && (
          <Box
            sx={{
              mt: 3, p: 1.5, borderRadius: 2,
              backgroundColor: '#fefce8', border: '1px solid #fde68a',
            }}
          >
            <Typography variant="caption" color="warning.dark">
              🔒 Service share is held in the smart contract until the job is marked complete.
            </Typography>
          </Box>
        )}

        {isServicePaid && (
          <Box
            sx={{
              mt: 3, p: 1.5, borderRadius: 2,
              backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0',
            }}
          >
            <Typography variant="caption" color="success.dark">
              ✅ All funds fully distributed. No disputes. No delays. No reconciliation.
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
