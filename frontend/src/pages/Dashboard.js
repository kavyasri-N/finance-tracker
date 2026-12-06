import { useState, useEffect } from 'react';
import api from '../services/api';
import { PieChart, Pie, Cell, Tooltip, Legend, LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import Navbar from '../components/Navbar';
import './Dashboard.css';
import MonthPicker from '../components/MonthPicker';

const COLORS = ['#1E3A5F', '#2E7D32', '#E8A33D', '#C0392B', '#A28CFF', '#009688', '#8E44AD'];
const userName = localStorage.getItem('userName') || '';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function incomeDot(props) {
  const { cx, cy, payload } = props;
  if (payload.income > 0) {
    return <circle cx={cx} cy={cy} r={4} fill="#2E7D32" key={`inc-${cx}`} />;
  }
  return null;
}

function expenseDot(props) {
  const { cx, cy, payload } = props;
  if (payload.expense > 0) {
    return <circle cx={cx} cy={cy} r={4} fill="#C0392B" key={`exp-${cx}`} />;
  }
  return null;
}

function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryItems, setCategoryItems] = useState([]);
  const [trendRange, setTrendRange] = useState('daily');
  const [trendData, setTrendData] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get(`/dashboard?month=${selectedMonth}`);
        setData(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      }
    };
    fetchDashboard();
  }, [selectedMonth]);

  useEffect(() => {
    const fetchTrend = async () => {
      try {
        const response = await api.get(`/dashboard/trend?range=${trendRange}`);
        setTrendData(response.data);
      } catch (err) {
        setTrendData([]);
      }
    };
    fetchTrend();
  }, [trendRange]);

  const handleCategoryClick = async (category) => {
    setSelectedCategory(category);
    try {
      const response = await api.get(`/dashboard/category/${category}?month=${selectedMonth}`);
      setCategoryItems(response.data);
    } catch (err) {
      setCategoryItems([]);
    }
  };

  if (error) return <p className="error-text">{error}</p>;
  if (!data) return <p>Loading...</p>;

  const chartData = Object.entries(data.categoryBreakdown).map(([category, amount]) => ({
    name: category,
    value: amount
  }));

  const colorMap = {};
  chartData.forEach((c, i) => {
    colorMap[c.name] = COLORS[i % COLORS.length];
  });

  const sortedCategories = [...chartData].sort((a, b) => b.value - a.value);

  const incomeDiff = data.totalIncome - data.previousMonth.totalIncome;
  const expenseDiff = data.totalExpense - data.previousMonth.totalExpense;

  const renderDiff = (diff, goodWhenUp) => {
    if (diff === 0) return <span style={{ fontSize: 12, color: 'var(--text-light)' }}>No change vs last month</span>;
    const up = diff > 0;
    const isGood = goodWhenUp ? up : !up;
    return (
      <span style={{ fontSize: 12, color: isGood ? 'var(--green)' : 'var(--red)' }}>
        {up ? '▲' : '▼'} ₹{Math.abs(diff)} vs last month
      </span>
    );
  };

  const tickInterval = Math.max(0, Math.ceil(trendData.length / 8) - 1);

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <p style={{ color: 'var(--text-light)', fontSize: 17, fontWeight: 400, marginBottom: 10 }}>{getGreeting()}, {userName}!</p>
            <h1 style={{ marginTop: 0, marginBottom: 0, fontSize: 35, fontWeight: 700, color: 'var(--navy)' }}>Here's your financial overview</h1>
          </div>
          <div>
            <label style={{ fontSize: 13, color: 'var(--text-light)', display: 'block', marginBottom: 4 }}>Viewing month</label>
            <MonthPicker value={selectedMonth} onChange={setSelectedMonth} />
          </div>
        </div>

        <div className="stats-row" style={{ marginTop: 20 }}>
          <div className="stat-card">
            <div className="stat-label">Total Income</div>
            <div className="stat-value income">₹{data.totalIncome}</div>
            {renderDiff(incomeDiff, true)}
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Expense</div>
            <div className="stat-value expense">₹{data.totalExpense}</div>
            {renderDiff(expenseDiff, false)}
          </div>
          <div className="stat-card">
            <div className="stat-label">Balance</div>
            <div className="stat-value">₹{data.balance}</div>
          </div>
        </div>

        {chartData.length > 0 && (
          <div style={{ display: 'flex', gap: 24, marginBottom: 24, flexWrap: 'wrap' }}>
            <div className="card" style={{ flex: 1, minWidth: 320 }}>
              <p style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 10 }}>
                Click a slice to see item-wise details
              </p>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={95}
                    onClick={(entry) => handleCategoryClick(entry.name)}
                    style={{ cursor: 'pointer' }}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="card" style={{ flex: 1, minWidth: 280 }}>
              <h3 style={{ marginTop: 0 }}>Top Categories</h3>
              <ul className="list">
                {sortedCategories.map((c, i) => (
                  <li key={i} className="list-item" style={{ cursor: 'pointer' }} onClick={() => handleCategoryClick(c.name)}>
                    <span>
                      <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', backgroundColor: colorMap[c.name], marginRight: 8 }}></span>
                      {c.name}
                    </span>
                    <strong>₹{c.value}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {selectedCategory && (
          <div className="card">
            <h3>{selectedCategory} — Item Details</h3>
            {categoryItems.length === 0 ? (
              <p>No item details found for this category.</p>
            ) : (
              <ul className="list">
                {categoryItems.map((item, i) => (
                  <li key={i} className="list-item">
                    <div>
                      {item.name}
                      {item.source && <span style={{ color: 'var(--text-light)', fontSize: 13 }}> · {item.source}</span>}
                    </div>
                    <strong>₹{item.price}</strong>
                  </li>
                ))}
              </ul>
            )}
            <button className="btn" style={{ marginTop: 10 }} onClick={() => setSelectedCategory(null)}>Close</button>
          </div>
        )}

        <div className="card">
          <h3>Recent Transactions</h3>
          {data.recentTransactions.length === 0 ? (
            <p>No transactions yet.</p>
          ) : (
            <ul className="list">
              {data.recentTransactions.map((t) => (
                <li key={t._id} className="list-item">
                  <div>
                    {t.label}
                    <br />
                    <span style={{ fontSize: 12, color: 'var(--text-light)' }}>{new Date(t.date).toLocaleDateString()}</span>
                  </div>
                  <strong style={{ color: t.type === 'income' ? 'var(--green)' : 'var(--red)' }}>
                    {t.type === 'income' ? '+' : '-'}₹{t.amount}
                  </strong>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
            <h3 style={{ margin: 0 }}>Income vs Expense Trend</h3>
            <div className="segmented">
              <button className={trendRange === 'daily' ? 'active' : ''} onClick={() => setTrendRange('daily')}>Day</button>
              <button className={trendRange === 'weekly' ? 'active' : ''} onClick={() => setTrendRange('weekly')}>Week</button>
              <button className={trendRange === 'monthly' ? 'active' : ''} onClick={() => setTrendRange('monthly')}>Month</button>
            </div>
          </div>

          {trendData.length === 0 ? (
            <p>No data in this range yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} angle={-40} textAnchor="end" height={60} interval={tickInterval} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="income" name="Income" stroke="#2E7D32" strokeWidth={2} dot={incomeDot} />
                <Line type="monotone" dataKey="expense" name="Expense" stroke="#C0392B" strokeWidth={2} dot={expenseDot} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;