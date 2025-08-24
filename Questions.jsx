import { useMemo, useState } from 'react';
import { createQuestion, deleteQuestion, listQuestions, listSubjects, updateQuestion } from '../../services/data.js';
import { TrashIcon } from '../../components/Icons.jsx';
import './Questions.css';

export default function Questions() {
	const subjects = listSubjects();
	const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
	const [difficulty, setDifficulty] = useState('');
	const [search, setSearch] = useState('');
	const [text, setText] = useState('');
	const [options, setOptions] = useState(['', '', '', '']);
	const [correct, setCorrect] = useState(0);
	const [mode, setMode] = useState('create');
	const [editingId, setEditingId] = useState(null);
	const [_, force] = useState(0);
	const questions = useMemo(() => listQuestions({ subjectId, difficulty, search }), [subjectId, difficulty, search, _, mode]);


	function resetForm() { setText(''); setOptions(['', '', '', '']); setCorrect(0); setMode('create'); setEditingId(null); }

	function save() {
		const payload = {
			subjectId,
			text,
			category: 'MCQ',
			difficulty: difficulty || 'Easy',
			options: options.map((t, i) => ({ id: crypto.randomUUID(), text: t, correct: i === Number(correct) }))
		};
		
		if (mode === 'create') createQuestion(payload); else updateQuestion(editingId, payload);
		resetForm(); force(x => x + 1);
	}

	function edit(q) {
		setMode('edit'); setEditingId(q.id); setText(q.text); setOptions(q.options.map(o => o.text)); setCorrect(q.options.findIndex(o => o.correct)); setSubjectId(q.subjectId); setDifficulty(q.difficulty);
	}

	function del(id) { 
		deleteQuestion(id); 
		force(x => x + 1); 
	}

	return (
		<div className="grid cols-2">
			<div className="panel">
				<h3>Filters</h3>
				<div className="grid cols-3">
					<div className="field"><label>Subject</label><select value={subjectId} onChange={e => setSubjectId(e.target.value)}>{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
					<div className="field"><label>Difficulty</label><select value={difficulty} onChange={e => setDifficulty(e.target.value)}><option value="">All</option><option>Easy</option><option>Medium</option><option>Hard</option></select></div>
					<div className="field"><label>Search</label><input value={search} onChange={e => setSearch(e.target.value)} placeholder="keyword" /></div>
				</div>
			</div>
			<div className="panel">
				<h3>{mode === 'create' ? 'Create Question' : 'Edit Question'}</h3>
				<div className="form">
					<div className="field"><label>Text</label><textarea rows={3} value={text} onChange={e => setText(e.target.value)} /></div>
					<div className="grid cols-2">
						<div className="field"><label>Difficulty</label><select value={difficulty} onChange={e => setDifficulty(e.target.value)}><option>Easy</option><option>Medium</option><option>Hard</option></select></div>
						<div className="field"><label>Subject</label><select value={subjectId} onChange={e => setSubjectId(e.target.value)}>{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
					</div>
					<div className="grid cols-2">
						<div className="field"><label>Option A</label><input value={options[0]} onChange={e => setOptions(v => { const n=[...v]; n[0]=e.target.value; return n; })} /></div>
						<div className="field"><label>Option B</label><input value={options[1]} onChange={e => setOptions(v => { const n=[...v]; n[1]=e.target.value; return n; })} /></div>
						<div className="field"><label>Option C</label><input value={options[2]} onChange={e => setOptions(v => { const n=[...v]; n[2]=e.target.value; return n; })} /></div>
						<div className="field"><label>Option D</label><input value={options[3]} onChange={e => setOptions(v => { const n=[...v]; n[3]=e.target.value; return n; })} /></div>
					</div>
					<div className="field"><label>Correct</label><select value={String(correct)} onChange={e => setCorrect(Number(e.target.value))}><option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option></select></div>
					<div className="row gap-8">
						<button className="btn primary" onClick={save}>{mode === 'create' ? 'Create' : 'Update'}</button>
						{mode === 'edit' && <button className="btn" onClick={resetForm}>Cancel</button>}
					</div>
				</div>
			</div>
			<div className="panel">
				<h3>Questions</h3>
				<table className="table">
					<thead><tr><th>Text</th><th>Subject</th><th>Difficulty</th><th className="questions-actions">Actions</th></tr></thead>
					<tbody>
						{questions.map(q => (
							<tr key={q.id}>
								<td>{q.text}</td>
								<td>{subjects.find(s => s.id === q.subjectId)?.name}</td>
								<td>{q.difficulty}</td>
								<td>
									<button className="btn" onClick={() => edit(q)}>Edit</button>
									<button className="icon-btn" title="Delete" onClick={() => del(q.id)}><TrashIcon /></button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
} 