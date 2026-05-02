import React from 'react';
import { Button, Box, Chip, Tooltip } from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import LogoutIcon from '@mui/icons-material/Logout';

export default function WalletConnect({ account, connectWallet, disconnectWallet }) {
  if (account) {
    const short = `${account.substring(0, 6)}...${account.substring(account.length - 4)}`;
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Chip
          icon={<AccountBalanceWalletIcon />}
          label={short}
          color="primary"
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
        <Tooltip title="Disconnect wallet">
          <Button
            size="small"
            variant="text"
            color="inherit"
            onClick={disconnectWallet}
            sx={{ minWidth: 0, p: 0.75, color: 'text.secondary' }}
          >
            <LogoutIcon fontSize="small" />
          </Button>
        </Tooltip>
      </Box>
    );
  }

  return (
    <Button
      variant="contained"
      startIcon={<AccountBalanceWalletIcon />}
      onClick={connectWallet}
      color="primary"
      sx={{ borderRadius: 2, fontWeight: 600 }}
    >
      Connect Wallet
    </Button>
  );
}
