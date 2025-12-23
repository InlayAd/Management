import React, { useEffect, useState } from 'react';
import { Trash2, ArrowUpRight, ArrowDownLeft, Plus } from 'lucide-react';
import { API_BASE_URL } from '../utils/config';

const Expenses = ({ refreshTrigger }) => {
    const [transactions, setTransactions] = useState([]);
    const [summary, setSummary] = useState({ expenses: 0, given: 0, taken: 0 });

    const fetchTransactions = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/expenses`);
            const data = await res.json();
            setTransactions(data);

            const stats = data.reduce((acc, curr) => {
                if (curr.type === 'Expense') acc.expenses += curr.amount;
                if (curr.type === 'Given') acc.given += curr.amount;
                if (curr.type === 'Taken') acc.taken += curr.amount;
                return acc;
            }, { expenses: 0, given: 0, taken: 0 });
            setSummary(stats);

        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, [refreshTrigger]);

    const deleteTransaction = async (id) => {
        await fetch(`${API_BASE_URL}/expenses/${id}`, { method: 'DELETE' });
        fetchTransactions();
    };

    const [newTxn, setNewTxn] = useState({ type: 'Expense', amount: '', description: '', category: 'General' });

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!newTxn.amount || !newTxn.description) return;

        await fetch(`${API_BASE_URL}/expenses`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTxn)
        });
        setNewTxn({ type: 'Expense', amount: '', description: '', category: 'General' });
        fetchTransactions();
    };

    return (
        <div>
            <h1 className="animate-fade-in">Wallet & Expenses</h1>

            {/* Manual Entry Form */}
            <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem', marginTop: '2rem', marginBottom: '2rem' }}>
                <h3>Add New Transaction</h3>
                <form onSubmit={handleCreate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr 1fr auto', gap: '1rem', alignItems: 'center' }}>
                    <select value={newTxn.type} onChange={e => setNewTxn({ ...newTxn, type: e.target.value })}>
                        <option value="Expense">Expense</option>
                        <option value="Given">Given (Lent)</option>
                        <option value="Taken">Taken (Borrowed)</option>
                    </select>
                    <input
                        type="number"
                        placeholder="Amount"
                        value={newTxn.amount}
                        onChange={e => setNewTxn({ ...newTxn, amount: e.target.value })}
                    />
                    <input
                        placeholder="Description"
                        value={newTxn.description}
                        onChange={e => setNewTxn({ ...newTxn, description: e.target.value })}
                    />
                    <input
                        placeholder="Category"
                        value={newTxn.category}
                        onChange={e => setNewTxn({ ...newTxn, category: e.target.value })}
                    />
                    <button type="submit" className="btn btn-primary"><Plus size={18} /></button>
                </form>
            </div>

            <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Total Spent</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>${summary.expenses}</div>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Lent to Others</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--success)' }}>${summary.given}</div>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Borrowed</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--danger)' }}>${summary.taken}</div>
                </div>
            </div>

            <div style={{ marginTop: '2rem', display: 'grid', gap: '0.75rem' }}>
                <h3 style={{ marginBottom: '0.5rem' }}>Recent Activity</h3>
                {transactions.map(txn => (
                    <div key={txn._id} className="glass-panel animate-fade-in" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{
                            width: 40, height: 40, borderRadius: '50%',
                            background: txn.type === 'Expense' ? 'rgba(234, 179, 8, 0.2)' : txn.type === 'Given' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: txn.type === 'Expense' ? 'var(--warning)' : txn.type === 'Given' ? 'var(--success)' : 'var(--danger)'
                        }}>
                            {txn.type === 'Expense' ? <ArrowUpRight /> : txn.type === 'Given' ? <ArrowUpRight /> : <ArrowDownLeft />}
                        </div>

                        <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600 }}>{txn.description}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{txn.type} • {txn.category}</div>
                        </div>

                        <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                            ${txn.amount}
                        </div>

                        <button onClick={() => deleteTransaction(txn._id)} className="btn btn-icon" style={{ color: 'var(--text-muted)' }}>
                            <Trash2 size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Expenses;
