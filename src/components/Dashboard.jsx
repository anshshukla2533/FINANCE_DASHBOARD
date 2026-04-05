import { useMemo } from 'react'
import { formatCurrency, getMonthlyData, getCategoryBreakdown, CATEGORY_COLORS } from '../data/mockData'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { subMonths, format, startOfMonth } from 'date-fns'
import './Dashboard.css'

function StatCard({ label, value, sub, trend, icon, color, delay = 0 }) {
  const isPos = trend > 0
  return (
    <div className="stat-card anim-fade-up" style={{ animationDelay: `${delay}ms` }}>
      <div className="stat-header">
        <span className="stat-label">{label}</span>
        <div className="stat-icon" style={{ background: `${color}18`, color }}>{icon}</div>
      </div>
      <div className="stat-value mono">{value}</div>
      {trend !== undefined && (
        <div className={`stat-trend ${isPos ? 'up' : 'down'}`}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            {isPos
              ? <><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></>
              : <><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></>
            }
          </svg>
          <span>{Math.abs(trend).toFixed(1)}% vs last month</span>
        </div>
      )}
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <div className="tooltip-label">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="tooltip-row" style={{ color: p.color }}>
          <span>{p.name}:</span>
          <span className="mono">{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <div className="tooltip-label">{payload[0].name}</div>
      <div className="tooltip-row" style={{ color: payload[0].payload.color }}>
        <span className="mono">{formatCurrency(payload[0].value)}</span>
      </div>
    </div>
  )
}

export default function Dashboard({ transactions, role, ROLES }) {
  const stats = useMemo(() => {
    const now = new Date()
    const thisMonth = format(startOfMonth(now), 'yyyy-MM')
    const lastMonth = format(startOfMonth(subMonths(now, 1)), 'yyyy-MM')

    const thisIncome = transactions.filter(t => t.type === 'income' && t.date.startsWith(thisMonth)).reduce((s, t) => s + t.amount, 0)
    const lastIncome = transactions.filter(t => t.type === 'income' && t.date.startsWith(lastMonth)).reduce((s, t) => s + t.amount, 0)
    const thisExpense = transactions.filter(t => t.type === 'expense' && t.date.startsWith(thisMonth)).reduce((s, t) => s + t.amount, 0)
    const lastExpense = transactions.filter(t => t.type === 'expense' && t.date.startsWith(lastMonth)).reduce((s, t) => s + t.amount, 0)

    const totalBalance = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
      - transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)

    const incomeTrend = lastIncome > 0 ? ((thisIncome - lastIncome) / lastIncome) * 100 : 0
    const expenseTrend = lastExpense > 0 ? ((thisExpense - lastExpense) / lastExpense) * 100 : 0

    return { totalBalance, thisIncome, thisExpense, incomeTrend, expenseTrend, savingsRate: thisIncome > 0 ? ((thisIncome - thisExpense) / thisIncome * 100).toFixed(0) : 0 }
  }, [transactions])

  const monthlyData = useMemo(() => getMonthlyData(transactions), [transactions])
  const categoryData = useMemo(() => getCategoryBreakdown(transactions).slice(0, 6), [transactions])

  const recentTxs = transactions.slice(0, 5)

  return (
    <div className="dashboard">
      {/* STATS GRID */}
      <div className="stats-grid">
        <StatCard
          label="Total Balance" delay={0}
          value={formatCurrency(stats.totalBalance)}
          sub={`Savings rate: ${stats.savingsRate}%`}
          color="var(--accent)"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>}
        />
        <StatCard
          label="Monthly Income" delay={60}
          value={formatCurrency(stats.thisIncome)}
          trend={stats.incomeTrend}
          color="var(--green)"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>}
        />
        <StatCard
          label="Monthly Expenses" delay={120}
          value={formatCurrency(stats.thisExpense)}
          trend={stats.expenseTrend}
          color="var(--red)"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>}
        />
        <StatCard
          label="Net Savings" delay={180}
          value={formatCurrency(stats.thisIncome - stats.thisExpense)}
          sub="This month"
          color="var(--blue)"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>}
        />
      </div>

      {/* CHARTS ROW */}
      <div className="charts-row">
        {/* Area Chart */}
        <div className="card chart-card anim-fade-up" style={{ animationDelay: '200ms' }}>
          <div className="section-header">
            <h3 className="section-title">Balance Trend</h3>
            <span className="badge badge-accent">6 months</span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={monthlyData} margin={{ top: 10, right: 4, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--green)" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="var(--green)" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--red)" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="var(--red)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="income" name="Income" stroke="var(--green)" strokeWidth={2} fill="url(#incGrad)" dot={false} />
              <Area type="monotone" dataKey="expenses" name="Expenses" stroke="var(--red)" strokeWidth={2} fill="url(#expGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="card chart-card pie-card anim-fade-up" style={{ animationDelay: '260ms' }}>
          <div className="section-header">
            <h3 className="section-title">Spending Breakdown</h3>
          </div>
          <div className="pie-wrap">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {categoryData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="var(--bg-card)" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-legend">
              {categoryData.map((d, i) => (
                <div key={i} className="legend-row">
                  <span className="legend-dot" style={{ background: d.color }} />
                  <span className="legend-name">{d.name}</span>
                  <span className="legend-val mono">{formatCurrency(d.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* BAR CHART */}
      <div className="card anim-fade-up" style={{ animationDelay: '300ms' }}>
        <div className="section-header">
          <h3 className="section-title">Monthly Comparison</h3>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthlyData} margin={{ top: 10, right: 4, left: 0, bottom: 0 }} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="income" name="Income" fill="var(--green)" radius={[4,4,0,0]} opacity={0.85} />
            <Bar dataKey="expenses" name="Expenses" fill="var(--red)" radius={[4,4,0,0]} opacity={0.85} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* RECENT TRANSACTIONS */}
      <div className="card anim-fade-up" style={{ animationDelay: '360ms' }}>
        <div className="section-header">
          <h3 className="section-title">Recent Transactions</h3>
          <span className="badge badge-muted">{recentTxs.length} of {transactions.length}</span>
        </div>
        {recentTxs.length === 0 ? (
          <div className="empty-state">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <p>No transactions yet</p>
          </div>
        ) : (
          <div className="recent-list">
            {recentTxs.map(tx => (
              <div key={tx.id} className="recent-row">
                <div className="tx-icon" style={{ background: `${CATEGORY_COLORS[tx.category]}18`, color: CATEGORY_COLORS[tx.category] }}>
                  {tx.type === 'income' ? '↑' : '↓'}
                </div>
                <div className="tx-info">
                  <div className="tx-merchant">{tx.merchant}</div>
                  <div className="tx-meta">{tx.category} · {tx.date}</div>
                </div>
                <div className={`tx-amount mono ${tx.type === 'income' ? 'income' : 'expense'}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
