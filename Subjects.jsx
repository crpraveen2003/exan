import { useMemo, useState } from 'react';
import { createSubject, deleteSubject, listSubjects, updateSubject } from '../../services/data.js';
import { TrashIcon } from '../../components/Icons.jsx';
import './Subjects.css';

export default function Subjects() {
	const [name, setName] = useState('');
	const [description, setDescription] = useState('');
	const [editingId, setEditingId] = useState(null);
	const [_, force] = useState(0);
	const subjects = useMemo(() => listSubjects(), [_, editingId]);

	function save() {
		if (!name.trim()) return;
		if (editingId) updateSubject(editingId, { name, description }); else createSubject({ name, description });
		setName(''); setDescription(''); setEditingId(null); force(x => x + 1);
	}
	function edit(s) { setEditingId(s.id); setName(s.name); setDescription(s.description || ''); }
	function del(id) { deleteSubject(id); force(x => x + 1); }

	return (
		<div className="grid cols-2">
			<div className="panel">
				<h3>{editingId ? 'Edit Subject' : 'Add Subject'}</h3>
				<div className="form">
					<div className="field"><label>Name</label><input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Java" /></div>
					<div className="field"><label>Description</label><input value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional" /></div>
					<div className="row gap-8">
						<button className="btn primary" onClick={save}>{editingId ? 'Update' : 'Create'}</button>
						{editingId && <button className="btn" onClick={() => { setEditingId(null); setName(''); setDescription(''); }}>Cancel</button>}
					</div>
				</div>
			</div>
			<div className="panel">
				<h3>Subjects</h3>
				<table className="table">
					<thead><tr><th>Name</th><th>Description</th><th className="subjects-actions">Actions</th></tr></thead>
					<tbody>
						{subjects.map(s => (
							<tr key={s.id}>
								<td>{s.name}</td>
								<td>{s.description}</td>
								<td>
									<button className="btn" onClick={() => edit(s)}>Edit</button>
									<button className="icon-btn" title="Delete" onClick={() => del(s.id)}><TrashIcon /></button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
} 