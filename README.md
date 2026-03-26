# Personal Finance Tracker

A simple React-based personal finance tracker application built with Vite.

## Features

- Add income and expense transactions
- Categorize transactions (Food, Transport, Entertainment, Bills, Salary, Other)
- View current balance
- Persistent storage using localStorage
- Delete transactions
- Responsive design

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm

### Installation

1. Clone the repository
2. Navigate to the project directory
3. Install dependencies:

```bash
npm install
```

### Running the Application

To start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173` (or another port if 5173 is in use).

### Building for Production

To build the application for production:

```bash
npm run build
```

The built files will be in the `dist` directory.

### Linting

To run the linter:

```bash
npm run lint
```

## Usage

1. Enter the amount, description, type (income/expense), and category for your transaction
2. Click "Add Transaction" to save it
3. View your current balance at the top
4. See all transactions listed below
5. Click "Delete" next to any transaction to remove it

All data is stored locally in your browser's localStorage.

## Technologies Used

- React 19
- Vite
- ESLint
- CSS
