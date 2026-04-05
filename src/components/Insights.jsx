import { useMemo } from 'react'
import { formatCurrency, getCategoryBreakdown, getMonthlyData, CATEGORY_COLORS } from '../data/mockData'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts'
import { subMonths, format, startOfMonth } from 'date-fns'
import './Insights.css'

function InsightCard({ icon, title, value, desc, color, delay = 0 }) {
  return (
    <div className="insight-card anim-fade-up" style={{ animationDelay: `${delay}ms` }}>
      <div className="insight-icon" style={{ background: `${color}15`, color }}>{icon}</div>
      <div className="insight-body">
        <div className="insight-title">{title}</div>
        <div className="insight-value">{value}</div>
        <div className="insight-desc">{desc}</div>
      </div>
    </div>
  )
}

export default function Insights({ transactions }) {
  const stats = useMemo(() => {
    const now = new Date()
    const thisMonth = format(startOfMonth(now), 'yyyy-MM')
    const lastMonth = format(startOfMonth(subMonths(now, 1)), 'yyyy-MM')

    const thisExp = transactions.filter(t => t.type === 'expense' && t.date.startsWith(thisMonth))
    const lastExp = transactions.filter(t => t.type === 'expense' && t.date.startsWith(lastMonth))
    const thisInc = transactions.filter(t => t.type === 'income' && t.date.startsWith(thisMonth))

    const totalThisExp = thisExp.reduce((s, t) => s + t.amount, 0)
    const totalLastExp = lastExp.reduce((s, t) => s + t.amount, 0)
    const totalThisInc = thisInc.reduce((s, t) => s + t.amount, 0)

    const catBreakdown = getCategoryBreakdown(transactions)
    const topCat = catBreakdown[0]

    // Avg daily expense this month
    const daysInMonth = new Date().getDate()
    const avgDaily = totalThisExp / daysInMonth

    // Largest single expense
    const sortedByAmount = [...transactions.filter(t => t.type === 'expense')].sort((a, b) => b.amount - a.amount)
    const biggestExpense = sortedByAmount[0]

    // Spending change
    const spendingChange = totalLastExp > 0 ? ((totalThisExp - totalLastExp) / totalLastExp * 100) : 0

    // Monthly savings
    const savings = totalThisInc - totalThisExp

    // Category radar data
    const expenseCategories = catBreakdown.filter(c => c.value > 0).slice(0, 7)
    const maxVal = Math.max(...expenseCategories.map(c => c.value))
    const radarData = expenseCategories.map(c => ({ category: c.name.split(' ')[0], value: Math.round(c.value / maxVal * 100) }))

    // Top merchants
    const merchantTotals = {}
    transactions.filter(t => t.type === 'expense').forEach(t => {
      merchantTotals[t.merchant] = (merchantTotals[t.merchant] || 0) + t.amount
    })
    const topMerchants = Object.entries(merchantTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, total]) => ({ name, total }))

    return { catBreakdown, topCat, avgDaily, biggestExpense, spendingChange, savings, totalThisExp, totalThisInc, radarData, topMerchants }
  }, [transactions])

  const monthlyData = useMemo(() => getMonthlyData(transactions), [transactions])

  return (
    <div className="insights-page">
      {/* INSIGHT CARDS */}
      <div className="insight-cards">
        <InsightCard
          delay={0} color="var(--red)"
          title="Top Spending Category"
          value={stats.topCat?.name || '—'}
          desc={stats.topCat ? `${formatCurrency(stats.topCat.value)} total` : 'No data'}
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>}
        />
        <InsightCard
          delay={60} color={stats.spendingChange > 0 ? 'var(--red)' : 'var(--green)'}
          title="vs Last Month"
          value={`${stats.spendingChange > 0 ? '+' : ''}${stats.spendingChange.toFixed(1)}%`}
          desc={`Spending ${stats.spendingChange > 0 ? 'increased' : 'decreased'} this month`}
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/></svg>}
        />
        <InsightCard
          delay={120} color="var(--yellow)"
          title="Avg Daily Spend"
          value={formatCurrency(stats.avgDaily)}
          desc="This month so far"
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>}
        />
        <InsightCard
          delay={180} color={stats.savings >= 0 ? 'var(--green)' : 'var(--red)'}
          title="Net Savings"
          value={formatCurrency(Math.abs(stats.savings))}
          desc={stats.savings >= 0 ? 'Saved this month 🎉' : 'Overspent this month'}
          icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2a10 10 0 110 20A10 10 0 0112 2z"/><path d="M12 6v6l4 2"/></svg>}
        />
      </div>

      <div className="insights-grid">
        {/* CATEGORY BAR */}
        <div className="card anim-fade-up" style={{ animationDelay: '200ms' }}>
          <h3 className="section-title" style={{ marginBottom: 20 }}>Category Breakdown</h3>
          <div className="cat-bars">
            {stats.catBreakdown.slice(0, 8).map(cat => {
              const max = stats.catBreakdown[0]?.value || 1
              const pct = (cat.value / max * 100).toFixed(0)
              return (
                <div key={cat.name} className="cat-bar-row">
                  <div className="cat-bar-label">
                    <span>{cat.name}</span>
                    <span className="mono cat-bar-val">{formatCurrency(cat.value)}</span>
                  </div>
                  <div className="cat-bar-track">
                    <div
                      className="cat-bar-fill"
                      style={{ width: `${pct}%`, background: cat.color }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* TOP MERCHANTS */}
        <div className="card anim-fade-up" style={{ animationDelay: '240ms' }}>
          <h3 className="section-title" style={{ marginBottom: 20 }}>Top Merchants</h3>
          <div className="merchant-list">
            {stats.topMerchants.map((m, i) => (
              <div key={m.name} className="merchant-row">
                <div className="merchant-rank">#{i + 1}</div>
                <div className="merchant-info">
                  <span className="merchant-name-lg">{m.name}</span>
                </div>
                <span className="mono merchant-total">{formatCurrency(m.total)}</span>
              </div>
            ))}
          </div>

          {/* BIGGEST EXPENSE */}
          {stats.biggestExpense && (
            <>
              <div className="divider" />
              <div className="big-expense-card">
                <div className="big-expense-label">Biggest Single Expense</div>
                <div className="big-expense-merchant">{stats.biggestExpense.merchant}</div>
                <div className="big-expense-meta">
                  <span className="tag">{stats.biggestExpense.category}</span>
                  <span className="mono" style={{ color: 'var(--red)', fontSize: 16, fontWeight: 600 }}>
                    {formatCurrency(stats.biggestExpense.amount)}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 4 }}>
                  {stats.biggestExpense.date}
                </div>
              </div>
            </>
          )}
        </div>

        {/* MONTHLY TABLE */}
        <div className="card anim-fade-up" style={{ animationDelay: '280ms', gridColumn: '1 / -1' }}>
          <h3 className="section-title" style={{ marginBottom: 20 }}>6-Month Summary</h3>
          <div className="summary-table-wrap">
            <table className="summary-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Income</th>
                  <th>Expenses</th>
                  <th>Net</th>
                  <th>Savings Rate</th>
                </tr>
              </thead>
              <tbody>
                {monthlyData.map(m => {
                  const net = m.income - m.expenses
                  const rate = m.income > 0 ? (net / m.income * 100) : 0
                  return (
                    <tr key={m.label}>
                      <td className="mono" style={{ fontWeight: 600 }}>{m.label}</td>
                      <td className="mono" style={{ color: 'var(--green)' }}>+{formatCurrency(m.income)}</td>
                      <td className="mono" style={{ color: 'var(--red)' }}>-{formatCurrency(m.expenses)}</td>
                      <td className={`mono ${net >= 0 ? 'pos' : 'neg'}`} style={{ color: net >= 0 ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                        {net >= 0 ? '+' : ''}{formatCurrency(net)}
                      </td>
                      <td>
                        <div className="rate-bar-wrap">
                          <div className="rate-bar">
                            <div
                              className="rate-fill"
                              style={{ width: `${Math.max(0, Math.min(100, rate))}%`, background: rate >= 20 ? 'var(--green)' : rate >= 0 ? 'var(--yellow)' : 'var(--red)' }}
                            />
                          </div>
                          <span className="mono rate-val">{rate.toFixed(0)}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
