import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import './Dashboard.css';
import BackButton from '../components/BackButton';

function GroupDashboard() {
  const { groupId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get(`/groups/${groupId}/dashboard`);
        setData(response.data);
      } catch (err) {
        setError('Failed to load group dashboard');
      }
    };
    fetchData();
  }, [groupId]);

  if (error) return <p className="error-text">{error}</p>;
  if (!data) return <p>Loading...</p>;

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <BackButton />
        <h1>Group Dashboard</h1>
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-label">Total Group Spend</div>
            <div className="stat-value expense">₹{data.total}</div>
          </div>
        </div>
        <div className="card">
          <h3>Per Member</h3>
          <ul className="list">
            {Object.entries(data.perMember).map(([name, amount]) => (
              <li key={name} className="list-item">
                <span>{name}</span>
                <strong>₹{amount}</strong>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default GroupDashboard;