import { useState, useEffect } from 'react';
import api from '../services/api';

function NotificationBell() {
  const [hasPending, setHasPending] = useState(false);

  useEffect(() => {
    const checkPending = async () => {
      try {
        const res = await api.get('/notifications');
        setHasPending(res.data.some((n) => n.status === 'pending'));
      } catch (err) {
        // ignore
      }
    };
    checkPending();
  }, []);

  return (
    <div style={{ position: 'relative', display: 'inline-flex' }}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
      {hasPending && (
        <span style={{
          position: 'absolute',
          top: -2,
          right: -2,
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: 'var(--red)'
        }} />
      )}
    </div>
  );
}

export default NotificationBell;