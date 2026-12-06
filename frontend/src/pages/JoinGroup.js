import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import BackButton from '../components/BackButton';

function JoinGroup() {
  const { inviteToken } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState('Joining group...');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const join = async () => {
      try {
        await api.post(`/groups/join/${inviteToken}`);
        setSuccess(true);
        setMessage('Successfully joined the group! Redirecting...');
        setTimeout(() => navigate('/groups'), 2000);
      } catch (err) {
        setSuccess(false);
        setMessage(err.response?.data?.message || 'Failed to join group');
      }
    };
    join();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inviteToken]);

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <BackButton />
        <div className="card">
          <p style={{ color: success ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}

export default JoinGroup;