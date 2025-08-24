import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getAttempt, getQuestionsForExam, getResponses } from '../../services/data.js';
import './ExamResult.css';

export default function ExamResult() {
	const { id } = useParams();
	const attempt = getAttempt(id);
	const questions = useMemo(() => getQuestionsForExam(attempt.examId), [attempt.examId]);
	const responses = getResponses(attempt.id);
	const correctMap = new Map();
	let correctCount = 0;
	for (const q of questions) {
		const r = responses.find(x => x.questionId === q.id);
		const ok = r && q.options.find(o => o.correct)?.id === r.selectedOptionId;
		correctMap.set(q.id, ok);
		if (ok) correctCount++;
	}

	return (
		<div className="panel">
			<h3>Result</h3>
			<div className="results-row">
				<div className="badge success">Score: {attempt.score}</div>
				<div className="badge">Correct: {correctCount} / {questions.length}</div>
				<div className="badge">Time: {Math.round(attempt.timeTakenSeconds/60)}m</div>
			</div>
			<table className="table">
				<thead><tr><th>#</th><th>Question</th><th>Status</th></tr></thead>
				<tbody>
					{questions.map((q, i) => (
						<tr key={q.id}>
							<td>{i + 1}</td>
							<td>{q.text}</td>
							<td>{correctMap.get(q.id) ? <span className="badge success">Correct</span> : <span className="badge warn">Wrong</span>}</td>
						</tr>
					))}
				</tbody>
			</table>
			<div className="mt-12">
				<Link className="btn" to="/student/exams">Back to Exams</Link>
			</div>
		</div>
	);
} 