import { useState, useEffect } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import BackButton from '../components/BackButton';

const CATEGORY_ICONS = {
  food: '🍔', grocery: '🛒', groceries: '🛒', clothes: '👕', clothing: '👕',
  petrol: '⛽', fuel: '⛽', transport: '🚗', travel: '🧳', bus: '🚌', taxi: '🚕', cab: '🚕', auto: '🛺',
  entertainment: '🎬', movies: '🎬', bills: '💡', electricity: '💡',
  health: '💊', medical: '💊', education: '📚', books: '📚',
  rent: '🏠', gifts: '🎁', mixed: '🧾', income: '💰', vegetables: '🥦', outing: '🧾',
  fruit: '🍎', fruits: '🍎', milk: '🥛', dairy: '🥛', bread: '🍞',
  rice: '🍚', eggs: '🥚', snacks: '🍪', beverages: '🥤', casualout: '🍿'
};

function getCategoryIcon(category) {
  if (!category) return '🛍️';
  const key = category.toLowerCase().replace(/\s+/g, '');
  return CATEGORY_ICONS[key] || '🛍️';
}

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [groups, setGroups] = useState([]);

  const [showModal, setShowModal] = useState(false);

  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  const [visibility, setVisibility] = useState('private');
  const [groupId, setGroupId] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const [useItems, setUseItems] = useState(false);
  const [items, setItems] = useState([{ name: '', category: '', price: '' }]);

  const [searchText, setSearchText] = useState('');
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');

  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });

  const fetchExpenses = async () => {
    try {
      const response = await api.get('/expenses');
      setExpenses(response.data);
    } catch (err) {
      setError('Failed to load expenses');
    }
  };

  const fetchGroups = async () => {
    try {
      const response = await api.get('/groups');
      setGroups(response.data);
    } catch (err) {
      // groups are optional
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    fetchExpenses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    fetchGroups();
  }, []);

  const resetForm = () => {
    setAmount('');
    setType('expense');
    setCategory('');
    setDate('');
    setNote('');
    setVisibility('private');
    setGroupId('');
    setEditingId(null);
    setUseItems(false);
    setItems([{ name: '', category: '', price: '' }]);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleItemChange = (index, field, value) => {
    setItems(items.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  };

  const addItemRow = () => setItems([...items, { name: '', category: '', price: '' }]);
  const removeItemRow = (index) => setItems(items.filter((_, i) => i !== index));

  const itemsTotal = items.reduce((sum, item) => sum + (Number(item.price) || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      type, date, note, visibility,
      group: visibility === 'group' ? groupId : null
    };

    if (useItems) {
      const cleanItems = items.filter((i) => i.name && i.category && i.price);
      if (cleanItems.length === 0) {
        setError('Add at least one item with name, category and price');
        return;
      }
      payload.items = cleanItems.map((i) => ({ name: i.name, category: i.category, price: Number(i.price) }));
    } else {
      payload.amount = amount;
      payload.category = type === 'income' ? 'Income' : category;
    }

    try {
      if (editingId) {
        await api.put(`/expenses/${editingId}`, payload);
      } else {
        await api.post('/expenses', payload);
      }
      fetchExpenses();
      closeModal();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save expense');
    }
  };

  const handleEdit = (expense) => {
    setEditingId(expense._id);
    setType(expense.type);
    setDate(expense.date.slice(0, 10));
    setNote(expense.note || '');
    setVisibility(expense.visibility || 'private');
    setGroupId(expense.group || '');

    if (expense.items && expense.items.length > 0) {
      setUseItems(true);
      setItems(expense.items.map((i) => ({ name: i.name, category: i.category, price: i.price })));
    } else {
      setUseItems(false);
      setAmount(expense.amount);
      setCategory(expense.category);
      setItems([{ name: '', category: '', price: '' }]);
    }

    setShowModal(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/expenses/${id}`);
      fetchExpenses();
    } catch (err) {
      setError('Failed to delete expense');
    }
  };

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  };

  const sortArrow = (key) => {
    if (sortConfig.key !== key) return '';
    return sortConfig.direction === 'asc' ? ' ▲' : ' ▼';
  };

  const filteredExpenses = expenses.filter((exp) => {
    const label = (exp.note || exp.category || '').toLowerCase();
    const matchesSearch = searchText === '' || label.includes(searchText.toLowerCase()) || exp.category.toLowerCase().includes(searchText.toLowerCase());

    const expDate = exp.date.slice(0, 10);
    const matchesFrom = filterFrom === '' || expDate >= filterFrom;
    const matchesTo = filterTo === '' || expDate <= filterTo;

    return matchesSearch && matchesFrom && matchesTo;
  });

  const sortedExpenses = [...filteredExpenses].sort((a, b) => {
    let valA, valB;

    if (sortConfig.key === 'date') {
      valA = new Date(a.date).getTime();
      valB = new Date(b.date).getTime();
    } else if (sortConfig.key === 'amount') {
      valA = a.amount;
      valB = b.amount;
    } else if (sortConfig.key === 'category') {
      valA = a.category.toLowerCase();
      valB = b.category.toLowerCase();
    } else if (sortConfig.key === 'type') {
      valA = a.type.toLowerCase();
      valB = b.type.toLowerCase();
    } else {
      return 0;
    }

    if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
    if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <BackButton />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h1 style={{ margin: 0 }}>Expenses</h1>
          <button className="btn btn-primary" onClick={openAddModal}>+ Add Expense</button>
        </div>

        <div className="card">
          <div className="form-row">
            <div className="form-group">
              <label>Search</label>
              <input type="text" placeholder="Search by name or category" value={searchText} onChange={(e) => setSearchText(e.target.value)} />
            </div>
            <div className="form-group">
              <label>From</label>
              <input type="date" value={filterFrom} onChange={(e) => setFilterFrom(e.target.value)} />
            </div>
            <div className="form-group">
              <label>To</label>
              <input type="date" value={filterTo} onChange={(e) => setFilterTo(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ cursor: 'pointer' }} onClick={() => handleSort('date')}>Date{sortArrow('date')}</th>
                  <th>Description</th>
                  <th style={{ cursor: 'pointer' }} onClick={() => handleSort('category')}>Category{sortArrow('category')}</th>
                  <th style={{ cursor: 'pointer' }} onClick={() => handleSort('type')}>Type{sortArrow('type')}</th>
                  <th style={{ cursor: 'pointer' }} onClick={() => handleSort('amount')}>Amount{sortArrow('amount')}</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-light)' }}>No transactions found.</td>
                  </tr>
                ) : (
                  sortedExpenses.map((exp) => (
                    <tr key={exp._id}>
                      <td>{new Date(exp.date).toLocaleDateString()}</td>
                      <td>
                        {getCategoryIcon(exp.type === 'income' ? 'income' : exp.category)} {exp.note || exp.category}
                        {exp.items && exp.items.length > 0 && (
                          <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 12, color: 'var(--text-light)' }}>
                            {exp.items.map((item, i) => (
                              <li key={i}>{getCategoryIcon(item.category)} {item.name} ({item.category}) — ₹{item.price}</li>
                            ))}
                          </ul>
                        )}
                      </td>
                      <td>{exp.category}</td>
                      <td>
                        <span className={`badge ${exp.type === 'income' ? 'badge-income' : 'badge-expense'}`}>
                          {exp.type}
                        </span>
                      </td>
                      <td style={{ color: exp.type === 'income' ? 'var(--green)' : 'var(--red)', fontWeight: 600 }}>
                        {exp.type === 'income' ? '+' : '-'}₹{exp.amount}
                      </td>
                      <td>
                        <div className="list-item-actions">
                          <button className="btn btn-edit" onClick={() => handleEdit(exp)}>Edit</button>
                          <button className="btn btn-delete" onClick={() => handleDelete(exp._id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 style={{ margin: 0 }}>{editingId ? 'Update Transaction' : 'Add Transaction'}</h3>
                <button className="modal-close" onClick={closeModal}>×</button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Type</label>
                    <select value={type} onChange={(e) => setType(e.target.value)}>
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Date</label>
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>Title / Note</label>
                    <input type="text" placeholder="e.g. DMart shopping" value={note} onChange={(e) => setNote(e.target.value)} />
                  </div>
                </div>

                {type === 'expense' && (
                  <div className="form-row" style={{ alignItems: 'center' }}>
                    <label style={{ fontSize: 14 }}>
                      <input type="checkbox" checked={useItems} onChange={(e) => setUseItems(e.target.checked)} style={{ marginRight: 8 }} />
                      Break this into multiple items
                    </label>
                  </div>
                )}

                {!useItems && (
                  <div className="form-row">
                    <div className="form-group">
                      <label>Amount</label>
                      <input type="number" placeholder="e.g. 500" value={amount} onChange={(e) => setAmount(e.target.value)} required />
                    </div>
                    {type === 'expense' && (
                      <div className="form-group">
                        <label>Category</label>
                        <input type="text" placeholder="e.g. Groceries" value={category} onChange={(e) => setCategory(e.target.value)} required />
                      </div>
                    )}
                  </div>
                )}

                {useItems && (
                  <div style={{ marginBottom: 16 }}>
                    {items.map((item, index) => (
                      <div className="form-row" key={index} style={{ marginBottom: 8 }}>
                        <div className="form-group">
                          <label>Item Name</label>
                          <input type="text" placeholder="e.g. Milk" value={item.name} onChange={(e) => handleItemChange(index, 'name', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>Category</label>
                          <input type="text" placeholder="e.g. Grocery" value={item.category} onChange={(e) => handleItemChange(index, 'category', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label>Price</label>
                          <input type="number" placeholder="e.g. 250" value={item.price} onChange={(e) => handleItemChange(index, 'price', e.target.value)} />
                        </div>
                        {items.length > 1 && (
                          <button type="button" className="btn btn-delete" style={{ alignSelf: 'flex-end' }} onClick={() => removeItemRow(index)}>
                            Remove
                          </button>
                        )}
                      </div>
                    ))}
                    <button type="button" className="btn" onClick={addItemRow}>+ Add Item</button>
                    <p style={{ marginTop: 10, fontWeight: 600 }}>Total: ₹{itemsTotal}</p>
                  </div>
                )}

                <div className="form-row">
                  <div className="form-group">
                    <label>Visibility</label>
                    <select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
                      <option value="private">Private</option>
                      <option value="group">Group</option>
                    </select>
                  </div>
                  {visibility === 'group' && (
                    <div className="form-group">
                      <label>Group</label>
                      <select value={groupId} onChange={(e) => setGroupId(e.target.value)} required>
                        <option value="">Select group</option>
                        {groups.map((g) => (
                          <option key={g._id} value={g._id}>{g.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {error && <p className="error-text">{error}</p>}
                <button className="btn btn-primary" type="submit">{editingId ? 'Update' : 'Add'}</button>
                <button type="button" className="btn" style={{ marginLeft: 10 }} onClick={closeModal}>Cancel</button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Expenses;