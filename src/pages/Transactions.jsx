import { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';

export default function Transactions() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'accounts', user.uid, 'transactions'),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      setTransactions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [user]);

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <header className="main-header">
          <h1>Transactions</h1>
          <p className="main-subheader">
            Full history of transfers on this account.
          </p>
        </header>

        <section className="transactions-table-wrap">
          {transactions.length === 0 && (
            <p className="empty-state">No transactions yet.</p>
          )}
          {transactions.length > 0 && (
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>Recipient</th>
                  <th>IBAN</th>
                  <th>Reference</th>
                  <th>Amount</th>
                  <th>Balance after</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td>{t.recipientName || 'Nordholm demo top-up'}</td>
                    <td className="mono-value">{t.recipientIban || '—'}</td>
                    <td>{t.reference}</td>
                    <td className={t.amount < 0 ? 'negative' : 'positive'}>
                      {t.amount < 0 ? '−' : '+'}€{Math.abs(t.amount).toFixed(2)}
                    </td>
                    <td className="mono-value">
                      €{t.balanceAfter?.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
}
