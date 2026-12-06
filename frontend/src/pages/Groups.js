import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import BackButton from '../components/BackButton';
import ConfirmModal from '../components/ConfirmModal';
import { getUserIdFromToken } from '../utils/auth';

function getInitials(name) {
  if (!name) return '?';
  return name.trim().charAt(0).toUpperCase();
}

function Groups() {
  const [groups, setGroups] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const [addMemberGroupId, setAddMemberGroupId] = useState(null);
  const [phoneInput, setPhoneInput] = useState('');
  const [addMemberMsg, setAddMemberMsg] = useState('');
  const [addMemberErr, setAddMemberErr] = useState('');

  const [viewMembersGroupId, setViewMembersGroupId] = useState(null);

  const [joinInput, setJoinInput] = useState('');
  const [joinMsg, setJoinMsg] = useState('');
  const [joinErr, setJoinErr] = useState('');

  const [confirmDeleteGroupId, setConfirmDeleteGroupId] = useState(null);
  const [confirmRemoveMember, setConfirmRemoveMember] = useState(null);
  const [confirmLeaveGroupId, setConfirmLeaveGroupId] = useState(null);

  const currentUserId = getUserIdFromToken();

  const fetchGroups = async () => {
    try {
      const response = await api.get('/groups');
      setGroups(response.data);
    } catch (err) {
      setError('Failed to load groups');
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/groups', { name, description: description.trim() || 'Expenses' });
      setName('');
      setDescription('');
      setShowModal(false);
      fetchGroups();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create group');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/groups/${id}`);
      fetchGroups();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete group');
    }
  };

  const copyInvite = (group) => {
    const link = `${window.location.origin}/join/${group.inviteToken}`;
    navigator.clipboard.writeText(link);
    setCopiedId(group._id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const openAddMember = (groupId) => {
    setAddMemberGroupId(groupId);
    setPhoneInput('');
    setAddMemberMsg('');
    setAddMemberErr('');
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setAddMemberMsg('');
    setAddMemberErr('');
    try {
      const res = await api.post(`/groups/${addMemberGroupId}/add-member`, { phoneNumber: phoneInput });
      setAddMemberMsg(res.data.message);
      setPhoneInput('');
    } catch (err) {
      setAddMemberErr(err.response?.data?.message || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (groupId, memberId) => {
    try {
      await api.delete(`/groups/${groupId}/members/${memberId}`);
      fetchGroups();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove member');
    }
  };

  const handleLeaveGroup = async (groupId) => {
    try {
      await api.post(`/groups/${groupId}/leave`);
      setViewMembersGroupId(null);
      fetchGroups();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to leave group');
    }
  };

  const handleJoinGroup = async (e) => {
    e.preventDefault();
    setJoinMsg('');
    setJoinErr('');
    let token = joinInput.trim();
    if (token.includes('/join/')) {
      token = token.split('/join/')[1];
    }
    if (!token) {
      setJoinErr('Please paste a valid invite link or code');
      return;
    }
    try {
      const res = await api.post(`/groups/join/${token}`);
      setJoinMsg(res.data.message || 'Joined group successfully');
      setJoinInput('');
      fetchGroups();
    } catch (err) {
      setJoinErr(err.response?.data?.message || 'Failed to join group');
    }
  };

  const viewMembersGroup = groups.find((g) => g._id === viewMembersGroupId);
  const ownedGroups = groups.filter((g) => g.owner === currentUserId);
  const joinedGroups = groups.filter((g) => g.owner !== currentUserId);

  const renderGroupCard = (group) => (
    <div key={group._id} className="card group-card">
      <h3 style={{ marginTop: 0, marginBottom: 4 }}>{group.name}</h3>
      <p style={{ color: 'var(--text-light)', fontSize: 14, marginTop: 0 }}>{group.description}</p>

      <div className="avatar-row">
        {group.members.map((m) => (
          <div key={m._id} className="avatar" title={m.name}>{getInitials(m.name)}</div>
        ))}
      </div>
      <p style={{ fontSize: 13, color: 'var(--text-light)' }}>{group.members.length} member{group.members.length !== 1 ? 's' : ''}</p>

      {group.totalExpenses > 0 && (
        <div className="stat-card" style={{ boxShadow: 'none', padding: '12px 0', margin: '10px 0' }}>
          <div className="stat-label">Total Household Expenses</div>
          <div className="stat-value expense">₹{group.totalExpenses}</div>
        </div>
      )}

      <div className="group-actions">
        <button className="btn btn-secondary" onClick={() => setViewMembersGroupId(group._id)}>Members</button>
        <button className="btn btn-secondary" onClick={() => copyInvite(group)}>
          {copiedId === group._id ? 'Copied!' : 'Invite Members'}
        </button>
        <button className="btn btn-secondary" onClick={() => openAddMember(group._id)}>Add by Phone</button>
        <Link to={`/groups/${group._id}/dashboard`} className="btn btn-primary" style={{ textDecoration: 'none', display: 'inline-block' }}>
          View Dashboard
        </Link>
        {group.owner === currentUserId ? (
          <button className="btn btn-delete" onClick={() => setConfirmDeleteGroupId(group._id)}>Delete</button>
        ) : (
          <button className="btn btn-delete" onClick={() => setConfirmLeaveGroupId(group._id)}>Leave Group</button>
        )}
      </div>

      {addMemberGroupId === group._id && (
        <form onSubmit={handleAddMember} style={{ marginTop: 14, borderTop: '1px solid var(--border)', paddingTop: 14 }}>
          <label style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>Add member by phone number</label>
          <input
            placeholder="Enter their phone number"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            required
            style={{ width: '100%', marginBottom: 10, boxSizing: 'border-box' }}
          />
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" type="submit">Send Invite</button>
            <button className="btn btn-secondary" type="button" onClick={() => setAddMemberGroupId(null)}>Cancel</button>
          </div>
          {addMemberMsg && <p style={{ color: 'var(--green)', fontSize: 13, marginTop: 8 }}>{addMemberMsg}</p>}
          {addMemberErr && <p className="error-text" style={{ fontSize: 13 }}>{addMemberErr}</p>}
        </form>
      )}
    </div>
  );

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <BackButton />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, marginBottom: 24 }}>
          <h1 style={{ margin: 0 }}>Groups</h1>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Create Group</button>
        </div>

        <div className="card group-card" style={{ marginBottom: 24 }}>
          <h3 style={{ marginTop: 0 }}>Join a Group</h3>
          <form onSubmit={handleJoinGroup} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input
              placeholder="Paste invite link or code here"
              value={joinInput}
              onChange={(e) => setJoinInput(e.target.value)}
              style={{ flex: 1, minWidth: 200 }}
            />
            <button className="btn btn-primary" type="submit">Join</button>
          </form>
          {joinMsg && <p style={{ color: 'var(--green)', fontSize: 13, marginTop: 8 }}>{joinMsg}</p>}
          {joinErr && <p className="error-text" style={{ fontSize: 13 }}>{joinErr}</p>}
        </div>

        {error && <p className="error-text">{error}</p>}

        <h2 style={{ fontSize: 20, marginBottom: 14 }}>Groups You Created</h2>
        {ownedGroups.length === 0 ? (
          <p style={{ color: 'var(--text-light)', marginBottom: 32 }}>You haven't created any groups yet.</p>
        ) : (
          <div className="group-grid" style={{ marginBottom: 32 }}>
            {ownedGroups.map((group) => renderGroupCard(group))}
          </div>
        )}

        <h2 style={{ fontSize: 20, marginBottom: 14 }}>Groups You Joined</h2>
        {joinedGroups.length === 0 ? (
          <p style={{ color: 'var(--text-light)' }}>You haven't joined any other groups yet.</p>
        ) : (
          <div className="group-grid">
            {joinedGroups.map((group) => renderGroupCard(group))}
          </div>
        )}

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
              <div className="modal-header">
                <h3 style={{ margin: 0 }}>Create Group</h3>
                <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
              </div>
              <form onSubmit={handleCreateGroup}>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label>Group Name</label>
                  <input placeholder="e.g. Home Expenses" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label>Description</label>
                  <input placeholder="What is this group for?" value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>
                {error && <p className="error-text">{error}</p>}
                <button className="btn btn-primary" type="submit">Create</button>
                <button type="button" className="btn btn-secondary" style={{ marginLeft: 10 }} onClick={() => setShowModal(false)}>Cancel</button>
              </form>
            </div>
          </div>
        )}

        {viewMembersGroup && (
          <div className="modal-overlay" onClick={() => setViewMembersGroupId(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
              <div className="modal-header">
                <h3 style={{ margin: 0 }}>{viewMembersGroup.name} — Members</h3>
                <button className="modal-close" onClick={() => setViewMembersGroupId(null)}>×</button>
              </div>
              <div className="list">
                {viewMembersGroup.members.map((m) => (
                  <div key={m._id} className="list-item">
                    <div>
                      <strong>{m.name}</strong>{m._id === viewMembersGroup.owner ? ' (Owner)' : ''}
                      <div style={{ fontSize: 13, color: 'var(--text-light)' }}>{m.phoneNumber}</div>
                    </div>
                    {viewMembersGroup.owner === currentUserId && m._id !== viewMembersGroup.owner && (
                      <button
                        className="btn btn-delete"
                        onClick={() => setConfirmRemoveMember({ groupId: viewMembersGroup._id, memberId: m._id, memberName: m.name })}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {confirmDeleteGroupId && (
          <ConfirmModal
            message="Are you sure you want to delete this group? This cannot be undone."
            onCancel={() => setConfirmDeleteGroupId(null)}
            onConfirm={() => { handleDelete(confirmDeleteGroupId); setConfirmDeleteGroupId(null); }}
          />
        )}

        {confirmRemoveMember && (
          <ConfirmModal
            message={`Remove ${confirmRemoveMember.memberName} from this group?`}
            onCancel={() => setConfirmRemoveMember(null)}
            onConfirm={() => { handleRemoveMember(confirmRemoveMember.groupId, confirmRemoveMember.memberId); setConfirmRemoveMember(null); }}
          />
        )}

        {confirmLeaveGroupId && (
          <ConfirmModal
            message="Are you sure you want to leave this group?"
            confirmLabel="Leave"
            onCancel={() => setConfirmLeaveGroupId(null)}
            onConfirm={() => { handleLeaveGroup(confirmLeaveGroupId); setConfirmLeaveGroupId(null); }}
          />
        )}
      </div>
    </div>
  );
}

export default Groups;