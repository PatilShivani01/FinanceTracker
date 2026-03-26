import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import './App.css'

function App() {
  const [transactions, setTransactions] = useState([])
  const [form, setForm] = useState({
    amount: '',
    description: '',
    type: 'expense',
    category: 'Food'
  })
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true'
  })
  const [filterType, setFilterType] = useState('all')
  const [filterDate, setFilterDate] = useState('')
  const [timePeriod, setTimePeriod] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({
    amount: '',
    description: '',
    type: 'expense',
    category: 'Food'
  })
  const [validationErrors, setValidationErrors] = useState({})

  useEffect(() => {
    const saved = localStorage.getItem('transactions')
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTransactions(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions))
  }, [transactions])

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode)
  }, [darkMode])

  const categories = ['Food', 'Transport', 'Entertainment', 'Bills', 'Salary', 'Other']
  const COLORS = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40']

  // Validation function
  const validateForm = (formData) => {
    const errors = {}
    
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      errors.amount = 'Amount must be greater than 0'
    }
    
    if (formData.type === 'income' && parseFloat(formData.amount) < 0) {
      errors.amount = 'Income cannot be negative'
    }
    
    if (!formData.description || formData.description.trim() === '') {
      errors.description = 'Description is required'
    }
    
    if (formData.description && formData.description.length > 100) {
      errors.description = 'Description must be less than 100 characters'
    }

    return errors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errors = validateForm(form)
    
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors)
      return
    }

    setValidationErrors({})

    const newTransaction = {
      id: Date.now(),
      amount: parseFloat(form.amount),
      description: form.description,
      type: form.type,
      category: form.category,
      date: new Date().toISOString()
    }

    setTransactions([...transactions, newTransaction])
    setForm({
      amount: '',
      description: '',
      type: 'expense',
      category: 'Food'
    })
  }

  const handleEditStart = (transaction) => {
    setEditingId(transaction.id)
    setEditForm({
      amount: transaction.amount.toString(),
      description: transaction.description,
      type: transaction.type,
      category: transaction.category
    })
    setValidationErrors({})
  }

  const handleEditSave = (id) => {
    const errors = validateForm(editForm)
    
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors)
      return
    }

    setValidationErrors({})

    setTransactions(transactions.map(t =>
      t.id === id
        ? {
            ...t,
            amount: parseFloat(editForm.amount),
            description: editForm.description,
            type: editForm.type,
            category: editForm.category
          }
        : t
    ))
    setEditingId(null)
  }

  const handleEditCancel = () => {
    setEditingId(null)
    setValidationErrors({})
  }

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id))
  }

  // Get transactions by time period
  const getTransactionsByTimePeriod = () => {
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    return transactions.filter(t => {
      if (timePeriod === 'all') return true
      
      const transactionDate = new Date(t.date)
      const transMonth = transactionDate.getMonth()
      const transYear = transactionDate.getFullYear()

      if (timePeriod === 'this-month') {
        return transMonth === currentMonth && transYear === currentYear
      } else if (timePeriod === 'last-month') {
        const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1
        const lastYear = currentMonth === 0 ? currentYear - 1 : currentYear
        return transMonth === lastMonth && transYear === lastYear
      } else if (timePeriod === 'this-week') {
        const weekStart = new Date(now)
        weekStart.setDate(now.getDate() - now.getDay())
        return transactionDate >= weekStart
      }
      
      return true
    })
  }

  // Get filtered transactions
  const getFilteredTransactions = () => {
    const timeFiltered = getTransactionsByTimePeriod()
    
    return timeFiltered.filter(t => {
      const typeMatch = filterType === 'all' || t.type === filterType
      const dateMatch = !filterDate || new Date(t.date).toISOString().split('T')[0] === filterDate
      const searchMatch = !searchTerm || t.description.toLowerCase().includes(searchTerm.toLowerCase())
      return typeMatch && dateMatch && searchMatch
    })
  }

  const filteredTransactions = getFilteredTransactions()

  // Calculate totals for all transactions
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const balance = totalIncome - totalExpense

  // Calculate period-specific totals
  const periodTransactions = getTransactionsByTimePeriod()
  const periodIncome = periodTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const periodExpense = periodTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  // Category-wise expense analysis
  const calculateCategoryExpenses = () => {
    const categoryMap = {}
    
    periodTransactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount
      })

    return Object.entries(categoryMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }

  const categoryExpenses = calculateCategoryExpenses()
  const topCategory = categoryExpenses[0]

  const chartData = categoryExpenses.map(cat => ({
    name: cat.name,
    value: parseFloat(cat.value.toFixed(2))
  }))

  // Export to CSV
  const exportToCSV = () => {
    if (filteredTransactions.length === 0) {
      alert('No transactions to export')
      return
    }

    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount']
    const rows = filteredTransactions.map(t => [
      new Date(t.date).toLocaleDateString(),
      t.description,
      t.category,
      t.type,
      t.amount.toFixed(2)
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const getTimePeriodLabel = () => {
    if (timePeriod === 'this-month') return 'This Month'
    if (timePeriod === 'last-month') return 'Last Month'
    if (timePeriod === 'this-week') return 'This Week'
    return 'All Time'
  }

  return (
    <div className={`app ${darkMode ? 'dark-mode' : ''}`}>
      <header className="app-header">
        <h1>💰 Personal Finance Tracker</h1>
        <button
          className="dark-mode-toggle"
          onClick={() => setDarkMode(!darkMode)}
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </header>

      <div className="summary-section">
        <div className="summary-card income-card">
          <h3>Total Income</h3>
          <p className="amount">${totalIncome.toFixed(2)}</p>
        </div>
        <div className="summary-card expense-card">
          <h3>Total Expense</h3>
          <p className="amount">${totalExpense.toFixed(2)}</p>
        </div>
        <div className={`summary-card balance-card ${balance >= 0 ? 'positive' : 'negative'}`}>
          <h3>Balance</h3>
          <p className="amount">${balance.toFixed(2)}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="transaction-form">
        <h3>Add New Transaction</h3>
        <div className="form-group">
          <div className="form-field">
            <input
              type="number"
              placeholder="Amount"
              value={form.amount}
              onChange={(e) => {
                setForm({...form, amount: e.target.value})
                setValidationErrors({...validationErrors, amount: ''})
              }}
              step="0.01"
            />
            {validationErrors.amount && (
              <span className="error-message">{validationErrors.amount}</span>
            )}
          </div>
          <div className="form-field">
            <input
              type="text"
              placeholder="Description"
              value={form.description}
              onChange={(e) => {
                setForm({...form, description: e.target.value})
                setValidationErrors({...validationErrors, description: ''})
              }}
            />
            {validationErrors.description && (
              <span className="error-message">{validationErrors.description}</span>
            )}
          </div>
          <select
            value={form.type}
            onChange={(e) => setForm({...form, type: e.target.value})}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <select
            value={form.category}
            onChange={(e) => setForm({...form, category: e.target.value})}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn-submit">➕ Add Transaction</button>
      </form>

      <div className="filter-section">
        <h3>🔍 Search & Filter</h3>
        <div className="filter-controls">
          <div className="filter-group">
            <label htmlFor="search">Search:</label>
            <input
              id="search"
              type="text"
              placeholder="Search by description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          <div className="filter-group">
            <label htmlFor="time-period">Period:</label>
            <select
              id="time-period"
              value={timePeriod}
              onChange={(e) => setTimePeriod(e.target.value)}
            >
              <option value="all">All Time</option>
              <option value="this-month">This Month</option>
              <option value="last-month">Last Month</option>
              <option value="this-week">This Week</option>
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="filter-type">Type:</label>
            <select
              id="filter-type"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="filter-date">Date:</label>
            <input
              id="filter-date"
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </div>
          {(filterType !== 'all' || filterDate || searchTerm || timePeriod !== 'all') && (
            <button
              className="btn-reset"
              onClick={() => {
                setFilterType('all')
                setFilterDate('')
                setSearchTerm('')
                setTimePeriod('all')
              }}
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      <div className="analytics-section">
        <div className="analytics-card">
          <h3>📊 {getTimePeriodLabel()} Summary</h3>
          <div className="period-summary">
            <div className="summary-item income">
              <span>Income:</span>
              <strong>${periodIncome.toFixed(2)}</strong>
            </div>
            <div className="summary-item expense">
              <span>Expense:</span>
              <strong>${periodExpense.toFixed(2)}</strong>
            </div>
            <div className={`summary-item balance ${periodIncome - periodExpense >= 0 ? 'positive' : 'negative'}`}>
              <span>Net:</span>
              <strong>${(periodIncome - periodExpense).toFixed(2)}</strong>
            </div>
          </div>
        </div>

        <div className="analytics-card">
          <h3>📈 Category-wise Expense Analysis</h3>
          {categoryExpenses.length > 0 ? (
            <div className="category-analysis">
              <div className="category-list">
                {categoryExpenses.map((cat, idx) => (
                  <div key={cat.name} className="category-item">
                    <span className="category-color" style={{backgroundColor: COLORS[idx % COLORS.length]}}></span>
                    <span className="category-name">{cat.name}</span>
                    <span className="category-amount">${cat.value.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              {topCategory && (
                <div className="top-category">
                  🏆 Top: <strong>{topCategory.name}</strong> (${topCategory.value.toFixed(2)})
                </div>
              )}
            </div>
          ) : (
            <p className="no-data">No expense data for this period</p>
          )}
        </div>
      </div>

      {chartData.length > 0 && (
        <div className="chart-section">
          <h3>💹 Expense Distribution</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: $${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="transactions">
        <div className="transactions-header">
          <h2>📋 Transactions ({filteredTransactions.length})</h2>
          {filteredTransactions.length > 0 && (
            <button className="btn-export" onClick={exportToCSV}>
              📥 Export CSV
            </button>
          )}
        </div>
        {filteredTransactions.length === 0 ? (
          <p className="no-transactions">
            {transactions.length === 0
              ? 'No transactions yet. Add one to get started!'
              : 'No transactions match your filters.'}
          </p>
        ) : (
          <ul>
            {filteredTransactions.map(t => (
              <li key={t.id} className={`transaction ${t.type} ${editingId === t.id ? 'editing' : ''}`}>
                {editingId === t.id ? (
                  <div className="edit-form">
                    <div className="edit-field">
                      <input
                        type="number"
                        value={editForm.amount}
                        onChange={(e) => setEditForm({...editForm, amount: e.target.value})}
                        step="0.01"
                      />
                      {validationErrors.amount && (
                        <span className="error-message">{validationErrors.amount}</span>
                      )}
                    </div>
                    <div className="edit-field">
                      <input
                        type="text"
                        value={editForm.description}
                        onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                      />
                      {validationErrors.description && (
                        <span className="error-message">{validationErrors.description}</span>
                      )}
                    </div>
                    <select
                      value={editForm.type}
                      onChange={(e) => setEditForm({...editForm, type: e.target.value})}
                    >
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>
                    <select
                      value={editForm.category}
                      onChange={(e) => setEditForm({...editForm, category: e.target.value})}
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    <div className="edit-buttons">
                      <button
                        className="btn-save"
                        onClick={() => handleEditSave(t.id)}
                      >
                        ✓ Save
                      </button>
                      <button
                        className="btn-cancel"
                        onClick={handleEditCancel}
                      >
                        ✕ Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="transaction-info">
                      <strong>{t.description}</strong>
                      <span className="category">{t.category}</span>
                      <span className="date">{new Date(t.date).toLocaleDateString()}</span>
                      <span className={`amount ${t.type}`}>
                        {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                      </span>
                    </div>
                    <div className="transaction-actions">
                      <button
                        className="btn-edit"
                        onClick={() => handleEditStart(t)}
                        title="Edit transaction"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => deleteTransaction(t.id)}
                        title="Delete transaction"
                      >
                        🗑️
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <footer className="app-footer">
        <p>💡 Tip: Your data is saved locally. No cloud sync needed!</p>
      </footer>
    </div>
  )
}

export default App
