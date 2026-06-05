import React, { useState } from 'react';

// Expense Category Icons map
export const CATEGORY_ICONS = {
  // Expenses
  Food: '🍔',
  Transport: '🚗',
  Shopping: '🛍️',
  Entertainment: '🎬',
  Rent: '🏠',
  Utilities: '⚡',
  Others: '📦',
  
  // Income
  Salary: '💼',
  Freelance: '💻',
  Investment: '📈',
  Gift: '🎁',
  'Other Income': '💵'
};

export default function Dashboard({ transactions, onDeleteTransaction }) {
  const [filter, setFilter] = useState('All'); // 'All' | 'Income' | 'Expense'

  // Calculate totals
  const totalIncome = transactions
    .filter(t => t.type === 'Income')
    .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

  // When friends pay back, it reduces the user's out-of-pocket expense
  const totalExpense = transactions
    .filter(t => t.type === 'Expense')
    .reduce((sum, t) => {
      const settledPayback = t.split
        ? t.split.people
            .filter(p => p.settled)
            .reduce((s, p) => s + parseFloat(p.amount !== undefined ? p.amount : (t.split.sharePerPerson || 0)), 0)
        : 0;
      return sum + (parseFloat(t.amount || 0) - settledPayback);
    }, 0);

  const netBalance = totalIncome - totalExpense;

  // Filtered transactions
  const filteredTransactions = transactions.filter(t => {
    if (filter === 'All') return true;
    return t.type === filter;
  });

  const formatDate = (dateString) => {
    const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease-out' }}>
      {/* Balance Summary Card */}
      <div className="balance-card">
        <div className="balance-header">
          <span className="balance-label">NET BALANCE</span>
          <span className="balance-amount">
            {netBalance >= 0 ? '' : '-'}₹{Math.abs(netBalance).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        
        <div className="cash-flow-summary">
          <div className="flow-item">
            <div className="flow-icon income">↓</div>
            <div className="flow-details">
              <span className="flow-label">INCOME</span>
              <span className="flow-val income">₹{totalIncome.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>
          
          <div className="flow-item">
            <div className="flow-icon expense">↑</div>
            <div className="flow-details">
              <span className="flow-label">EXPENSES</span>
              <span className="flow-val expense">₹{totalExpense.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Transactions Section */}
      <div>
        <div className="card-section-title">
          <span>Transactions</span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <span 
              className={`title-link ${filter === 'All' ? 'active-filter' : ''}`} 
              onClick={() => setFilter('All')}
              style={{ fontWeight: filter === 'All' ? '700' : '500', opacity: filter === 'All' ? 1 : 0.6 }}
            >
              All
            </span>
            <span style={{ color: 'var(--text-light)' }}>|</span>
            <span 
              className={`title-link ${filter === 'Income' ? 'active-filter' : ''}`} 
              onClick={() => setFilter('Income')}
              style={{ fontWeight: filter === 'Income' ? '700' : '500', opacity: filter === 'Income' ? 1 : 0.6 }}
            >
              Income
            </span>
            <span style={{ color: 'var(--text-light)' }}>|</span>
            <span 
              className={`title-link ${filter === 'Expense' ? 'active-filter' : ''}`} 
              onClick={() => setFilter('Expense')}
              style={{ fontWeight: filter === 'Expense' ? '700' : '500', opacity: filter === 'Expense' ? 1 : 0.6 }}
            >
              Expenses
            </span>
          </div>
        </div>

        <div className="transactions-list" style={{ marginTop: '12px' }}>
          {filteredTransactions.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🌱</span>
              <span className="empty-text">No transactions logged yet. Add your first expense or income!</span>
            </div>
          ) : (
            filteredTransactions.map(t => (
              <div key={t.id} className="transaction-item">
                <div className="item-left">
                  <div className="item-category-icon">
                    {CATEGORY_ICONS[t.category] || '💸'}
                  </div>
                  <div className="item-details">
                    <span className="item-title">{t.category}</span>
                    {t.description && <span className="item-desc">{t.description}</span>}
                    <span className="item-meta">{formatDate(t.date)}</span>
                  </div>
                </div>
                
                <div className="item-right">
                  <span className={`item-amount ${t.type === 'Income' ? 'income' : 'expense'}`}>
                    {t.type === 'Income' ? '+' : '-'}₹{parseFloat(t.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  {t.split && (
                    <span className={`split-tag ${t.split.settled ? 'settled' : ''}`}>
                      {t.split.settled ? 'Settled Split' : `Split with ${t.split.people.length}`}
                    </span>
                  )}
                  <button 
                    onClick={() => onDeleteTransaction(t.id)} 
                    style={{
                      background: 'none', 
                      border: 'none', 
                      color: 'var(--text-light)', 
                      fontSize: '10px', 
                      cursor: 'pointer',
                      marginTop: '4px'
                    }}
                    title="Delete transaction"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
