import React, { useState } from 'react';
import { CATEGORY_ICONS } from './Dashboard';

const EXPENSE_CATEGORIES = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Rent', 'Utilities', 'Others'];
const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investment', 'Gift', 'Other Income'];

export default function AddTransaction({ friends, onAddTransaction, onAddFriend, onTabChange }) {
  const [type, setType] = useState('Expense'); // 'Expense' | 'Income'
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  
  // Splitwise options
  const [isSplit, setIsSplit] = useState(false);
  const [selectedFriends, setSelectedFriends] = useState([]);
  const [newFriendName, setNewFriendName] = useState('');
  
  // Custom split options (Unequal splits)
  const [splitMode, setSplitMode] = useState('equal'); // 'equal' | 'unequal'
  const [customShares, setCustomShares] = useState({}); // friendName -> amountString

  const handleTypeChange = (newType) => {
    setType(newType);
    setCategory(newType === 'Expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
    // Reset splits if switching to Income
    if (newType === 'Income') {
      setIsSplit(false);
    }
  };

  const handleFriendToggle = (friendName) => {
    if (selectedFriends.includes(friendName)) {
      setSelectedFriends(selectedFriends.filter(f => f !== friendName));
    } else {
      setSelectedFriends([...selectedFriends, friendName]);
    }
  };

  const handleAddFriendLocal = (e) => {
    e.preventDefault();
    if (!newFriendName.trim()) return;
    
    // Call parent to add globally
    onAddFriend(newFriendName.trim());
    
    // Automatically select the newly created friend in the split list
    setSelectedFriends([...selectedFriends, newFriendName.trim()]);
    setNewFriendName('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    const transactionData = {
      id: Date.now().toString(),
      type,
      amount: parseFloat(amount),
      category,
      description: description.trim(),
      date: new Date().toISOString(),
    };

    if (type === 'Expense' && isSplit && selectedFriends.length > 0) {
      if (splitMode === 'equal') {
        // Equal Split
        const totalPeopleCount = selectedFriends.length + 1; // User + friends
        const sharePerPerson = parseFloat((parseFloat(amount) / totalPeopleCount).toFixed(2));
        
        transactionData.split = {
          totalAmount: parseFloat(amount),
          sharePerPerson,
          people: selectedFriends.map(name => ({
            name,
            amount: sharePerPerson,
            settled: false
          })),
          settled: false
        };
      } else {
        // Unequal Split
        let totalFriendShares = 0;
        const people = selectedFriends.map(name => {
          const friendAmt = parseFloat(customShares[name] || 0);
          totalFriendShares += friendAmt;
          return {
            name,
            amount: friendAmt,
            settled: false
          };
        });

        if (totalFriendShares > parseFloat(amount)) {
          alert("Total friends' shares cannot exceed the total transaction amount!");
          return;
        }

        transactionData.split = {
          totalAmount: parseFloat(amount),
          people,
          settled: false
        };
      }
    }

    onAddTransaction(transactionData);
    
    // Reset form
    setAmount('');
    setDescription('');
    setIsSplit(false);
    setSelectedFriends([]);
    setCustomShares({});
    setSplitMode('equal');
    
    // Route back to dashboard
    onTabChange('Dashboard');
  };

  // Calculate split share live preview for equal split
  const numSelected = selectedFriends.length;
  const splitPreviewAmount = amount && parseFloat(amount) > 0 && numSelected > 0
    ? (parseFloat(amount) / (numSelected + 1)).toFixed(2)
    : '0.00';

  // Calculate live preview for unequal split
  const totalFriendsShare = selectedFriends.reduce((sum, name) => sum + parseFloat(customShares[name] || 0), 0);
  const userShare = amount ? parseFloat(amount) - totalFriendsShare : 0;

  return (
    <div className="form-card">
      <div className="form-toggle">
        <button 
          type="button"
          className={`toggle-btn ${type === 'Expense' ? 'active' : ''}`}
          onClick={() => handleTypeChange('Expense')}
        >
          Expense
        </button>
        <button 
          type="button"
          className={`toggle-btn ${type === 'Income' ? 'active' : ''}`}
          onClick={() => handleTypeChange('Income')}
        >
          Income
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Amount Input */}
        <div className="input-group">
          <span className="input-label">Amount</span>
          <div className="amount-input-container">
            <span className="currency-symbol">₹</span>
            <input 
              type="number" 
              step="0.01"
              min="0"
              placeholder="0.00"
              className="amount-input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Category Grid */}
        <div className="input-group">
          <span className="input-label">Category</span>
          <div className="category-grid">
            {(type === 'Expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map(cat => (
              <div 
                key={cat} 
                className={`category-select-item ${category === cat ? 'selected' : ''}`}
                onClick={() => setCategory(cat)}
              >
                <div className="category-select-icon">
                  {CATEGORY_ICONS[cat] || '💸'}
                </div>
                <span className="category-select-label">{cat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Optional Description */}
        <div className="input-group">
          <span className="input-label">Description (Optional)</span>
          <input 
            type="text" 
            placeholder="e.g. Lunch with team, monthly salary"
            className="text-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Splitwise options (only for Expenses) */}
        {type === 'Expense' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="split-section-header">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>
                  Paid for everyone? (Split bill)
                </span>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  Friends will owe you later
                </span>
              </div>
              <label className="switch">
                <input 
                  type="checkbox" 
                  checked={isSplit}
                  onChange={(e) => setIsSplit(e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>

            {isSplit && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', animation: 'fadeIn 0.2s ease-out' }}>
                
                {/* Split Mode Selector Toggle */}
                <div className="form-toggle" style={{ marginBottom: '4px' }}>
                  <button 
                    type="button"
                    className={`toggle-btn ${splitMode === 'equal' ? 'active' : ''}`}
                    style={{ fontSize: '11px', padding: '6px 10px' }}
                    onClick={() => setSplitMode('equal')}
                  >
                    Equally
                  </button>
                  <button 
                    type="button"
                    className={`toggle-btn ${splitMode === 'unequal' ? 'active' : ''}`}
                    style={{ fontSize: '11px', padding: '6px 10px' }}
                    onClick={() => setSplitMode('unequal')}
                  >
                    Unequally
                  </button>
                </div>

                {friends.length === 0 ? (
                  <div className="empty-state" style={{ padding: '16px', borderRadius: '12px' }}>
                    <span style={{ fontSize: '12px' }}>No friends added yet. Add below to start splitting:</span>
                  </div>
                ) : (
                  <>
                    <span className="input-label">Select Friends in Split</span>
                    <div className="friends-checklist" style={{ maxHeight: '180px' }}>
                      {friends.map(name => {
                        const isChecked = selectedFriends.includes(name);
                        return (
                          <div 
                            key={name}
                            className={`friend-check-item ${isChecked ? 'checked' : ''}`}
                            onClick={() => handleFriendToggle(name)}
                            style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'stretch', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '4px' }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div className="friend-check-left">
                                <div className="checkbox-custom">
                                  <span className="check-mark"></span>
                                </div>
                                <span className="friend-check-name">{name}</span>
                              </div>
                              <span style={{ fontSize: '11px', color: isChecked ? 'var(--primary)' : 'var(--text-light)', fontWeight: isChecked ? '600' : '400' }}>
                                {isChecked ? 'Included' : 'Excluded'}
                              </span>
                            </div>

                            {/* Custom individual share amount */}
                            {isChecked && splitMode === 'unequal' && (
                              <div 
                                style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingLeft: '28px', marginTop: '4px' }}
                                onClick={(e) => e.stopPropagation()} // Prevent toggling checkbox
                              >
                                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Owes: ₹</span>
                                <input 
                                  type="number"
                                  placeholder="0.00"
                                  value={customShares[name] || ''}
                                  onChange={(e) => setCustomShares({ ...customShares, [name]: e.target.value })}
                                  className="text-input"
                                  style={{ padding: '4px 8px', fontSize: '12px', width: '90px' }}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Inline Add Friend Form */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input 
                    type="text" 
                    placeholder="New friend name" 
                    className="text-input" 
                    style={{ padding: '8px 12px', fontSize: '12px' }}
                    value={newFriendName}
                    onChange={(e) => setNewFriendName(e.target.value)}
                  />
                  <button 
                    type="button" 
                    className="small-btn"
                    onClick={handleAddFriendLocal}
                    style={{ padding: '8px 12px' }}
                  >
                    Add
                  </button>
                </div>

                {/* Split calculation summary */}
                {splitMode === 'equal' && numSelected > 0 && (
                  <div className="split-share-info">
                    You + {numSelected} friends. Each pays <strong>₹{splitPreviewAmount}</strong>
                  </div>
                )}

                {splitMode === 'unequal' && numSelected > 0 && (
                  <div className="split-share-info" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <div>Friends owe: <strong>₹{totalFriendsShare.toFixed(2)}</strong></div>
                    <div style={{ opacity: 0.8 }}>Your share: <strong>₹{userShare.toFixed(2)}</strong></div>
                  </div>
                )}

              </div>
            )}
          </div>
        )}

        {/* Submit */}
        <button type="submit" className="submit-btn" style={{ marginTop: '10px' }}>
          Add {type}
        </button>
      </form>
    </div>
  );
}
