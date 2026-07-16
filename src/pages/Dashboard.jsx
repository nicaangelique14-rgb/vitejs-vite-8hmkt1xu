import { useEffect, useState } from 'react';
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'accounts', user.uid, 'transactions'),
      orderBy('createdAt', 'desc'),
      limit(5)
    );
    const unsub = onSnapshot(q, (snap) => {
      setTransactions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [user]);

  const balance = profile?.balance ?? 0;

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-content">
        <header className="main-header">
          <h1>
            Welcome back
            {profile?.fullName ? `, ${profile.fullName.split(' ')[0]}` : ''}
          </h1>
          <p className="main-subheader">
            Here's what's happening with your account.
          </p>
        </header>

        <section className="balance-card">
          <div className="balance-card-top">
            <span className="balance-label">Available balance</span>
            <span className="account-type">Current account</span>
          </div>
          <div className="balance-amount">
            €{balance.toLocaleString('en-IE', { minimumFractionDigits: 2 })}
          </div>
          <div className="balance-iban">
            <span className="iban-label">IBAN</span>
            <span className="iban-value">{profile?.iban || '—'}</span>
          </div>
        </section>

        <div className="quick-actions">
          <Link to="/transfer" className="quick-action-btn">
            Send transfer
          </Link>
          <Link to="/transactions" className="quick-action-btn secondary">
            View all transactions
          </Link>
        </div>

        <section className="recent-transactions">
          <h2>Recent activity</h2>
          {transactions.length === 0 && (
            <p className="empty-state">
              No transactions yet. Once you send a transfer, it will show up
              here.
            </p>
          )}
          <ul className="transaction-list">
            {transactions.map((t) => (
              <li key={t.id} className="transaction-item">
                <div className="transaction-info">
                  <span className="transaction-name">
                    {t.recipientName || 'Nordholm demo top-up'}
                  </span>
                  <span className="transaction-meta">{t.reference}</span>
                </div>
                <span
                  className={`transaction-amount ${
                    t.amount < 0 ? 'negative' : 'positive'
                  }`}
                >
                  {t.amount < 0 ? '−' : '+'}€{Math.abs(t.amount).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
