import { useState, useEffect } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import BackButton from '../components/BackButton';
import PasswordInput from '../components/PasswordInput';

function Profile() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState('');
  const [nameMsg, setNameMsg] = useState('');
  const [nameErr, setNameErr] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const [passErr, setPassErr] = useState('');

  const fetchProfile = async () => {
    try {
      const res = await api.get('/profile');
      setUser(res.data);
      setName(res.data.name);
    } catch (err) {
      setNameErr('Failed to load profile');
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleNameUpdate = async (e) => {
    e.preventDefault();
    setNameMsg('');
    setNameErr('');
    try {
      const res = await api.put('/profile/name', { name });
      setNameMsg('Name updated successfully');
      localStorage.setItem('userName', res.data.user.name);
    } catch (err) {
      setNameErr(err.response?.data?.message || 'Failed to update name');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPassMsg('');
    setPassErr('');
    try {
      await api.put('/profile/password', { currentPassword, newPassword });
      setPassMsg('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPassErr(err.response?.data?.message || 'Failed to change password');
    }
  };

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <BackButton />
        <h1 style={{ marginTop: 10 }}>Profile & Settings</h1>

        {user && (
          <div className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ marginTop: 0 }}>Account Info</h3>
            <p style={{ margin: '6px 0' }}><strong>Name:</strong> {user.name}</p>
            <p style={{ margin: '6px 0' }}><strong>Phone Number:</strong> {user.phoneNumber}</p>
            <p style={{ margin: '6px 0', color: 'var(--text-light)', fontSize: 13 }}>
              Member since {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>
        )}

        <div className="card" style={{ marginBottom: 24, maxWidth: 420 }}>
          <h3 style={{ marginTop: 0 }}>Change Name</h3>
          <form onSubmit={handleNameUpdate}>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label>Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            {nameMsg && <p style={{ color: 'var(--green)', fontSize: 14 }}>{nameMsg}</p>}
            {nameErr && <p className="error-text">{nameErr}</p>}
            <button className="btn btn-primary" type="submit">Save Name</button>
          </form>
        </div>

        <div className="card" style={{ maxWidth: 420 }}>
          <h3 style={{ marginTop: 0 }}>Change Password</h3>
          <form onSubmit={handlePasswordChange}>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label>Current Password</label>
              <PasswordInput value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current password" required />
            </div>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label>New Password</label>
              <PasswordInput value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password (min 6 characters)" required />
            </div>
            {passMsg && <p style={{ color: 'var(--green)', fontSize: 14 }}>{passMsg}</p>}
            {passErr && <p className="error-text">{passErr}</p>}
            <button className="btn btn-primary" type="submit">Change Password</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Profile;