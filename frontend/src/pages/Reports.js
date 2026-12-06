import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import api from '../services/api';
import Navbar from '../components/Navbar';
import BackButton from '../components/BackButton';

const COLORS = ['#1E3A5F', '#E8A33D', '#2E7D32', '#C0392B', '#6B6B6B', '#8E44AD', '#16A085', '#D35400'];

function getCurrentMonthStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function getMonthsAgoStr(n) {
  const now = new Date();
  now.setMonth(now.getMonth() - n);
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function Reports() {
  const [startMonth, setStartMonth] = useState(getMonthsAgoStr(5));
  const [endMonth, setEndMonth] = useState(getCurrentMonthStr());
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  const fetchReport = async () => {
    setError('');
    try {
      const res = await api.get('/reports', { params: { startMonth, endMonth } });
      setReport(res.data);
    } catch (err) {
      setError('Failed to load report');
    }
  };

  useEffect(() => {
    fetchReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const monthOptions = [];
  for (let i = 11; i >= 0; i--) {
    monthOptions.push(getMonthsAgoStr(i));
  }

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <BackButton />
        <h1 style={{ marginTop: 10 }}>Reports & Analytics</h1>

        <div className="card" style={{ marginBottom: 24, display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, color: 'var(--text-light)', marginBottom: 6 }}>From</label>
            <select value={startMonth} onChange={(e) => setStartMonth(e.target.value)}>
              {monthOptions.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, color: 'var(--text-light)', marginBottom: 6 }}>To</label>
            <select value={endMonth} onChange={(e) => setEndMonth(e.target.value)}>
              {monthOptions.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <button className="btn btn-primary" onClick={fetchReport}>Apply</button>
        </div>

        {error && <p className="error-text">{error}</p>}

        {report && (
          <>
            <div className="group-grid" style={{ marginBottom: 24 }}>
              <div className="card group-card">
                <p style={{ color: 'var(--text-light)', margin: 0 }}>Total Income</p>
                <h2 style={{ color: 'var(--green)', margin: '8px 0 0' }}>₹{report.totalIncome}</h2>
              </div>
              <div className="card group-card">
                <p style={{ color: 'var(--text-light)', margin: 0 }}>Total Expense</p>
                <h2 style={{ color: 'var(--red)', margin: '8px 0 0' }}>₹{report.totalExpense}</h2>
              </div>
              <div className="card group-card">
                <p style={{ color: 'var(--text-light)', margin: 0 }}>Net Savings</p>
                <h2 style={{ color: report.netSavings >= 0 ? 'var(--green)' : 'var(--red)', margin: '8px 0 0' }}>
                  ₹{report.netSavings}
                </h2>
              </div>
            </div>

            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ marginTop: 0 }}>Spending by Category</h3>
              {report.categoryBreakdown.length === 0 ? (
                <p style={{ color: 'var(--text-light)' }}>No expense data in this range.</p>
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <PieChart>
                    <Pie
                      data={report.categoryBreakdown}
                      dataKey="total"
                      nameKey="category"
                      innerRadius={70}
                      outerRadius={110}
                      paddingAngle={2}
                    >
                      {report.categoryBreakdown.map((entry, index) => (
                        <Cell key={entry.category} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `₹${value}`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="card">
              <h3 style={{ marginTop: 0 }}>Monthly Income vs Expense</h3>
              {report.monthlyTrend.length === 0 ? (
                <p style={{ color: 'var(--text-light)' }}>No data in this range.</p>
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={report.monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => `₹${value}`} />
                    <Legend />
                    <Bar dataKey="income" fill="var(--green)" name="Income" />
                    <Bar dataKey="expense" fill="var(--red)" name="Expense" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Reports;