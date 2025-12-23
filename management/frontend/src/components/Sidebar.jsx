import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, DollarSign } from 'lucide-react';

const Sidebar = () => {
    return (
        <div className="sidebar">
            <div className="logo" style={{ marginBottom: '2rem' }}>
                <LayoutDashboard size={28} color="var(--primary)" />
            </div>

            <NavLink
                to="/tasks"
                className={({ isActive }) => `btn btn-icon ${isActive ? 'active' : ''}`}
                style={({ isActive }) => ({ color: isActive ? 'var(--primary)' : 'var(--text-muted)' })}
                title="Tasks"
            >
                <CheckSquare size={24} />
            </NavLink>

            <NavLink
                to="/expenses"
                className={({ isActive }) => `btn btn-icon ${isActive ? 'active' : ''}`}
                style={({ isActive }) => ({ color: isActive ? 'var(--primary)' : 'var(--text-muted)' })}
                title="Expenses"
            >
                <DollarSign size={24} />
            </NavLink>
        </div>
    );
};

export default Sidebar;
