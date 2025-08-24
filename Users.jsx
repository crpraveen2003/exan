import { useMemo, useState } from 'react';
import { adminCreateUser, deleteUser, getUsers, setUserActive } from '../../services/auth.js';
import { TrashIcon } from '../../components/Icons.jsx';
import './Users.css';

export default function Users() {
	const [role, setRole] = useState('Student');
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [message, setMessage] = useState('');
	const [_, force] = useState(0);
	const users = useMemo(() => getUsers(), [_, role]);

	function onCreate() {
		if (!name || !email || !password) return;
		try {
			adminCreateUser({ name, email, password, role });
			setMessage('User created');
			setTimeout(() => setMessage(''), 1000);
			setName(''); setEmail(''); setPassword(''); setRole('Student'); force(x => x + 1);
		} catch (err) { setMessage(err.message || 'Failed to create user'); }
	}

	function onDelete(id) {
		if (!confirm('Delete this user?')) return;
		try {
			deleteUser(id);
			setMessage('User deleted');
			setTimeout(() => setMessage(''), 1000);
			force(x => x + 1);
		} catch (err) {
			setMessage(err.message || 'Cannot delete user');
		}
	}

	return (
		<div className="grid cols-2">
			<div className="panel">
				<h3>Create User</h3>
				<div className="form">
					<div className="grid cols-3">
						<div className="field"><label>Role</label><select value={role} onChange={e => setRole(e.target.value)}><option value="Student">Student</option><option value="Examiner">Examiner</option></select></div>
						<div className="field"><label>Name</label><input value={name} onChange={e => setName(e.target.value)} /></div>
						<div className="field"><label>Email</label><input value={email} onChange={e => setEmail(e.target.value)} /></div>
					</div>
					<div className="field"><label>Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} /></div>
					<div><button className="btn primary" onClick={onCreate}>Create</button></div>
					{message && <div className="footer-note">{message}</div>}
				</div>
			</div>
			<div className="panel">
				<h3>Users</h3>
				<table className="table">
					<thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th className="users-actions">Actions</th></tr></thead>
					<tbody>
						{users.map(u => (
							<tr key={u.id}>
								<td>{u.name}</td>
								<td>{u.email}</td>
								<td>{u.role}</td>
								<td>{u.isActive !== false ? <span className="badge success">Active</span> : <span className="badge warn">Inactive</span>}</td>
								<td>
									{u.isActive !== false ? (
										<button className="btn" onClick={() => { setUserActive(u.id, false); force(x => x + 1); }}>Deactivate</button>
									) : (
										<button className="btn" onClick={() => { setUserActive(u.id, true); force(x => x + 1); }}>Activate</button>
									)}
									<button className="icon-btn" title="Delete user" onClick={() => onDelete(u.id)}><TrashIcon /></button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
} 