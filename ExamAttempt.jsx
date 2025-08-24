import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Timer from '../../components/Timer.jsx';
import { getAttempt, getQuestionsForExam, listExams, upsertResponses, getResponses, submitAttempt } from '../../services/data.js';
import './ExamAttempt.css';

export default function ExamAttempt() {
	const { id } = useParams();
	const attempt = getAttempt(id);
	const exam = attempt ? listExams().find(e => e.id === attempt.examId) : null;
	const questions = useMemo(() => (attempt ? getQuestionsForExam(attempt.examId) : []), [attempt?.examId]);
	const [index, setIndex] = useState(0);
	const [selected, setSelected] = useState(() => {
		const rs = attempt ? getResponses(attempt.id) : [];
		return Object.fromEntries(rs.map(r => [r.questionId, r.selectedOptionId]));
	});
	const navigate = useNavigate();

	useEffect(() => {
		if (!attempt) return;
		const handler = setInterval(() => {
			const payload = Object.entries(selected).map(([qid, sel]) => ({ attemptId: attempt.id, questionId: qid, selectedOptionId: sel }));
			upsertResponses(attempt.id, payload);
		}, 1000);
		return () => clearInterval(handler);
	}, [selected, attempt]);

	function onSelect(questionId, optionId) {
		setSelected(prev => ({ ...prev, [questionId]: optionId }));
	}

	function onSubmit() {
		if (attempt) submitAttempt(attempt.id);
		navigate('/student/exams');
	}

	if (!attempt || !exam) return <div className="panel">Attempt not found. Please start the exam again from My Exams.</div>;

	// Show detailed error if no questions
	if (questions.length === 0) {
		return (
			<div className="panel">
				<h3>No Questions Available</h3>
				<p>Exam: {exam.title}</p>
				<p>Subject ID: {exam.subjectId}</p>
				<p>Composition: Easy: {exam.composition?.Easy || 0}, Medium: {exam.composition?.Medium || 0}, Hard: {exam.composition?.Hard || 0}</p>
				<button className="btn" onClick={() => navigate('/student/exams')}>Back to Exams</button>
			</div>
		);
	}

	const q = questions[index];
	const total = questions.length;

	return (
		<div className="attempt-grid">
			<div className="panel">
				<div className="exam-header">
					<h3>{exam.title}</h3>
					<Timer minutes={exam.durationMinutes} startedAt={attempt.startedAt} onExpire={onSubmit} />
				</div>
				<div className="question-meta">Question {index + 1} of {total}</div>
				<div className="question-text">{q?.text}</div>
				<div className="grid cols-2">
					{q?.options.map(o => (
						<label key={o.id} className="btn" style={{ cursor: 'pointer' }}>
							<input type="radio" name={`q-${q.id}`} checked={selected[q.id] === o.id} onChange={() => onSelect(q.id, o.id)} style={{ marginRight: 8 }} />{o.text}
						</label>
					))}
				</div>
				<div className="next-prev-row">
					<button className="btn" onClick={() => setIndex(i => Math.max(0, i - 1))} disabled={index === 0}>Prev</button>
					<button className="btn primary" onClick={() => setIndex(i => Math.min(total - 1, i + 1))} disabled={index === total - 1}>Next</button>
				</div>
				<div className="submit-row">
					<button className="btn danger" onClick={onSubmit}>Submit</button>
				</div>
			</div>
			<div className="panel">
				<h3>Navigator</h3>
				<div className="navigator-grid">
					{questions.map((qq, i) => {
						const answered = !!selected[qq.id];
						return (
							<button key={qq.id} className={`btn ${i===index?'primary':''}`} onClick={() => setIndex(i)}>
								{i + 1}{answered ? '✓' : ''}
							</button>
						);
					})}
				</div>
			</div>
		</div>
	);
} 