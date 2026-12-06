import { useState, useEffect } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import './Dashboard.css';
import BackButton from '../components/BackButton';
import MonthPicker from '../components/MonthPicker';

function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState('');
  const [error, setError] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  const fetchBudgets = async () => {
    try {
      const response = await api.get(`/budgets?month=${selectedMonth}`);
      setBudgets(response.data);
    } catch (err) {
      setError('Failed to load budgets');
    }
  };

  useEffect(() => {
    fetchBudgets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/budgets', { category, limit, month: selectedMonth });
      setCategory('');
      setLimit('');
      fetchBudgets();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save budget');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/budgets/${id}`);
      fetchBudgets();
    } catch (err) {
      setError('Failed to delete budget');
    }
  };

  const statusClass = (status) => {
    if (status === 'exceeded') return 'status-exceeded';
    if (status === 'near limit') return 'status-near';
    return 'status-ok';
  };

  const progressColor = (status) => {
    if (status === 'exceeded') return 'var(--red)';
    if (status === 'near limit') return 'var(--gold)';
    return 'var(--green)';
  };

  const overallLimit = budgets.reduce((sum, b) => sum + b.limit, 0);
  const overallSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const overallRemaining = overallLimit - overallSpent;

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <BackButton />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10 }}>
          <h1 style={{ margin: 0 }}>Budgets</h1>
          <div>
            <label style={{ fontSize: 13, color: 'var(--text-light)', display: 'block', marginBottom: 4 }}>Viewing month</label>
            <MonthPicker value={selectedMonth} onChange={setSelectedMonth} />
          </div>
        </div>

        <div className="stats-row" style={{ marginTop: 20 }}>
          <div className="stat-card">
            <div className="stat-label">Overall Monthly Budget</div>
            <div className="stat-value">₹{overallLimit}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Spent</div>
            <div className="stat-value expense">₹{overallSpent}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Remaining</div>
            <div className="stat-value" style={{ color: overallRemaining < 0 ? 'var(--red)' : 'var(--green)' }}>
              ₹{overallRemaining}
            </div>
          </div>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Category</label>
                <input type="text" placeholder="e.g. Food" value={category} onChange={(e) => setCategory(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Monthly Limit</label>
                <input type="number" placeholder="e.g. 3000" value={limit} onChange={(e) => setLimit(e.target.value)} required />
              </div>
            </div>
            {error && <p className="error-text">{error}</p>}
            <button className="btn btn-primary" type="submit">Set Budget</button>
          </form>
        </div>

        <ul className="list">
          {budgets.map((b) => {
            const percent = Math.min(100, Math.round((b.spent / b.limit) * 100));
            return (
              <li key={b._id} className="list-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                  <div>
                    <strong>{b.category}</strong> — ₹{b.spent} / ₹{b.limit}
                    <span className={statusClass(b.status)} style={{ marginLeft: 10 }}>{b.status}</span>
                  </div>
                  <div className="list-item-actions">
                    <button className="btn btn-delete" onClick={() => handleDelete(b._id)}>Delete</button>
                  </div>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${percent}%`, backgroundColor: progressColor(b.status) }}></div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default Budgets;