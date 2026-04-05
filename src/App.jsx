import { useState, useEffect } from 'react'
import { generateTransactions } from './data/mockData'
import Dashboard from './components/Dashboard'
import Transactions from './components/Transactions'
import Insights from './components/Insights'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import './index.css'

const ROLES = { ADMIN: 'admin', VIEWER: 'viewer' }

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [role, setRole] = useState('viewer')
  const [darkMode, setDarkMode] = useState(true)
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('fin_transactions')
      return saved ? JSON.parse(saved) : generateTransactions()
    } catch { return generateTransactions() }
  })
  const [filters, setFilters] = useState({
    search: '', type: 'all', category: 'all', dateRange: '6m', sortBy: 'date', sortDir: 'desc',
  })

  useEffect(() => {
    try { localStorage.setItem('fin_transactions', JSON.stringify(transactions)) } catch {}
  }, [transactions])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  const addTransaction = (tx) => setTransactions(prev => [{ ...tx, id: `tx_${Date.now()}` }, ...prev])
  const editTransaction = (id, updates) => setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))
  const deleteTransaction = (id) => setTransactions(prev => prev.filter(t => t.id !== id))
  const resetData = () => setTransactions(generateTransactions())

  const ctx = { role, transactions, filters, setFilters, addTransaction, editTransaction, deleteTransaction, darkMode, ROLES }

  return (
    <div className={`app ${darkMode ? 'dark' : 'light'}`}>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="main">
        <Header role={role} setRole={setRole} darkMode={darkMode} setDarkMode={setDarkMode} transactions={transactions} ROLES={ROLES} resetData={resetData} />
        <div className="content">
          {activeTab === 'dashboard' && <Dashboard {...ctx} />}
          {activeTab === 'transactions' && <Transactions {...ctx} />}
          {activeTab === 'insights' && <Insights {...ctx} />}
        </div>
      </div>
    </div>
  )
}
