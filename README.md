# Bank Seva Frontend

Modern fintech frontend built with React 18, Tailwind CSS, React Router, Axios, and Recharts.

## Features

- Glassmorphism sticky navbar with notifications + avatar
- Home dashboard with balance card, quick action cards, insights preview, and recent transactions
- Insights page with category pie chart and monthly line chart
- Send Money flow connected to backend API with success toast
- Fraud detection analyzer UI
- Loan EMI calculator UI
- Complaint submission + ticket status view
- Notifications dropdown and mark-as-read support

## Routes

- `/` Home
- `/send`
- `/insights`
- `/fraud-check`
- `/loan`
- `/complaint`

## API Setup

Axios is configured in `src/services/api.js` with base URL `/api`.
Vite dev server proxies `/api` to `http://localhost:5001`.

## Run Locally

```bash
npm install
npm run dev
```

## Build & Lint

```bash
npm run lint
npm run build
```
