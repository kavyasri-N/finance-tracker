import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css';
import NotificationBell from './NotificationBell';

function getInitials(name) {
  if (!name) return '?';
  return name.trim().charAt(0).toUpperCase();
}

function Navbar() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const userName = localStorage.getItem('userName') || '';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-links">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/expenses">Expenses</Link>
        <Link to="/budgets">Budgets</Link>
        <Link to="/groups">Groups</Link>
        <Link to="/savings-goals">Savings</Link>
        <Link to="/reports">Reports</Link>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 18, position: 'relative' }}>
        <Link to="/notifications" style={{ color: '#fff', display: 'flex' }}>
          <NotificationBell />
        </Link>

        <div
          onClick={() => setMenuOpen(!menuOpen)}
          style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
        >
          <div style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            backgroundColor: 'var(--gold)',
            color: 'var(--navy)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: 14
          }}>
            {getInitials(userName)}
          </div>
          <span style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>{userName}</span>
          <span style={{ color: '#fff', fontSize: 11 }}>{menuOpen ? '▲' : '▼'}</span>
        </div>

        {menuOpen && (<div style={{ position: 'absolute', top: '120%', right: 0, backgroundColor: '#fff', borderRadius: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.15)', minWidth: 140, overflow: 'hidden', zIndex: 200 }}>
  <Link to="/profile" style={{ display: 'block', width: '100%', padding: '10px 16px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', color: 'var(--text)', fontSize: 14, textDecoration: 'none', boxSizing: 'border-box' }} onClick={() => setMenuOpen(false)}>Profile & Settings</Link>
  <button onClick={handleLogout} style={{ width: '100%', padding: '10px 16px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', color: 'var(--text)', fontSize: 14 }}>Logout</button>
</div>)}
        
      </div>
    </nav>
  );
}

export default Navbar;
