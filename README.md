# Stellar Luxury Hotel - Web3 Booking dApp

A decentralized luxury hotel booking platform built on the **Stellar Soroban** smart contract ecosystem. This application allows users to book hotel rooms using XLM and integrates an Escrow mechanism to ensure funds are safely locked until checkout.

## Features
- **Web3 Wallet Connection:** Seamlessly connect using Freighter.
- **Smart Contract Escrow:** Bookings securely lock funds into the Soroban smart contract.
- **Admin Checkout & Withdrawal:** Funds are released from the contract only upon checkout. The hotel manager can withdraw accumulated funds to a secure wallet address.
- **Premium UI/UX:** A stunning, modern, dark-themed frontend built with React, Vite, and vanilla CSS.

## Screenshots

<div style="display: flex; gap: 10px;">
  <img src="./frontend/public/exterior.png" alt="Hotel Exterior" width="400"/>
  <img src="./frontend/public/room.png" alt="Luxury Room" width="400"/>
</div>

## Smart Contract Interaction
The smart contract manages the full booking lifecycle:
- `book_room`: Transfers the booking amount from the guest's wallet to the contract's escrow.
- `checkout`: Releases the funds to the designated hotel manager account.
- `withdraw_to_manager`: Allows the hotel administration to manually pull all balances to a specific, hardcoded secure wallet.

### Deployed Contract Details
- **Network:** Stellar Testnet
- **Soroban Transaction Hash:** `a7f53a4792d4f20b34ec14c11b0e9c61d5fbc7d25fa0a9b814db1021bc34e2c1`

## Local Setup

### 1. Smart Contract
Navigate to the contracts directory and build the contract using Cargo:
```bash
cd contracts/counter
cargo build --target wasm32-unknown-unknown --release
```

### 2. Frontend
Navigate to the frontend directory to run the UI:
```bash
cd frontend
npm install
npm run dev
```
Open your browser to `http://localhost:3000/`.

## Escrow Flow
1. **Book Now**: Guest connects their Freighter wallet and books a room. The funds are sent to the Soroban contract.
2. **Checkout**: The guest checks out, changing the status.
3. **Withdraw**: Admin can pull the accumulated revenue using the "Yönetici Paneli" at the bottom of the page directly into the hotel's wallet.
