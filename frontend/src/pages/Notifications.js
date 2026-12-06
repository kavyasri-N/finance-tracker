import { useState, useEffect } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import BackButton from '../components/BackButton';

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString();
}

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState('');
  const [actionErrors, setActionErrors] = useState({});

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
      setError('');
    } catch (err) {
      setError('Failed to load notifications');
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleAccept = async (id) => {
    try {
      await api.post(`/notifications/${id}/accept`);
      fetchNotifications();
    } catch (err) {
      setActionErrors((prev) => ({ ...prev, [id]: err.response?.data?.message || 'Failed to accept invite' }));
    }
  };

  const handleDecline = async (id) => {
    try {
      await api.post(`/notifications/${id}/decline`);
      fetchNotifications();
    } catch (err) {
      setActionErrors((prev) => ({ ...prev, [id]: err.response?.data?.message || 'Failed to decline invite' }));
    }
  };

  const dateFooter = (n) => (
    <p style={{ fontSize: 12, color: 'var(--text-light)', marginTop: 10, marginBottom: 0 }}>
      {formatDate(n.createdAt)}
    </p>
  );

  const renderNotification = (n) => {
    if (n.type === 'budget_exceeded') {
      return (
        <div key={n._id} className="card group-card">
          <p style={{ margin: 0 }}>
            🔴 You've exceeded your <strong>{n.category}</strong> budget for {n.month} — {n.percent}% spent.
          </p>
          {dateFooter(n)}
        </div>
      );
    }
    if (n.type === 'budget_near') {
      return (
        <div key={n._id} className="card group-card">
          <p style={{ margin: 0 }}>
            🟠 You're close to your <strong>{n.category}</strong> budget for {n.month} — {n.percent}% spent.
          </p>
          {dateFooter(n)}
        </div>
      );
    }
    if (n.type === 'group_deleted') {
      return (
        <div key={n._id} className="card group-card">
          <p style={{ margin: 0 }}>
            🚫 The group <strong>{n.groupName}</strong> was deleted by its owner.
          </p>
          {dateFooter(n)}
        </div>
      );
    }
    if (n.type === 'group_created') {
      return (
        <div key={n._id} className="card group-card">
          <p style={{ margin: 0 }}>
            ✅ You created the group <strong>{n.groupName}</strong>.
          </p>
          {dateFooter(n)}
        </div>
      );
    }
    if (n.type === 'group_joined') {
      return (
        <div key={n._id} className="card group-card">
          <p style={{ margin: 0 }}>
            🔗 You joined <strong>{n.groupName}</strong> using an invite link.
          </p>
          {dateFooter(n)}
        </div>
      );
    }
    if (n.type === 'member_removed') {
      return (
        <div key={n._id} className="card group-card">
          <p style={{ margin: 0 }}>
            ⚠️ You were removed from <strong>{n.groupName}</strong> by the owner.
          </p>
          {dateFooter(n)}
        </div>
      );
    }

    if (!n.group) {
      return (
        <div key={n._id} className="card group-card">
          <p style={{ marginTop: 0, marginBottom: 10 }}>
            <strong>{n.invitedBy?.name}</strong> invited you to join a group
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 0 }}>
            ⚠️ This group no longer exists
          </p>
          {dateFooter(n)}
        </div>
      );
    }

    return (
      <div key={n._id} className="card group-card">
        <p style={{ marginTop: 0, marginBottom: 10 }}>
          <strong>{n.invitedBy?.name}</strong> invited you to join <strong>{n.group.name}</strong>
        </p>
        <p style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 0 }}>
          {n.status === 'pending' && 'Pending your response'}
          {n.status === 'accepted' && '✅ You accepted this invite'}
          {n.status === 'declined' && '❌ You declined this invite'}
        </p>
        {n.status === 'pending' && (
          <div className="group-actions">
            <button className="btn btn-primary" onClick={() => handleAccept(n._id)}>Accept</button>
            <button className="btn btn-secondary" onClick={() => handleDecline(n._id)}>Decline</button>
          </div>
        )}
        {actionErrors[n._id] && (
          <p className="error-text" style={{ fontSize: 13, marginTop: 10, marginBottom: 0 }}>{actionErrors[n._id]}</p>
        )}
        {dateFooter(n)}
      </div>
    );
  };

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <BackButton />
        <h1 style={{ marginTop: 10, marginBottom: 24 }}>Notifications</h1>

        {error && <p className="error-text">{error}</p>}

        {!error && notifications.length === 0 ? (
          <p style={{ color: 'var(--text-light)' }}>No notifications yet.</p>
        ) : (
          <div className="group-grid">
            {notifications.map((n) => renderNotification(n))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Notifications;