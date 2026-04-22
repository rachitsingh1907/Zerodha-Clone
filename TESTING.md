# Testing Guide

This repository now includes backend unit and API tests, plus frontend component and route tests.

## Run commands

### Backend

```bash
cd backend
npm test
npm run test:coverage
```

### Frontend

```bash
cd frontend
npm test
CI=true npm run test:coverage -- --runInBand
```

## Test structure

- `backend/__tests__/unit`
  - Auth controller tests
  - JWT middleware tests
  - Holdings, positions, and orders controller tests
- `backend/__tests__/integration`
  - Supertest coverage for auth and REST APIs
- `frontend/src/__tests__/unit`
  - Login form interactions
  - Signup form interactions
- `frontend/src/__tests__/integration`
  - Protected route behavior

## Current coverage snapshots

- Backend coverage from `npm run test:coverage`: `91.3%` statements
- Frontend coverage from `CI=true npm run test:coverage -- --runInBand`: `68.42%` statements

## Cypress starter scenarios

These are the recommended first end-to-end flows for Cypress:

1. Signup with valid credentials and verify redirect to authenticated content.
2. Login with valid credentials and place a buy order from the dashboard.
3. Reject unauthenticated order placement.
4. Show validation when order quantity or price is invalid.

## Load testing basics

Recommended first load checks for the trading APIs:

1. Ramp concurrent reads against `/allHoldings`, `/allPositions`, and `/allOrders`.
2. Run controlled authenticated bursts against `/newOrder`.
3. Track response times, error rate, and order creation consistency.
4. Keep test data isolated so repeated load runs do not pollute production-like collections.

## Trading edge cases to cover next

1. Duplicate order submissions from double-clicks.
2. Zero, negative, decimal, and extremely large quantities.
3. Missing token, expired token, and malformed token handling.
4. High-volatility scenarios where repeated buy actions are submitted quickly.
5. Network failures during login, signup, and order placement.
