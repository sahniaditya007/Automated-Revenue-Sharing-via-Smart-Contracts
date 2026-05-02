import React from 'react';
import { Box, Typography, Link, Paper } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

export default function TransactionStatus({ txHash, explorerUrl }) {
  if (!txHash) return null;

  const shortHash = `${txHash.substring(0, 12)}...${txHash.substring(txHash.length - 8)}`;

  return (
    <Paper
      sx={{
        p: 3, mt: 3, borderRadius: 3,
        backgroundColor: '#f0fdf4',
        border: '1px solid #bbf7d0',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
        <CheckCircleIcon color="success" fontSize="large" sx={{ mt: 0.25 }} />
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" color="success.dark" fontWeight={600}>
            Payment Distributed!
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Owner and platform shares sent instantly. Service provider share is held in escrow.
          </Typography>

          <Box
            sx={{
              mt: 1.5, p: 1.5, borderRadius: 1.5,
              backgroundColor: '#dcfce7',
              fontFamily: 'monospace', fontSize: '0.8rem',
              wordBreak: 'break-all', color: '#166534',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1,
            }}
          >
            <span>Tx: {shortHash}</span>
            {explorerUrl ? (
              <Link
                href={explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#166534', fontFamily: 'inherit' }}
              >
                View <OpenInNewIcon sx={{ fontSize: '0.9rem' }} />
              </Link>
            ) : (
              <Typography variant="caption" color="text.secondary">
                (local network)
              </Typography>
            )}
          </Box>
        </Box>
      </Box>
    </Paper>
  );
}
