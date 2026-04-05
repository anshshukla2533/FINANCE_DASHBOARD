import { subDays, format, subMonths, startOfMonth } from 'date-fns'

export const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investments', 'Rental', 'Bonus'],
  expense: ['Food & Dining', 'Transport', 'Shopping', 'Entertainment', 'Utilities', 'Healthcare', 'Education', 'Travel'],
}

export const CATEGORY_COLORS = {
  'Salary': '#6EE7B7',
  'Freelance': '#34D399',
  'Investments': '#10B981',
  'Rental': '#059669',
  'Bonus': '#047857',
  'Food & Dining': '#F87171',
  'Transport': '#FB923C',
  'Shopping': '#FBBF24',
  'Entertainment': '#A78BFA',
  'Utilities': '#60A5FA',
  'Healthcare': '#F472B6',
  'Education': '#38BDF8',
  'Travel': '#E879F9',
}

const MERCHANTS = {
  'Food & Dining': ['Swiggy', 'Zomato', 'Starbucks', 'McDonald\'s', 'Pizza Hut', 'Dominos'],
  'Transport': ['Uber', 'Ola', 'IRCTC', 'IndiGo', 'Rapido', 'Metro Card'],
  'Shopping': ['Amazon', 'Flipkart', 'Myntra', 'Meesho', 'Nykaa', 'H&M'],
  'Entertainment': ['Netflix', 'Spotify', 'BookMyShow', 'Steam', 'YouTube Premium'],
  'Utilities': ['Airtel', 'Jio', 'BSES Electricity', 'Gas Bill', 'Water Bill'],
  'Healthcare': ['Apollo Pharmacy', 'Practo', 'Medplus', 'Health Insurance'],
  'Education': ['Coursera', 'Udemy', 'Unacademy', 'Books', 'College Fee'],
  'Travel': ['MakeMyTrip', 'Airbnb', 'Booking.com', 'IRCTC Hotels'],
  'Salary': ['Acme Corp', 'TechStart Inc', 'Global Solutions'],
  'Freelance': ['Upwork', 'Fiverr', 'Direct Client'],
  'Investments': ['Zerodha', 'Groww', 'Mutual Fund', 'FD Interest'],
  'Rental': ['Property Tenant', 'Airbnb Income'],
  'Bonus': ['Annual Bonus', 'Performance Bonus', 'Referral Bonus'],
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function generateTransactions(count = 120) {
  const txs = []
  const now = new Date()

  for (let i = 0; i < count; i++) {
    const daysAgo = randomBetween(0, 180)
    const date = subDays(now, daysAgo)
    const isIncome = Math.random() < 0.28
    const type = isIncome ? 'income' : 'expense'
    const category = pick(CATEGORIES[type])
    const merchant = pick(MERCHANTS[category])
    const amount = isIncome
      ? randomBetween(5000, 80000)
      : randomBetween(100, 8000)

    txs.push({
      id: `tx_${i}_${Date.now()}`,
      date: format(date, 'yyyy-MM-dd'),
      amount,
      category,
      type,
      merchant,
      note: '',
      status: Math.random() > 0.05 ? 'completed' : 'pending',
    })
  }

  return txs.sort((a, b) => new Date(b.date) - new Date(a.date))
}

export function getMonthlyData(transactions) {
  const months = []
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const month = subMonths(now, i)
    const label = format(month, 'MMM yy')
    const monthStart = format(startOfMonth(month), 'yyyy-MM')
    const monthTxs = transactions.filter(t => t.date.startsWith(monthStart))
    const income = monthTxs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const expenses = monthTxs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    months.push({ label, income, expenses, balance: income - expenses })
  }
  return months
}

export function getCategoryBreakdown(transactions) {
  const expenseTxs = transactions.filter(t => t.type === 'expense')
  const totals = {}
  expenseTxs.forEach(t => {
    totals[t.category] = (totals[t.category] || 0) + t.amount
  })
  return Object.entries(totals)
    .map(([name, value]) => ({ name, value, color: CATEGORY_COLORS[name] }))
    .sort((a, b) => b.value - a.value)
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}
