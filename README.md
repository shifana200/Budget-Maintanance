# Budget Maintenance Website

A complete, responsive budget maintenance application with dashboard, transactions, and reports features.

## Features

### Dashboard
- Total income, expense, and savings display
- Recent transactions history
- Income vs Expense pie chart

### Transactions
- Complete transaction history with search and filters
- Add, edit, and delete transactions
- Pagination support
- Filter by type (income/expense) and date
- Categories:
  - Income: via bank, via cash
  - Expense: raw material, vehicle rent

### Reports
- Monthly income vs expense (week-wise bar chart)
- Category-wise spending pie chart
- Statistics: total income, expense, savings, highest expense category
- Download report feature

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Recharts
- **Backend**: Node.js, Express
- **Database**: MongoDB

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm run install-all
   ```

2. **Set up MongoDB:**
   - Make sure MongoDB is running locally, OR
   - Update `.env` file with your MongoDB connection string

3. **Create `.env` file:**
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/budget-maintenance
   ```

4. **Run the application:**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on `http://localhost:5000`
   - Frontend on `http://localhost:3000`

## Project Structure

```
Budget Maintenance/
├── server/
│   ├── index.js          # Express server
│   ├── models/           # MongoDB models
│   └── routes/           # API routes
├── client/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API services
│   │   └── utils/        # Utility functions
│   └── package.json
└── package.json
```

## API Endpoints

- `GET /api/transactions` - Get all transactions (with filters and pagination)
- `POST /api/transactions` - Create new transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `GET /api/transactions/stats/overview` - Get overview statistics
- `GET /api/transactions/recent/list` - Get recent transactions
- `GET /api/transactions/stats/monthly` - Get monthly statistics

## Features in Detail

- **Responsive Design**: Works perfectly on mobile, tablet, and desktop
- **Modern UI**: Clean, beautiful interface with orange (#F97316) navbar
- **Real-time Updates**: All changes reflect immediately
- **Indian Rupee Format**: All amounts displayed in ₹ (Indian Rupees)
- **Form Validation**: Client and server-side validation
- **Error Handling**: Proper error messages and handling
