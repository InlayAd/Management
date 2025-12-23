import React, { useEffect, useState } from 'react';
import { Trash2, Plus, CheckCircle } from 'lucide-react';
import { API_BASE_URL } from '../utils/config';

const Tasks = ({ refreshTrigger }) => {
    const [tasks, setTasks] = useState([]);
    const [error, setError] = useState(null);

    const fetchTasks = async () => {
        try {
            setError(null);
            const res = await fetch(`${API_BASE_URL}/tasks`);
            if (!res.ok) {
                const errBody = await res.json().catch(() => ({}));
                throw new Error(errBody.message || `Fetch failed: ${res.status}`);
            }

            const data = await res.json();
            if (Array.isArray(data)) {
                setTasks(data);
            } else {
                console.error("API returned non-array:", data);
                setError("Data error: Received non-array format");
                setTasks([]);
            }
        } catch (err) {
            console.error(err);
            setError(err.message);
            setTasks([]);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, [refreshTrigger]);

    const deleteTask = async (id) => {
        if (!window.confirm("Are you sure you want to delete this task?")) return;
        await fetch(`${API_BASE_URL}/tasks/${id}`, { method: 'DELETE' });
        fetchTasks();
    };

    const toggleComplete = async (task) => {
        await fetch(`${API_BASE_URL}/tasks/${task._id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completed: !task.completed })
        });
        fetchTasks();
    }

    const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'Medium' });

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!newTask.title) return;

        await fetch(`${API_BASE_URL}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTask)
        });
        setNewTask({ title: '', description: '', priority: 'Medium' });
        fetchTasks();
    };

    const getPriorityColor = (p) => {
        switch (p) {
            case 'High': return 'var(--danger)'; // Red
            case 'Medium': return 'var(--warning)'; // Yellow
            case 'Low': return 'var(--success)'; // Green
            default: return 'var(--text-muted)';
        }
    };

    return (
        <div>
            <h1 className="animate-fade-in">Tasks</h1>

            {error && <div style={{ color: 'var(--danger)', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', marginBottom: '1rem' }}>
                Error loading tasks: {error}
            </div>}

            <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <h3>Add New Task</h3>
                <form onSubmit={handleCreate} style={{ display: 'grid', gap: '1rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                        <input
                            placeholder="Task Title"
                            value={newTask.title}
                            onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                        />
                        <select
                            value={newTask.priority}
                            onChange={e => setNewTask({ ...newTask, priority: e.target.value })}
                        >
                            <option value="High">High Priority</option>
                            <option value="Medium">Medium Priority</option>
                            <option value="Low">Low Priority</option>
                        </select>
                    </div>
                    <input
                        placeholder="Description (Optional)"
                        value={newTask.description}
                        onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                    />
                    <button type="submit" className="btn btn-primary" style={{ justifySelf: 'start' }}>
                        <Plus size={18} /> Add Task
                    </button>
                </form>
            </div>
            <div style={{ marginTop: '2rem', display: 'grid', gap: '1rem' }}>
                {tasks.map(task => (
                    <div key={task._id} className="glass-panel animate-fade-in" style={{
                        padding: '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        border: task.completed ? '2px solid var(--success)' : '1px solid rgba(255, 255, 255, 0.1)',
                        opacity: task.completed ? 0.8 : 1
                    }}>
                        <button
                            onClick={() => toggleComplete(task)}
                            className="btn btn-icon"
                            style={{
                                color: task.completed ? 'var(--success)' : 'var(--text-muted)',
                                background: task.completed ? 'rgba(76, 201, 132, 0.1)' : 'transparent',
                                borderRadius: '50%',
                                padding: '4px'
                            }}
                        >
                            <CheckCircle fill={task.completed ? "currentColor" : "none"} />
                        </button>
                        <div style={{ flex: 1, textDecoration: task.completed ? 'line-through' : 'none', color: task.completed ? 'var(--text-muted)' : 'var(--text-main)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ fontWeight: 600 }}>{task.title}</span>
                                <span style={{
                                    fontSize: '0.7rem',
                                    padding: '2px 8px',
                                    borderRadius: '10px',
                                    border: `1px solid ${getPriorityColor(task.priority)}`,
                                    color: getPriorityColor(task.priority)
                                }}>
                                    {task.priority}
                                </span>
                            </div>
                            {task.description && <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>{task.description}</div>}
                        </div>
                        <button onClick={() => deleteTask(task._id)} className="btn btn-icon" style={{ color: 'var(--danger)' }}>
                            <Trash2 size={18} />
                        </button>
                    </div>
                ))}
                {tasks.length === 0 && <div style={{ color: 'var(--text-muted)', textAlign: 'center' }}>No tasks yet. Ask the AI to create one!</div>}
            </div>
        </div>
    );
};

export default Tasks;
