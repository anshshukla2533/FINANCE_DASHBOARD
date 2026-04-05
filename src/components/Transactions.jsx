import { useState, useMemo, useCallback } from 'react'
import { CATEGORIES, CATEGORY_COLORS, formatCurrency } from '../data/mockData'
import './Transactions.css'

const ALL_CATEGORIES = [...CATEGORIES.income, ...CATEGORIES.expense]

function TransactionModal({ tx, onSave, onClose, ROLES, role }) {
  const [form, setForm] = useState(tx || {
    date: new Date().toISOString().split('T')[0],
    merchant: '',
    amount: '',
    category: 'Food & Dining',
    type: 'expense',
    note: '',
    status: 'completed',
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleCategoryChange = (cat) => {
    const isIncome = CATEGORIES.income.includes(cat)
    set('category', cat)
    set('type', isIncome ? 'income' : 'expense')
  }

  const handleSubmit = () => {
    if (!form.merchant || !form.amount || !form.date) return
    onSave({ ...form, amount: parseFloat(form.amount) })
    onClose()
  }

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>{tx ? 'Edit Transaction' : 'New Transaction'}</h3>
          <button className="btn-icon" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Merchant / Source</label>
              <input className="input" value={form.merchant} onChange={e => set('merchant', e.target.value)} placeholder="e.g. Swiggy, Salary..." />
            </div>
            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input className="input" type="number" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0" min="0" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Date</label>
              <input className="input" type="date" value={form.date} onChange={e => set('date', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <div className="cat-grid">
              {ALL_CATEGORIES.map(cat => (
                <button
                  key={cat}
                  className={`cat-pill ${form.category === cat ? 'active' : ''}`}
                  onClick={() => handleCategoryChange(cat)}
                  style={form.category === cat ? { background: `${CATEGORY_COLORS[cat]}20`, color: CATEGORY_COLORS[cat], borderColor: CATEGORY_COLORS[cat] } : {}}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Note (optional)</label>
            <input className="input" value={form.note} onChange={e => set('note', e.target.value)} placeholder="Add a note..." />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>
            {tx ? 'Save Changes' : 'Add Transaction'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Transactions({ transactions, filters, setFilters, addTransaction, editTransaction, deleteTransaction, role, ROLES }) {
  const [modal, setModal] = useState(null) // null | 'add' | {tx}
  const [deleteId, setDeleteId] = useState(null)

  const filtered = useMemo(() => {
    let txs = [...transactions]

    if (filters.search) {
      const q = filters.search.toLowerCase()
      txs = txs.filter(t => t.merchant.toLowerCase().includes(q) || t.category.toLowerCase().includes(q) || t.note?.toLowerCase().includes(q))
    }
    if (filters.type !== 'all') txs = txs.filter(t => t.type === filters.type)
    if (filters.category !== 'all') txs = txs.filter(t => t.category === filters.category)

    // Date range
    const now = new Date()
    const ranges = { '1m': 30, '3m': 90, '6m': 180, '1y': 365, 'all': 99999 }
    const days = ranges[filters.dateRange] || 180
    const cutoff = new Date(now - days * 24 * 60 * 60 * 1000)
    txs = txs.filter(t => new Date(t.date) >= cutoff)

    // Sort
    txs.sort((a, b) => {
      const dir = filters.sortDir === 'asc' ? 1 : -1
      if (filters.sortBy === 'date') return dir * (new Date(a.date) - new Date(b.date))
      if (filters.sortBy === 'amount') return dir * (a.amount - b.amount)
      if (filters.sortBy === 'merchant') return dir * a.merchant.localeCompare(b.merchant)
      return 0
    })

    return txs
  }, [transactions, filters])

  const toggleSort = (col) => {
    setFilters(f => ({
      ...f,
      sortBy: col,
      sortDir: f.sortBy === col ? (f.sortDir === 'desc' ? 'asc' : 'desc') : 'desc'
    }))
  }

  const handleAdd = (tx) => addTransaction(tx)
  const handleEdit = (tx) => editTransaction(tx.id, tx)
  const handleDelete = (id) => { deleteTransaction(id); setDeleteId(null) }

  const SortIcon = ({ col }) => (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ opacity: filters.sortBy === col ? 1 : 0.3 }}>
      {filters.sortBy === col && filters.sortDir === 'asc'
        ? <><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></>
        : <><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></>
      }
    </svg>
  )

  return (
    <div className="transactions-page anim-fade-up">
      {/* FILTERS */}
      <div className="card filter-bar">
        <div className="filter-row">
          <div className="search-wrap">
            <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              className="input search-input"
              placeholder="Search transactions..."
              value={filters.search}
              onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
            />
          </div>
          <select className="input filter-select" value={filters.type} onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}>
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select className="input filter-select" value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}>
            <option value="all">All Categories</option>
            {ALL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="input filter-select" value={filters.dateRange} onChange={e => setFilters(f => ({ ...f, dateRange: e.target.value }))}>
            <option value="1m">Last Month</option>
            <option value="3m">3 Months</option>
            <option value="6m">6 Months</option>
            <option value="1y">1 Year</option>
            <option value="all">All Time</option>
          </select>
          {role === ROLES.ADMIN && (
            <button className="btn btn-primary" onClick={() => setModal('add')}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add
            </button>
          )}
        </div>
        <div className="filter-meta">
          <span>{filtered.length} transactions</span>
          {(filters.search || filters.type !== 'all' || filters.category !== 'all') && (
            <button className="clear-btn" onClick={() => setFilters(f => ({ ...f, search: '', type: 'all', category: 'all' }))}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* TABLE */}
      <div className="card table-card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <p>No transactions found</p>
            <small>Try adjusting your filters</small>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="tx-table">
              <thead>
                <tr>
                  <th onClick={() => toggleSort('date')} className="sortable">
                    Date <SortIcon col="date" />
                  </th>
                  <th onClick={() => toggleSort('merchant')} className="sortable">
                    Merchant <SortIcon col="merchant" />
                  </th>
                  <th>Category</th>
                  <th>Type</th>
                  <th onClick={() => toggleSort('amount')} className="sortable right">
                    Amount <SortIcon col="amount" />
                  </th>
                  <th>Status</th>
                  {role === ROLES.ADMIN && <th></th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((tx, i) => (
                  <tr key={tx.id} style={{ animationDelay: `${i * 20}ms` }} className="tx-row">
                    <td className="mono" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{tx.date}</td>
                    <td>
                      <div className="merchant-cell">
                        <div className="tx-dot" style={{ background: CATEGORY_COLORS[tx.category] }} />
                        <span className="merchant-name">{tx.merchant}</span>
                        {tx.note && <span className="tx-note">{tx.note}</span>}
                      </div>
                    </td>
                    <td><span className="tag">{tx.category}</span></td>
                    <td>
                      <span className={`badge ${tx.type === 'income' ? 'badge-green' : 'badge-red'}`}>
                        {tx.type}
                      </span>
                    </td>
                    <td className={`amount-cell mono ${tx.type}`}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </td>
                    <td>
                      <span className={`badge ${tx.status === 'completed' ? 'badge-accent' : 'badge-muted'}`}>
                        {tx.status}
                      </span>
                    </td>
                    {role === ROLES.ADMIN && (
                      <td className="actions-cell">
                        <button className="btn-icon sm" onClick={() => setModal(tx)} title="Edit">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                          </svg>
                        </button>
                        <button className="btn-icon sm danger" onClick={() => setDeleteId(tx.id)} title="Delete">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
                          </svg>
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODALS */}
      {modal && (
        <TransactionModal
          tx={modal === 'add' ? null : modal}
          onSave={modal === 'add' ? handleAdd : handleEdit}
          onClose={() => setModal(null)}
          role={role}
          ROLES={ROLES}
        />
      )}

      {deleteId && (
        <div className="overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" style={{ width: 360 }} onClick={e => e.stopPropagation()}>
            <h3 style={{ marginBottom: 12 }}>Delete Transaction?</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
              This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteId)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
