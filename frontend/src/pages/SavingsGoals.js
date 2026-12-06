import { useState, useEffect } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import BackButton from '../components/BackButton';
import ConfirmModal from '../components/ConfirmModal';

function SavingsGoals() {
  const [goals, setGoals] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [error, setError] = useState('');

  const [addAmountGoalId, setAddAmountGoalId] = useState(null);
  const [addAmountInput, setAddAmountInput] = useState('');

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const fetchGoals = async () => {
    try {
      const res = await api.get('/savings-goals');
      setGoals(res.data);
    } catch (err) {
      setError('Failed to load savings goals');
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/savings-goals', { title, targetAmount, targetDate: targetDate || null });
      setTitle('');
      setTargetAmount('');
      setTargetDate('');
      setShowModal(false);
      fetchGoals();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create goal');
    }
  };

  const openAddAmount = (goalId) => {
    setAddAmountGoalId(goalId);
    setAddAmountInput('');
  };

  const handleAddAmount = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/savings-goals/${addAmountGoalId}/add`, { amount: addAmountInput });
      setAddAmountGoalId(null);
      fetchGoals();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add amount');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/savings-goals/${id}`);
      fetchGoals();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete goal');
    }
  };

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <BackButton />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, marginBottom: 24 }}>
          <h1 style={{ margin: 0 }}>Savings Goals</h1>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Goal</button>
        </div>

        {error && <p className="error-text">{error}</p>}

        {goals.length === 0 ? (
          <p style={{ color: 'var(--text-light)' }}>No savings goals yet. Create one to start tracking.</p>
        ) : (
          <div className="group-grid">
            {goals.map((g) => {
              const percent = Math.min(100, Math.round((g.savedAmount / g.targetAmount) * 100));
              const reached = g.savedAmount >= g.targetAmount;
              return (
                <div key={g._id} className="card group-card">
                  <h3 style={{ marginTop: 0, marginBottom: 4 }}>{g.title}</h3>
                  {g.targetDate && (
                    <p style={{ fontSize: 13, color: 'var(--text-light)', marginTop: 0 }}>
                      Target date: {new Date(g.targetDate).toLocaleDateString()}
                    </p>
                  )}
                  <p style={{ margin: '10px 0' }}>₹{g.savedAmount} / ₹{g.targetAmount}</p>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${percent}%`, backgroundColor: reached ? 'var(--green)' : 'var(--gold)' }}
                    ></div>
                  </div>
                  {reached && <p style={{ color: 'var(--green)', fontSize: 13, marginTop: 8 }}>🎉 Goal reached!</p>}

                  <div className="group-actions">
                    <button className="btn btn-secondary" onClick={() => openAddAmount(g._id)}>Add Amount</button>
                    <button className="btn btn-delete" onClick={() => setConfirmDeleteId(g._id)}>Delete</button>
                  </div>

                  {addAmountGoalId === g._id && (
                    <form onSubmit={handleAddAmount} style={{ marginTop: 14, borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                      <input
                        type="number"
                        placeholder="Amount to add"
                        value={addAmountInput}
                        onChange={(e) => setAddAmountInput(e.target.value)}
                        required
                        style={{ width: '100%', marginBottom: 10, boxSizing: 'border-box' }}
                      />
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button className="btn btn-primary" type="submit">Add</button>
                        <button className="btn btn-secondary" type="button" onClick={() => setAddAmountGoalId(null)}>Cancel</button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
              <div className="modal-header">
                <h3 style={{ margin: 0 }}>New Savings Goal</h3>
                <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
              </div>
              <form onSubmit={handleCreate}>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label>Goal Title</label>
                  <input placeholder="e.g. New Laptop" value={title} onChange={(e) => setTitle(e.target.value)} required />
                </div>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label>Target Amount</label>
                  <input type="number" placeholder="e.g. 50000" value={targetAmount} onChange={(e) => setTargetAmount(e.target.value)} required />
                </div>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label>Target Date (optional)</label>
                  <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
                </div>
                {error && <p className="error-text">{error}</p>}
                <button className="btn btn-primary" type="submit">Create</button>
                <button type="button" className="btn btn-secondary" style={{ marginLeft: 10 }} onClick={() => setShowModal(false)}>Cancel</button>
              </form>
            </div>
          </div>
        )}

        {confirmDeleteId && (
          <ConfirmModal
            message="Delete this savings goal?"
            onCancel={() => setConfirmDeleteId(null)}
            onConfirm={() => { handleDelete(confirmDeleteId); setConfirmDeleteId(null); }}
          />
        )}
      </div>
    </div>
  );
}

export default SavingsGoals;