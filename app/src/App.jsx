import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import {
  Container, Box, Typography, AppBar, Toolbar,
  Grid, Alert, Snackbar
} from '@mui/material';
import { ethers } from 'ethers';

import WalletConnect from './components/WalletConnect';
import BookingScreen from './components/BookingScreen';
import RevenueBreakdown from './components/RevenueBreakdown';
import TransactionStatus from './components/TransactionStatus';
import ConditionalPayment from './components/ConditionalPayment';

import RevenueSplitArtifact from './RevenueSplit.json';

// Replace with your deployed contract address.
// For local Hardhat: run `npx hardhat node` then `npx hardhat run scripts/deploy.js --network localhost`
const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3';

// Chain configs for block explorer links
const CHAIN_CONFIG = {
  1337: { name: 'Hardhat Local', explorer: null },
  31337: { name: 'Hardhat Local', explorer: null },
  80001: { name: 'Polygon Mumbai', explorer: 'https://mumbai.polygonscan.com/tx/' },
  80002: { name: 'Polygon Amoy', explorer: 'https://amoy.polygonscan.com/tx/' },
  137: { name: 'Polygon Mainnet', explorer: 'https://polygonscan.com/tx/' },
  1: { name: 'Ethereum Mainnet', explorer: 'https://etherscan.io/tx/' },
  11155111: { name: 'Sepolia Testnet', explorer: 'https://sepolia.etherscan.io/tx/' },
};

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2563eb' },
    secondary: { main: '#7c3aed' },
    success: { main: '#059669' },
    warning: { main: '#d97706' },
    background: { default: '#f8fafc', paper: '#ffffff' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700 },
  },
  shape: { borderRadius: 12 },
});

function App() {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [contract, setContract] = useState(null);
  const [chainId, setChainId] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [txHash, setTxHash] = useState(null);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [bookingAmount, setBookingAmount] = useState(null);
  const [currentBookingId, setCurrentBookingId] = useState(null);
  const [bookingState, setBookingState] = useState(null); // 'created' | 'paid' | 'jobComplete' | 'servicePaid'

  // Split percentages — set per booking from the UI
  const [ownerPercent, setOwnerPercent] = useState(80);
  const [platformPercent, setPlatformPercent] = useState(10);
  const [servicePercent, setServicePercent] = useState(10);

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
    }
    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, []);

  const handleAccountsChanged = (accounts) => {
    if (accounts.length > 0) {
      setAccount(accounts[0]);
    } else {
      handleDisconnect();
    }
  };

  const handleChainChanged = () => {
    // Reload on chain change as recommended by MetaMask
    window.location.reload();
  };

  const handleDisconnect = () => {
    setAccount(null);
    setProvider(null);
    setContract(null);
    setChainId(null);
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      setError('MetaMask not detected. Please install MetaMask to continue.');
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await web3Provider.getSigner();
      const network = await web3Provider.getNetwork();

      const contractInstance = new ethers.Contract(
        CONTRACT_ADDRESS,
        RevenueSplitArtifact.abi,
        signer
      );

      setAccount(accounts[0]);
      setProvider(web3Provider);
      setContract(contractInstance);
      setChainId(Number(network.chainId));
      setError(null);
    } catch (err) {
      console.error('Wallet connection failed:', err);
      setError('Failed to connect wallet. Please try again.');
    }
  };

  const getExplorerUrl = (hash) => {
    const config = CHAIN_CONFIG[chainId];
    if (!config || !config.explorer) return null;
    return `${config.explorer}${hash}`;
  };

  const getNetworkName = () => {
    const config = CHAIN_CONFIG[chainId];
    return config ? config.name : `Chain ${chainId}`;
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  /**
   * Step 1: Create booking + pay in one flow
   */
  const handleCreateAndPayBooking = async ({ amount, ownerAddress, serviceProviderAddress, ownerPercent: op, platformPercent: pp, servicePercent: sp }) => {
    if (!contract) {
      setError('Please connect your wallet first.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      setTxHash(null);
      setBookingAmount(null);
      setCurrentBookingId(null);
      setBookingState(null);

      // Persist the chosen percentages for the breakdown display
      setOwnerPercent(op);
      setPlatformPercent(pp);
      setServicePercent(sp);

      // Step 1: Create booking
      showSnackbar('Creating booking on-chain...', 'info');
      const createTx = await contract.createBooking(
        ownerAddress,
        serviceProviderAddress,
        op,
        pp,
        sp
      );
      const createReceipt = await createTx.wait();

      // Parse BookingCreated event to get bookingId
      let bookingId;
      for (const log of createReceipt.logs) {
        try {
          const parsed = contract.interface.parseLog(log);
          if (parsed && parsed.name === 'BookingCreated') {
            bookingId = parsed.args[0];
            break;
          }
        } catch (_) { /* skip non-matching logs */ }
      }

      if (bookingId === undefined) {
        throw new Error('Could not retrieve booking ID from transaction logs.');
      }

      setCurrentBookingId(bookingId.toString());
      setBookingState('created');
      showSnackbar(`Booking #${bookingId} created. Sending payment...`, 'info');

      // Step 2: Pay and split
      const parsedAmount = ethers.parseEther(amount.toString());
      const payTx = await contract.payAndSplit(bookingId, { value: parsedAmount });
      await payTx.wait();

      setTxHash(payTx.hash);
      setBookingAmount(amount);
      setBookingState('paid');
      showSnackbar('Payment distributed! Owner & platform paid. Service share escrowed.', 'success');
    } catch (err) {
      console.error('Transaction failed:', err);
      const msg = err?.reason || err?.message || 'Transaction failed. Check console for details.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Step 2: Mark the service job as complete (owner or platform)
   */
  const handleMarkJobComplete = async () => {
    if (!contract || !currentBookingId) return;
    try {
      setIsLoading(true);
      setError(null);
      showSnackbar('Marking job as complete...', 'info');
      const tx = await contract.markJobComplete(currentBookingId);
      await tx.wait();
      setBookingState('jobComplete');
      showSnackbar('Job marked complete! Service payment can now be released.', 'success');
    } catch (err) {
      console.error('markJobComplete failed:', err);
      setError(err?.reason || err?.message || 'Failed to mark job complete.');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Step 3: Release escrowed service payment
   */
  const handleReleaseServicePayment = async () => {
    if (!contract || !currentBookingId) return;
    try {
      setIsLoading(true);
      setError(null);
      showSnackbar('Releasing service payment...', 'info');
      const tx = await contract.releaseServicePayment(currentBookingId);
      await tx.wait();
      setBookingState('servicePaid');
      showSnackbar('Service provider paid! All funds distributed.', 'success');
    } catch (err) {
      console.error('releaseServicePayment failed:', err);
      setError(err?.reason || err?.message || 'Failed to release service payment.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <AppBar
        position="static"
        color="transparent"
        elevation={0}
        sx={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#fff' }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="h5" fontWeight="bold" color="primary">
              SplitStay
            </Typography>
            {chainId && (
              <Typography
                variant="caption"
                sx={{
                  px: 1, py: 0.25, borderRadius: 1,
                  backgroundColor: '#eff6ff', color: '#2563eb',
                  fontWeight: 600, fontSize: '0.7rem'
                }}
              >
                {getNetworkName()}
              </Typography>
            )}
          </Box>
          <WalletConnect
            account={account}
            connectWallet={connectWallet}
            disconnectWallet={handleDisconnect}
          />
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: 6 }}>
        <Box sx={{ mb: 6, textAlign: 'center' }}>
          <Typography variant="h3" fontWeight="bold" gutterBottom>
            Automated Revenue Sharing
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
            Every booking payment is automatically split between the owner, platform, and service
            providers — no manual accounting.
          </Typography>
        </Box>

        <Grid container spacing={4}>
          <Grid item xs={12} md={7}>
            <BookingScreen
              onPay={handleCreateAndPayBooking}
              isLoading={isLoading}
              error={error}
              disabled={!account}
            />

            <TransactionStatus
              txHash={txHash}
              explorerUrl={getExplorerUrl(txHash)}
            />

            {currentBookingId && bookingState === 'paid' && (
              <ConditionalPayment
                bookingId={currentBookingId}
                bookingState={bookingState}
                isLoading={isLoading}
                onMarkComplete={handleMarkJobComplete}
                onReleasePayment={handleReleaseServicePayment}
              />
            )}

            {currentBookingId && bookingState === 'jobComplete' && (
              <ConditionalPayment
                bookingId={currentBookingId}
                bookingState={bookingState}
                isLoading={isLoading}
                onMarkComplete={handleMarkJobComplete}
                onReleasePayment={handleReleaseServicePayment}
              />
            )}

            {currentBookingId && bookingState === 'servicePaid' && (
              <ConditionalPayment
                bookingId={currentBookingId}
                bookingState={bookingState}
                isLoading={isLoading}
                onMarkComplete={handleMarkJobComplete}
                onReleasePayment={handleReleaseServicePayment}
              />
            )}
          </Grid>

          <Grid item xs={12} md={5}>
            <RevenueBreakdown
              amount={bookingAmount || '0.05'}
              ownerPercent={ownerPercent}
              platformPercent={platformPercent}
              servicePercent={servicePercent}
              bookingState={bookingState}
            />
          </Grid>
        </Grid>
      </Container>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}

export default App;
