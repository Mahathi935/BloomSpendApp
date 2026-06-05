import React, { useState, useEffect } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import AddTransaction from './components/AddTransaction';
import SplitsTracker from './components/SplitsTracker';

function App() {
  const [activeTab, setActiveTab] = useState('Dashboard'); // 'Dashboard' | 'Add' | 'Splits'

  // Load initial state from LocalStorage or use beautiful default demo data
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('bloom_transactions');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error parsing transactions", e);
      }
    }
    // Beautiful starting demo transactions
    return [
      {
        id: 'demo-1',
        type: 'Income',
        amount: 3200,
        category: 'Salary',
        description: 'Monthly pay',
        date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() // 4 days ago
      },
      {
        id: 'demo-2',
        type: 'Expense',
        amount: 85.50,
        category: 'Food',
        description: 'Sushi dinner with team',
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
        split: {
          totalAmount: 85.50,
          sharePerPerson: 28.50,
          people: [
            { name: 'Alex', settled: false },
            { name: 'Sarah', settled: false }
          ],
          settled: false
        }
      },
      {
        id: 'demo-3',
        type: 'Expense',
        amount: 12.00,
        category: 'Transport',
        description: 'Taxi ride home',
        date: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString() // 12 hrs ago
      }
    ];
  });

  const [friends, setFriends] = useState(() => {
    const saved = localStorage.getItem('bloom_friends');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error parsing friends", e);
      }
    }
    return ['Alex', 'Sarah', 'Jordan'];
  });

  // Persist transactions to local storage
  useEffect(() => {
    localStorage.setItem('bloom_transactions', JSON.stringify(transactions));
  }, [transactions]);

  // Persist friends list to local storage
  useEffect(() => {
    localStorage.setItem('bloom_friends', JSON.stringify(friends));
  }, [friends]);

  // Handlers
  const handleAddTransaction = (newTx) => {
    setTransactions(prev => [newTx, ...prev]);
  };

  const handleDeleteTransaction = (id) => {
    if (window.confirm("Are you sure you want to delete this transaction?")) {
      setTransactions(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleAddFriend = (name) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    if (friends.includes(cleanName)) {
      alert("A friend with this name already exists.");
      return;
    }
    setFriends(prev => [...prev, cleanName]);
  };

  const handleRemoveFriend = (name) => {
    // Check if friend has any active (unsettled) splits
    const hasActiveSplits = transactions.some(t => 
      t.type === 'Expense' && 
      t.split && 
      !t.split.settled && 
      t.split.people.some(p => p.name === name && !p.settled)
    );

    if (hasActiveSplits) {
      alert(`Cannot remove ${name} because they still owe you money for a shared bill.`);
      return;
    }

    if (window.confirm(`Are you sure you want to remove ${name} from your friends list?`)) {
      setFriends(prev => prev.filter(f => f !== name));
    }
  };

  const handleSettleFriend = (transactionId, friendName) => {
    setTransactions(prev => prev.map(t => {
      if (t.id !== transactionId || !t.split) return t;

      // Map people list, toggle settled for target friend
      const updatedPeople = t.split.people.map(p => {
        if (p.name === friendName) {
          return { ...p, settled: true };
        }
        return p;
      });

      // Check if everyone is now settled
      const allSettled = updatedPeople.every(p => p.settled);

      return {
        ...t,
        split: {
          ...t.split,
          people: updatedPeople,
          settled: allSettled
        }
      };
    }));
  };

  // Render correct content based on activeTab
  const renderContent = () => {
    switch(activeTab) {
      case 'Dashboard':
        return (
          <Dashboard 
            transactions={transactions} 
            onDeleteTransaction={handleDeleteTransaction}
          />
        );
      case 'Add':
        return (
          <AddTransaction 
            friends={friends}
            onAddTransaction={handleAddTransaction}
            onAddFriend={handleAddFriend}
            onTabChange={setActiveTab}
          />
        );
      case 'Splits':
        return (
          <SplitsTracker 
            transactions={transactions}
            friends={friends}
            onAddFriend={handleAddFriend}
            onRemoveFriend={handleRemoveFriend}
            onSettleFriend={handleSettleFriend}
          />
        );
      default:
        return <Dashboard transactions={transactions} onDeleteTransaction={handleDeleteTransaction} />;
    }
  };

  return (
    <div className="app-frame">
      {/* App Header */}
      <header className="app-header">
        <div className="brand-section">
          <span className="app-subtitle">Personal Finance</span>
          <h1 className="app-title" style={{ margin: 0, fontSize: '24px' }}>Bloom</h1>
        </div>
        <div className="header-actions">
          <div className="action-btn" title="Bloom Premium" onClick={() => alert("Bloom is free and fully featured! 🌸")}>
            🌸
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="app-content">
        {renderContent()}
      </main>

      {/* Navigation Footer */}
      <nav className="nav-bar">
        <button 
          onClick={() => setActiveTab('Dashboard')}
          className={`nav-item ${activeTab === 'Dashboard' ? 'active' : ''}`}
        >
          <span className="nav-icon">📊</span>
          <span className="nav-label">Dashboard</span>
        </button>

        <button 
          onClick={() => setActiveTab('Add')}
          className={`nav-item ${activeTab === 'Add' ? 'active' : ''}`}
          style={{ position: 'relative', top: '-10px' }}
        >
          <div className="add-nav-btn">+</div>
          <span className="nav-label" style={{ marginTop: '4px' }}>Log Item</span>
        </button>

        <button 
          onClick={() => setActiveTab('Splits')}
          className={`nav-item ${activeTab === 'Splits' ? 'active' : ''}`}
        >
          <span className="nav-icon">🤝</span>
          <span className="nav-label">Splits</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
