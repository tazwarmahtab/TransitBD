import React, { useEffect, useState, useCallback } from 'react';
import "./WalletPage.css"; 
import { fetchWallet, topUpWallet } from '../api';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom'; 

export const WalletPage = ({ className }) => {
  const { user, loadingAuth } = useAuth();
  const navigate = useNavigate();
  const [walletData, setWalletData] = useState(null);
  const [loadingWallet, setLoadingWallet] = useState(true); 
  const [walletError, setWalletError] = useState(null);
  
  const [showTopUpForm, setShowTopUpForm] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [loadingTopUp, setLoadingTopUp] = useState(false);
  const [topUpError, setTopUpError] = useState(null);
  const [topUpSuccess, setTopUpSuccess] = useState(false);

  const getWalletData = useCallback(async () => {
    setLoadingWallet(true); 
    setWalletError(null);   
    
    if (!user || !user.userId) {
      setWalletError(user ? 'User data incomplete.' : 'User not logged in.');
      setLoadingWallet(false);
      return;
    }
    
    try {
      const response = await fetchWallet(user.userId);
      if (response && response.success) {
        setWalletData(response.data);
        setWalletError(null); 
      } else {
        setWalletError(response?.error || 'Failed to fetch wallet data (API indicated failure).');
        setWalletData(null); 
      }
    } catch (err) {
      setWalletError('Failed to fetch wallet data due to an exception. Please try again.');
      setWalletData(null); 
    } finally {
      setLoadingWallet(false);
    }
  }, [user]); 

  useEffect(() => {
    if (loadingAuth) {
        setLoadingWallet(true); 
        return;
    }
    if (user && user.userId) {
      getWalletData();
    } else if (user && !user.userId) {
        setWalletError('User data incomplete. Cannot fetch wallet.');
        setLoadingWallet(false); 
        setWalletData(null);
    } else { 
      setWalletError('Please log in to view your wallet.');
      setLoadingWallet(false); 
      setWalletData(null); 
    }
  }, [user, getWalletData, loadingAuth]);

  useEffect(() => {
    if (topUpSuccess || topUpError) {
      const timer = setTimeout(() => {
        setTopUpSuccess(false);
        setTopUpError(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [topUpSuccess, topUpError]);

  const handleTopUpSubmit = async (e) => {
    e.preventDefault(); 
    if (!user) {
      setTopUpError('Please log in to top up your wallet.');
      return;
    }
    if (!topUpAmount || isNaN(parseFloat(topUpAmount)) || parseFloat(topUpAmount) <= 0) {
      setTopUpError('Please enter a valid amount to top up.');
      return;
    }
    setLoadingTopUp(true);
    setTopUpError(null);
    setTopUpSuccess(false);
    try {
      const amount = parseFloat(topUpAmount);
      const response = await topUpWallet(user.userId, amount);
      if (response.success) {
        setTopUpSuccess(true);
        setTopUpAmount('');
        setShowTopUpForm(false); 
        getWalletData(); 
      } else {
        setTopUpError(response.error || 'An error occurred during top-up.');
      }
    } catch (err) {
      setTopUpError('Failed to top up wallet. Please try again.');
    } finally {
      setLoadingTopUp(false);
    }
  };

  const renderTransactionHistory = () => {
    if (!walletData || !walletData.history || walletData.history.length === 0) {
      return <p className="history-empty">No transaction history.</p>;
    }
    return (
      <ul className="history-list">
        {walletData.history.map((item) => (
          <li key={item.id} className="history-item">
            <span className="item-date">{new Date(item.date).toLocaleDateString()}</span>
            <span className="item-type">{item.type}</span>
            <span className={`item-amount ${item.amount > 0 ? 'positive' : 'negative'}`}>
              {item.amount > 0 ? '+' : ''}{walletData.currency} {Math.abs(item.amount).toFixed(2)}
            </span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className={`wallet-page ${className || ''}`}>
      <header className="wallet-header-container">
        <h1 className="wallet-title">Wallet</h1>
        <Link to="/profile" className="wallet-profile-link">
          <img src="/ellipse-360.png" alt="Profile" className="wallet-profile-icon" />
        </Link>
      </header>

      {loadingAuth && <p className="feedback-message loading-message">Authenticating...</p>} 
      {!loadingAuth && loadingWallet && !walletError && <p className="feedback-message loading-message">Loading Wallet...</p>}
      {!loadingAuth && walletError && <p className="feedback-message error-message">{walletError}</p>}
      {!loadingAuth && !loadingWallet && !walletError && !walletData && user && (
        <p className="feedback-message">Could not load wallet data. Try refreshing.</p>
      )}
      {!loadingAuth && !user && !loadingWallet && (
         <p className="feedback-message">Please log in to view your wallet.</p>
      )}

      {walletData && (
        <>
          <div className="transitbd-card-container">
            <div className="card-header">
              <span className="card-name">TransitBD Card</span>
              <span className="card-icon-placeholder">📶</span> {/* Wave/NFC Icon */}
            </div>
            <div className="card-balance">{walletData.currency} {walletData.balance.toFixed(2)}</div>
          </div>

          <div className="action-buttons-container">
            <button className="action-button" onClick={() => setShowTopUpForm(true)}>
              <div className="icon-placeholder">➕</div> {/* Add Money Icon */}
              <span className="button-text">Add Money</span>
            </button>
            <button className="action-button" onClick={() => console.log('Navigate to history page or show modal')}>
              <div className="icon-placeholder">📜</div> {/* History Icon */}
              <span className="button-text">History</span>
            </button>
            <button className="action-button" onClick={() => console.log('Navigate to manage card page or show modal')}>
              <div className="icon-placeholder">💳</div> {/* Manage Card Icon */}
              <span className="button-text">Manage Card</span>
            </button>
          </div>

          {showTopUpForm && (
            <div className="top-up-form-section">
              <h4>Top Up Wallet</h4>
              <form onSubmit={handleTopUpSubmit}>
                <input 
                  type="number" 
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="top-up-input"
                  disabled={loadingTopUp}
                  min="1"
                />
                {topUpError && <p className="feedback-message error-message" style={{marginBottom: '10px'}}>{topUpError}</p>}
                {topUpSuccess && <p className="feedback-message success-message" style={{marginBottom: '10px'}}>{topUpSuccess}</p>}
                <button type="submit" className="top-up-button" disabled={loadingTopUp}>
                  {loadingTopUp ? 'Processing...' : 'Confirm Top Up'}
                </button>
                <button type="button" className="cancel-button" onClick={() => setShowTopUpForm(false)} disabled={loadingTopUp}>
                    Cancel
                </button>
              </form>
            </div>
          )}

          <div className="payment-methods-section">
            <h3>Payment Methods</h3>
            <div className="payment-method-item" onClick={() => console.log('bKash selected')}>
              <span className="method-name">bKash</span>
              <span className="arrow-icon">❯</span>
            </div>
            <div className="payment-method-item" onClick={() => console.log('Nagad selected')}>
              <span className="method-name">Nagad</span>
              <span className="arrow-icon">❯</span>
            </div>
          </div>

          <div className="transaction-history-section">
            <h3>Transaction History</h3>
            {renderTransactionHistory()}
          </div>
        </>
      )}
    </div>
  );
};
