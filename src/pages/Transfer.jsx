import { useState } from 'react';
import {
  doc,
  runTransaction,
  collection,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';

const STEPS = {
  FORM: 'form',
  REVIEW: 'review',
  SUCCESS: 'success',
};

export default function Transfer() {
  const { user, profile, setProfile } = useAuth();
  const [step, setStep] = useState(STEPS.FORM);
  const [form, setForm] = useState({
    name: '',
    iban: '',
    amount: '',
    note: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState('');

  function updateField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleReview(e) {
    e.preventDefault();
    setError('');

    const amountNum = parseFloat(form.amount);
    if (!form.name.trim()) return setError('Enter a recipient name.');
    if (!form.iban.trim() || form.iban.replace(/\s/g, '').length < 15) {
      return setError('Enter a valid IBAN.');
    }
    if (!amountNum || amountNum <= 0) return setError('Enter a valid amount.');
    if (amountNum > (profile?.balance ?? 0))
      return setError('Insufficient balance for this transfer.');

    setStep(STEPS.REVIEW);
  }

  async function handleConfirm() {
    setSubmitting(true);
    setError('');
    const amountNum = parseFloat(form.amount);
    const ref = `NHB${Date.now().toString().slice(-8)}`;

    try {
      const accountRef = doc(db, 'accounts', user.uid);
      const txRef = doc(collection(db, 'accounts', user.uid, 'transactions'));

      await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(accountRef);
        const currentBalance = snap.data().balance;
        if (amountNum > currentBalance) {
          throw new Error('Insufficient balance for this transfer.');
        }
        const newBalance = currentBalance - amountNum;
        transaction.update(accountRef, { balance: newBalance });
        transaction.set(txRef, {
          type: 'transfer_out',
          amount: -amountNum,
          recipientName: form.name,
          recipientIban: form.iban,
          note: form.note,
          reference: ref,
          balanceAfter: newBalance,
          createdAt: serverTimestamp(),
        });
      });

      setProfile((p) => ({ ...p, balance: p.balance - amountNum }));
      setReference(ref);
      setStep(STEPS.SUCCESS);
    } catch (err) {
      setError(err.message || 'Transfer failed. Please try again.');
      setStep(STEPS.FORM);
    } finally {
      setSubmitting(false);
    }
  }

  function resetFlow() {
    setForm({ name: '', iban: '', amount: '', note: '' });
    setStep(STEPS.FORM);
  }

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <header className="main-header">
          <h1>Send a transfer</h1>
          <p className="main-subheader">
            SEPA transfer — usually arrives within one business day.
          </p>
        </header>

        <section className="transfer-card">
          {step === STEPS.FORM && (
            <form onSubmit={handleReview} className="auth-form">
              <label className="field">
                <span className="field-label">Recipient name</span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="e.g. Anna Kowalski"
                />
              </label>

              <label className="field">
                <span className="field-label">Recipient IBAN</span>
                <input
                  type="text"
                  className="mono-input"
                  value={form.iban}
                  onChange={(e) =>
                    updateField('iban', e.target.value.toUpperCase())
                  }
                  placeholder="DE89 3704 0044 0532 0130 00"
                />
              </label>

              <label className="field">
                <span className="field-label">Amount (EUR)</span>
                <input
                  type="number"
                  step="0.01"
                  className="mono-input"
                  value={form.amount}
                  onChange={(e) => updateField('amount', e.target.value)}
                  placeholder="0.00"
                />
              </label>

              <label className="field">
                <span className="field-label">Reference (optional)</span>
                <input
                  type="text"
                  value={form.note}
                  onChange={(e) => updateField('note', e.target.value)}
                  placeholder="e.g. Rent, invoice #1029"
                />
              </label>

              {error && <p className="form-error">{error}</p>}

              <button type="submit" className="btn-primary">
                Review transfer
              </button>
            </form>
          )}

          {step === STEPS.REVIEW && (
            <div className="review-panel">
              <h2>Review transfer</h2>
              <dl className="review-list">
                <div className="review-row">
                  <dt>Recipient</dt>
                  <dd>{form.name}</dd>
                </div>
                <div className="review-row">
                  <dt>IBAN</dt>
                  <dd className="mono-value">{form.iban}</dd>
                </div>
                <div className="review-row">
                  <dt>Amount</dt>
                  <dd className="mono-value">
                    €{parseFloat(form.amount).toFixed(2)}
                  </dd>
                </div>
                {form.note && (
                  <div className="review-row">
                    <dt>Reference</dt>
                    <dd>{form.note}</dd>
                  </div>
                )}
              </dl>

              {error && <p className="form-error">{error}</p>}

              <div className="review-actions">
                <button
                  className="btn-secondary"
                  onClick={() => setStep(STEPS.FORM)}
                  disabled={submitting}
                >
                  Back
                </button>
                <button
                  className="btn-primary"
                  onClick={handleConfirm}
                  disabled={submitting}
                >
                  {submitting ? 'Sending…' : 'Confirm & send'}
                </button>
              </div>
            </div>
          )}

          {step === STEPS.SUCCESS && (
            <div className="success-panel">
              <div className="success-icon">✓</div>
              <h2>Transfer sent</h2>
              <p>
                €{parseFloat(form.amount).toFixed(2)} sent to {form.name}.
              </p>
              <p className="reference-code">Reference: {reference}</p>
              <button className="btn-primary" onClick={resetFlow}>
                Send another transfer
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
