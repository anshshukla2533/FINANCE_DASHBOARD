import { useState } from 'react'
import { formatCurrency } from '../data/mockData'
import './Header.css'

export default function Header({ role, setRole, darkMode, setDarkMode, transactions, ROLES, resetData }) {
  const [exporting, setExporting] = useState(false)

  const exportCSV = () => {
    setExporting(true)
    const headers = ['Date', 'Merchant', 'Category', 'Type', 'Amount', 'Status']
    const rows = transactions.map(t => [t.date, t.merchant, t.category, t.type, t.amount, t.status])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'fintrack_export.csv'; a.click()
    URL.revokeObjectURL(url)
    setTimeout(() => setExporting(false), 1000)
  }

  const PAGE_TITLES = { dashboard: 'Overview', transactions: 'Transactions', insights: 'Insights' }

  return (
    <header className="header">
      <div className="header-left">
        <div className="header-greeting">
          <span className="greeting-time">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </span>
        </div>
      </div>
      <div className="header-right">
        <div className="role-switcher">
          <span className="role-label">Role</span>
          <div className="role-toggle">
            <button
              className={`role-btn ${role === ROLES.VIEWER ? 'active' : ''}`}
              onClick={() => setRole(ROLES.VIEWER)}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
              </svg>
              Viewer
            </button>
            <button
              className={`role-btn ${role === ROLES.ADMIN ? 'active' : ''}`}
              onClick={() => setRole(ROLES.ADMIN)}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              Admin
            </button>
          </div>
        </div>

        <button className="btn btn-ghost header-btn" onClick={exportCSV} disabled={exporting}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          {exporting ? 'Exporting...' : 'Export'}
        </button>

        <button className="btn-icon" onClick={() => setDarkMode(!darkMode)} title="Toggle theme">
          {darkMode ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
            </svg>
          )}
        </button>
      </div>
    </header>
  )
}
