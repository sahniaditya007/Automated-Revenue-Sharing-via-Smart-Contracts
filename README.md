# SplitStay — Automated Revenue Sharing via Smart Contracts

> "Every booking payment is automatically split between owner, platform, and service providers — no manual accounting."

## How It Works

When a guest pays for a booking:

1. **Payment enters the smart contract**
2. **Owner** and **Platform** receive their shares instantly
3. **Service Provider** share is held in escrow
4. Once the job is marked complete, the service provider's share is released

Split percentages are set per booking via the UI — no hardcoded values.

No backend logic. Fully transparent. Trustless.

---

## Architecture

```
React Frontend (Vite)
      ↓
MetaMask / WalletConnect
      ↓
RevenueSplit.sol (Solidity 0.8.20)
      ↓
Polygon Amoy Testnet / Hardhat Local
```

---

## Preview
<img width="397" height="581" alt="image" src="https://github.com/user-attachments/assets/35eed748-a24d-46a1-aff4-ff5cfbea2dc1" />
<img width="1108" height="826" alt="image" src="https://github.com/user-attachments/assets/5b7982fb-b6fe-4f31-85f0-4a63d51424b4" />



---

## Smart Contract Features

- **Dynamic splits** — configurable owner/platform/service percentages per booking
- **Conditional service payment** — service share held in escrow until job is marked complete
- **Events** — `BookingCreated`, `PaymentDistributed`, `ServicePaymentReleased`
- **Access control** — only owner or platform can mark a job complete

---

## Quick Start

### 1. Run a local Hardhat node

```bash
cd contracts
npm install
npx hardhat node
```

### 2. Deploy the contract locally

In a new terminal:

```bash
cd contracts
npx hardhat run scripts/deploy.js --network localhost
```

Copy the deployed address and set it in `app/.env`:

```
VITE_CONTRACT_ADDRESS=0x...your_deployed_address
```

### 3. Start the frontend

```bash
cd app
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) and connect MetaMask to `localhost:8545` (Chain ID: 1337).

---

## Deploy to Polygon Amoy Testnet

1. Copy `contracts/.env.example` to `contracts/.env` and fill in your private key and RPC URL
2. Get test MATIC from the [Polygon Amoy faucet](https://faucet.polygon.technology/)
3. Deploy:

```bash
cd contracts
npx hardhat run scripts/deploy.js --network amoy
```

4. Update `VITE_CONTRACT_ADDRESS` in `app/.env` with the deployed address

---

## Demo Flow

1. Connect MetaMask wallet
2. Enter booking amount (e.g. `0.05 ETH`)
3. Enter owner and service provider wallet addresses
4. Set the revenue split — Owner %, Platform %, Service % (must sum to 100)
5. Click **Pay & Split** — owner and platform receive instantly, service share goes to escrow
6. Click **Mark Job Complete** — unlocks service payment
7. Click **Release Service Payment** — service provider receives their share

---

## Project Structure

```
├── app/                    # React frontend (Vite + MUI)
│   ├── src/
│   │   ├── components/
│   │   │   ├── BookingScreen.jsx       # Booking form
│   │   │   ├── WalletConnect.jsx       # MetaMask connection
│   │   │   ├── TransactionStatus.jsx   # Tx success + explorer link
│   │   │   ├── RevenueBreakdown.jsx    # Split visualization
│   │   │   └── ConditionalPayment.jsx  # Escrow release flow
│   │   ├── App.jsx                     # Main app + contract interaction
│   │   └── RevenueSplit.json           # Contract ABI (auto-copied on deploy)
│   └── .env.example
│
└── contracts/              # Hardhat project
    ├── contracts/
    │   └── RevenueSplit.sol            # Main smart contract
    ├── scripts/
    │   └── deploy.js                   # Deploy + copy ABI to frontend
    ├── hardhat.config.js
    └── .env.example
```

---

## Split Percentages

Percentages are configured per booking in the UI. The three fields — **Owner %**, **Platform %**, and **Service %** — must sum to 100. The form validates this in real time and blocks submission until the split is valid.

Defaults: **80% Owner / 10% Platform / 10% Service Provider**

These are passed directly to `createBooking()` on the contract, which enforces the 100% constraint on-chain as well.
