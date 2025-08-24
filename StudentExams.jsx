import { useMemo, useState } from 'react';
import { listExams, getAttemptByExamAndUser, startAttempt, listQuestions, listSubjects, listAttempts } from '../../services/data.js';
import { useLocation } from 'react-router-dom';
import { getCurrentUser } from '../../services/auth.js';
import { useNavigate } from 'react-router-dom';
import './StudentExams.css';

export default function StudentExams() {
	const exams = useMemo(() => listExams({ published: true }), []);
	const subjects = listSubjects();
	const [qbSubjectId, setQbSubjectId] = useState(subjects[0]?.id || '');
	const [qbDifficulty, setQbDifficulty] = useState('');
	const qbItems = useMemo(() => listQuestions({ subjectId: qbSubjectId, difficulty: qbDifficulty }), [qbSubjectId, qbDifficulty]);
	const qbItemsShown = useMemo(() => qbItems.filter(q => Array.isArray(q.options) && q.options.some(o => o.correct)), [qbItems]);
	const user = getCurrentUser();
	const navigate = useNavigate();
	const { pathname } = useLocation();
	const showQB = pathname.includes('/student/qb');

	// Calculate best score for KPI
	const myAttempts = useMemo(() => 
		listAttempts().filter(a => a.userId === user.id && a.status === 'Submitted'),
		[user.id]
	);
	const bestScore = useMemo(() => 
		myAttempts.length > 0 ? Math.max(...myAttempts.map(a => a.score)) : 0,
		[myAttempts]
	);

	function onStart(examId) {
		const attempt = startAttempt({ examId, userId: user.id });
		navigate(`/student/attempt/${attempt.id}`);
	}

	const pending = exams.filter(e => !getAttemptByExamAndUser(e.id, user.id) || getAttemptByExamAndUser(e.id, user.id)?.status !== 'Submitted').length;
	const completed = exams.length - pending;

	return (
		<div className="student-page">
			{!showQB && (
			<>
				<div className="hero">
					<div>
						<h2>Welcome {user?.name}</h2>
						<div className="subtitle">Pick an available exam and start when ready. Your progress is auto-saved.</div>
					</div>
				</div>
				<div className="kpis">
					<div className="kpi"><div className="label">Available</div><div className="value">{exams.length}</div><div className="hint">Published exams</div></div>
					<div className="kpi"><div className="label">Completed</div><div className="value">{completed}</div><div className="hint">Submitted</div></div>
					<div className="kpi"><div className="label">Pending</div><div className="value">{pending}</div><div className="hint">Yet to submit</div></div>
					<div className="kpi"><div className="label">Best Score</div><div className="value">{bestScore}</div><div className="hint">Highest achieved</div></div>
				</div>
				<div className="panel">
					<h3>Available Exams</h3>
					<table className="table">
						<thead><tr><th>Title</th><th>Duration</th><th>Status</th><th className="col-actions-160">Action</th></tr></thead>
						<tbody>
							{exams.map(e => {
								const attempt = getAttemptByExamAndUser(e.id, user.id);
								const status = attempt ? attempt.status : 'Not started';
								return (
									<tr key={e.id}>
										<td>{e.title}</td>
										<td>{e.durationMinutes}m</td>
										<td>{status}</td>
										<td>
											<button className="btn primary" onClick={() => onStart(e.id)}>{attempt ? 'Resume' : 'Start'}</button>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			</>
			)}
			{showQB && (
			<div className="panel">
				<h3>Question Bank (Read-only)</h3>
				<div className="grid cols-3">
					<div className="field"><label>Subject</label><select value={qbSubjectId} onChange={e => setQbSubjectId(e.target.value)}>{subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
					<div className="field"><label>Difficulty</label><select value={qbDifficulty} onChange={e => setQbDifficulty(e.target.value)}><option value="">All</option><option>Easy</option><option>Medium</option><option>Hard</option></select></div>
				</div>
				<div className="page-grid" style={{marginTop: 12}}>
					{qbItemsShown.map(q => {
						const correct = q.options.find(o => o.correct);
						return (
							<div key={q.id} className="panel" style={{padding: 12}}>
								<div style={{fontWeight: 700, marginBottom: 6}}>{q.text}</div>
								{correct && <div className="footer-note">Answer: {correct.text}</div>}
							</div>
						);
					})}
					{qbItemsShown.length === 0 && <div className="footer-note">No questions found.</div>}
				</div>
			</div>
			)}
		</div>
	);
} 