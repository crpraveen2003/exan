import { useMemo, useState } from 'react';
import { createExam, deleteExam, listExams, listQuestions, listSubjects, updateExam } from '../../services/data.js';
import { getCurrentUser } from '../../services/auth.js';
import { useLocation } from 'react-router-dom';
import { TrashIcon } from '../../components/Icons.jsx';
import './Exams.css';

export default function Exams() {
	const me = getCurrentUser();
	const isExaminer = me?.role === 'Examiner';
	const { pathname } = useLocation();
	const subjects = listSubjects();
	const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [duration, setDuration] = useState(30);
	const [comp, setComp] = useState({ Easy: 10, Medium: 10, Hard: 10 });
	const [published, setPublished] = useState(false);
	const [editingId, setEditingId] = useState(null);
	const [_, force] = useState(0);
	const exams = useMemo(() => listExams({ subjectId }), [subjectId, _, editingId]);

	// Question picker state
	const [tab, setTab] = useState('details');
	const [filterDifficulty, setFilterDifficulty] = useState('');
	const allQuestions = useMemo(() => listQuestions({ subjectId, difficulty: filterDifficulty }), [subjectId, filterDifficulty, _]);
	const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);

	function toggleSelect(qid) {
		setSelectedQuestionIds(prev => prev.includes(qid) ? prev.filter(id => id !== qid) : [...prev, qid]);
	}

	function save() {
		const totalMarks = Number(comp.Easy) + Number(comp.Medium) + Number(comp.Hard);
		const payload = { title, description, subjectId, durationMinutes: Number(duration), totalMarks, composition: comp, isPublished: editingId ? Boolean(published) : true, questionIds: selectedQuestionIds };
		if (editingId) updateExam(editingId, payload); else createExam(payload);
		reset(); force(x => x + 1);
	}
	function reset() { setTitle(''); setDescription(''); setDuration(30); setComp({ Easy: 10, Medium: 10, Hard: 10 }); setPublished(false); setEditingId(null); setSelectedQuestionIds([]); setTab('details'); }
	function edit(e) { setEditingId(e.id); setTitle(e.title); setDescription(e.description); setDuration(e.durationMinutes); setComp(e.composition); setSubjectId(e.subjectId); setPublished(!!e.isPublished); setSelectedQuestionIds(e.questionIds || []); setTab('details'); }
	function del(id) { deleteExam(id); force(x => x + 1); }

	return (
		<div className="exams-page">
			{isExaminer && pathname.startsWith('/examiner') && (
				<div className="hero">
					<div>
						<h2>Welcome {me?.name}</h2>
						<div className="subtitle">Create and manage exams for your subjects. Ensure adequate question coverage by difficulty.</div>
					</div>
				</div>
			)}
			<div className="grid cols-2">
				<div className="panel">
					<h3>{editingId ? 'Edit Exam' : 'Create Exam'}</h3>
					<div className="row gap-8" style={{marginBottom: 12}}>
						<button className={`btn ${tab==='details'?'primary':''}`} onClick={() => setTab('details')}>Details</button>
						<button className={`btn ${tab==='questions'?'primary':''}`} onClick={() => setTab('questions')}>Questions</button>
					</div>
					{tab === 'details' ? (
						<div className="form">
							<div className="grid cols-2">
								<div className="field"><label>Title</label><input value={title} onChange={e => setTitle(e.target.value)} /></div>
								<div className="field"><label>Subject</label><select value={subjectId} onChange={e => setSubjectId(e.target.value)}>{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
							</div>
							<div className="field"><label>Description</label><input value={description} onChange={e => setDescription(e.target.value)} /></div>
							<div className="grid cols-3">
								<div className="field"><label>Duration (min)</label><input type="number" value={duration} onChange={e => setDuration(e.target.value)} /></div>
								<div className="field"><label>Easy</label><input type="number" value={comp.Easy} onChange={e => setComp({ ...comp, Easy: Number(e.target.value) })} /></div>
								<div className="field"><label>Medium</label><input type="number" value={comp.Medium} onChange={e => setComp({ ...comp, Medium: Number(e.target.value) })} /></div>
								<div className="field"><label>Hard</label><input type="number" value={comp.Hard} onChange={e => setComp({ ...comp, Hard: Number(e.target.value) })} /></div>
							</div>
							<div className="field"><label>Published</label><input type="checkbox" checked={published} onChange={e => setPublished(e.target.checked)} /></div>
							<div>
								<button className="btn primary" onClick={save}>{editingId ? 'Update' : 'Create'}</button>
								{editingId && <button className="btn" onClick={reset}>Cancel</button>}
							</div>
						</div>
					) : (
						<div>
							<div className="grid cols-3">
								<div className="field"><label>Difficulty</label><select value={filterDifficulty} onChange={e => setFilterDifficulty(e.target.value)}><option value="">All</option><option>Easy</option><option>Medium</option><option>Hard</option></select></div>
								<div className="field"><label>Subject</label><select value={subjectId} onChange={e => setSubjectId(e.target.value)}>{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
								<div className="field"><label>Selected</label><input value={selectedQuestionIds.length} readOnly /></div>
							</div>
							<div className="page-grid" style={{marginTop: 12}}>
								{allQuestions.map(q => (
									<div key={q.id} className="panel" style={{padding: 12, borderColor: selectedQuestionIds.includes(q.id) ? 'var(--primary)' : 'var(--border)'}}>
										<div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
											<div style={{fontWeight: 700}}>{q.text}</div>
											<button className={`btn ${selectedQuestionIds.includes(q.id)?'danger':''}`} onClick={() => toggleSelect(q.id)}>{selectedQuestionIds.includes(q.id)?'Remove':'Add'}</button>
										</div>
										<div className="footer-note">{q.difficulty}</div>
									</div>
								))}
							</div>
						</div>
					)}
				</div>
				<div className="panel">
					<h3>Exams</h3>
					<table className="table">
						<thead><tr><th>Title</th><th>Subject</th><th>Duration</th><th>Comp</th><th>Published</th><th className="exams-actions">Actions</th></tr></thead>
						<tbody>
							{exams.map(e => (
								<tr key={e.id}>
									<td>{e.title}</td>
									<td>{subjects.find(s => s.id === e.subjectId)?.name}</td>
									<td>{e.durationMinutes}m</td>
									<td>E{e.composition.Easy}/M{e.composition.Medium}/H{e.composition.Hard}</td>
									<td>{e.isPublished ? 'Yes' : 'No'}</td>
									<td>
										<button className="btn" onClick={() => edit(e)}>Edit</button>
										<button className="btn" onClick={() => { updateExam(e.id, { isPublished: !e.isPublished }); force(x => x + 1); }}>{e.isPublished ? 'Unpublish' : 'Publish'}</button>
										<button className="icon-btn" title="Delete" onClick={() => del(e.id)}><TrashIcon /></button>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
} 