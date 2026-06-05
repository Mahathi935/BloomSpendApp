import React, { useState } from 'react';
import { CATEGORY_ICONS } from './Dashboard';

export default function SplitsTracker({ 
  transactions, 
  friends, 
  onAddFriend, 
  onRemoveFriend, 
  onSettleFriend 
}) {
  const [newFriend, setNewFriend] = useState('');

  // 1. Calculate how much each friend owes the user, and total owed
  // A transaction with a split has transaction.split = { totalAmount, sharePerPerson, people: [{name, settled}], settled }
  // Only search expenses (since splits are only on expenses)
  const activeSplits = transactions.filter(t => t.type === 'Expense' && t.split);

  // Total amount that others owe the user
  let totalOwed = 0;
  const friendBalances = {}; // name -> balance

  // Initialize friends list
  friends.forEach(f => {
    friendBalances[f] = 0;
  });

  activeSplits.forEach(t => {
    t.split.people.forEach(p => {
      if (!p.settled) {
        const share = p.amount !== undefined ? p.amount : (t.split.sharePerPerson || 0);
        totalOwed += share;
        friendBalances[p.name] = (friendBalances[p.name] || 0) + share;
      }
    });
  });

  const handleAddFriendLocal = (e) => {
    e.preventDefault();
    if (!newFriend.trim()) return;
    onAddFriend(newFriend.trim());
    setNewFriend('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', animation: 'fadeIn 0.3s ease-out' }}>
      
      {/* Owed Summary Card */}
      <div className="split-summary-card">
        <div className="split-summary-icon">🤝</div>
        <div className="split-summary-details">
          <span className="flow-label" style={{ color: 'var(--text-secondary)' }}>TOTAL OWED TO YOU</span>
          <span className="split-summary-val">
            ₹{totalOwed.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* Friends Manager */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <span className="card-section-title">Manage Friends</span>
        <form onSubmit={handleAddFriendLocal} className="add-friend-box">
          <input 
            type="text" 
            placeholder="Add new friend by name..." 
            className="text-input"
            value={newFriend}
            onChange={(e) => setNewFriend(e.target.value)}
            style={{ flex: 1, padding: '10px 14px' }}
          />
          <button type="submit" className="small-btn">Add Friend</button>
        </form>

        <div className="friends-chip-container" style={{ marginTop: '8px' }}>
          {friends.length === 0 ? (
            <span style={{ fontSize: '12px', color: 'var(--text-light)', fontStyle: 'italic', padding: '4px' }}>
              No friends in your list yet.
            </span>
          ) : (
            friends.map(name => {
              const balance = friendBalances[name] || 0;
              return (
                <div key={name} className="friend-chip">
                  <span>{name}</span>
                  {balance > 0 && (
                    <strong style={{ color: 'var(--accent-rose)', fontSize: '11px' }}>
                      (owes ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                    </strong>
                  )}
                  <button 
                    onClick={() => onRemoveFriend(name)} 
                    className="friend-chip-remove"
                    title="Remove friend"
                  >
                    ×
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Active splits list */}
      <div>
        <span className="card-section-title">Active Shared Bills</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '12px' }}>
          {activeSplits.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">💸</span>
              <span className="empty-text">No active splits. Switch on "split bill" when adding an expense!</span>
            </div>
          ) : (
            activeSplits.map(t => (
              <div key={t.id} className="split-group-card">
                <div className="split-group-header">
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span style={{ fontSize: '24px' }}>
                      {CATEGORY_ICONS[t.category] || '💸'}
                    </span>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span className="split-group-title">{t.category}</span>
                      {t.description && (
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                          {t.description}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>
                      ₹{t.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <div className="split-group-amount">
                      {t.split.sharePerPerson 
                        ? `₹${t.split.sharePerPerson.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} each` 
                        : 'Custom split'}
                    </div>
                  </div>
                </div>

                <div className="split-members-list">
                  {t.split.people.map(p => (
                    <div 
                      key={p.name} 
                      className={`split-member-item ${p.settled ? 'settled' : ''}`}
                    >
                      <div className="member-info">
                        <div className="member-avatar">
                          {p.name.charAt(0).toUpperCase()}
                        </div>
                        <span>{p.name}</span>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span className="member-share">
                          ₹{(p.amount !== undefined ? p.amount : t.split.sharePerPerson).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        {p.settled ? (
                          <span className="settle-status">
                            ✓ Paid
                          </span>
                        ) : (
                          <button 
                            className="settle-btn"
                            onClick={() => onSettleFriend(t.id, p.name)}
                          >
                            Mark Paid
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
