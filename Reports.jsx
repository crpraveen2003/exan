import { useMemo, useState } from 'react';
import { listAttempts, listExams, listQuestions, listSubjects, getQuestionsForExam } from '../../services/data.js';
import { getUsers } from '../../services/auth.js';
import './Reports.css';

export default function Reports() {
	const subjects = listSubjects();
	const exams = listExams();
	const users = getUsers();
	const attempts = listAttempts().filter(a => a.status === 'Submitted');
	const [selectedExamId, setSelectedExamId] = useState('all');

	// Overall Leaderboard
	const overallLeaderboard = useMemo(() => {
		const userScores = {};
		
		attempts.forEach(attempt => {
			if (!userScores[attempt.userId]) {
				const user = users.find(u => u.id === attempt.userId);
				userScores[attempt.userId] = {
					userId: attempt.userId,
					userName: user?.name || 'Unknown',
					userRole: user?.role || 'Unknown',
					totalScore: 0,
					totalExams: 0,
					avgScore: 0,
					bestScore: 0,
					totalTime: 0
				};
			}
			
			userScores[attempt.userId].totalScore += attempt.score;
			userScores[attempt.userId].totalExams += 1;
			userScores[attempt.userId].bestScore = Math.max(userScores[attempt.userId].bestScore, attempt.score);
			userScores[attempt.userId].totalTime += attempt.timeTakenSeconds;
		});
		
		return Object.values(userScores)
			.map(user => ({
				...user,
				avgScore: user.totalExams > 0 ? Math.round(user.totalScore / user.totalExams) : 0,
				avgTime: user.totalExams > 0 ? Math.round(user.totalTime / user.totalExams / 60) : 0
			}))
			.sort((a, b) => b.avgScore - a.avgScore)
			.map((user, index) => ({ ...user, rank: index + 1 }));
	}, [attempts, users]);

	// Exam-wise Leaderboards
	const examLeaderboards = useMemo(() => {
		const leaderboards = {};
		
		exams.forEach(exam => {
			const examAttempts = attempts
				.filter(a => a.examId === exam.id)
				.sort((a, b) => b.score - a.score);
			
			leaderboards[exam.id] = {
				examTitle: exam.title,
				subjectName: subjects.find(s => s.id === exam.subjectId)?.name || 'Unknown',
				totalMarks: exam.totalMarks || 0,
				attempts: examAttempts.map((attempt, index) => {
					const user = users.find(u => u.id === attempt.userId);
					const questions = getQuestionsForExam(exam.id);
					const percentage = questions.length > 0 ? Math.round((attempt.score / questions.length) * 100) : 0;
					
					return {
						...attempt,
						userName: user?.name || 'Unknown',
						userRole: user?.role || 'Unknown',
						rank: index + 1,
						percentage,
						timeMinutes: Math.round(attempt.timeTakenSeconds / 60),
						pass: attempt.score >= Math.ceil((questions.length || 1) / 2)
					};
				})
			};
		});
		
		return leaderboards;
	}, [exams, attempts, users, subjects]);

	// Subject-wise Performance
	const subjectPerformance = useMemo(() => {
		const performance = {};
		
		subjects.forEach(subject => {
			const subjectExams = exams.filter(e => e.subjectId === subject.id);
			const subjectAttempts = attempts.filter(a => 
				subjectExams.some(e => e.id === a.examId)
			);
			
			if (subjectAttempts.length > 0) {
				const avgScore = Math.round(
					subjectAttempts.reduce((sum, a) => sum + a.score, 0) / subjectAttempts.length
				);
				const passCount = subjectAttempts.filter(a => {
					const exam = subjectExams.find(e => e.id === a.examId);
					const questions = getQuestionsForExam(exam?.id || '');
					return a.score >= Math.ceil((questions.length || 1) / 2);
				}).length;
				
				performance[subject.id] = {
					subjectName: subject.name,
					totalAttempts: subjectAttempts.length,
					avgScore,
					passRate: Math.round((passCount / subjectAttempts.length) * 100),
					examCount: subjectExams.length
				};
			}
		});
		
		return Object.values(performance).sort((a, b) => b.avgScore - a.avgScore);
	}, [subjects, exams, attempts]);

	const subjectRows = subjects.map(s => {
		const qs = listQuestions({ subjectId: s.id });
		const counts = { Easy: qs.filter(q => q.difficulty==='Easy').length, Medium: qs.filter(q => q.difficulty==='Medium').length, Hard: qs.filter(q => q.difficulty==='Hard').length };
		const examCount = exams.filter(e => e.subjectId === s.id).length;
		return { subject: s.name, examCount, ...counts };
	});

	const attemptRows = attempts.slice(-20).map(a => {
		const exam = exams.find(e => e.id === a.examId);
		const user = users.find(u => u.id === a.userId) || { name: 'Unknown' };
		const total = exam?.totalMarks || 0;
		const pass = a.score >= Math.ceil(total / 2);
		return {
			id: a.id,
			student: user.name,
			exam: exam?.title || a.examId,
			subject: subjects.find(s => s.id === exam?.subjectId)?.name || '-',
			score: `${a.score} / ${total}`,
			status: pass ? 'Pass' : 'Fail',
			time: `${Math.round(a.timeTakenSeconds/60)}m`,
			startedAt: new Date(a.startedAt).toLocaleString(),
			submittedAt: new Date(a.submittedAt).toLocaleString(),
		};
	});

	const selectedExamData = selectedExamId === 'all' ? null : examLeaderboards[selectedExamId];

	return (
		<div className="reports-page">
			<div className="hero">
				<div>
					<h2>Analytics & Leaderboards</h2>
					<div className="subtitle">Comprehensive performance insights and rankings</div>
				</div>
			</div>

			{/* Performance Summary */}
			<div className="kpis">
				<div className="kpi">
					<div className="label">Total Students</div>
					<div className="value">{users.filter(u => u.role === 'Student').length}</div>
					<div className="hint">Registered students</div>
				</div>
				<div className="kpi">
					<div className="label">Total Attempts</div>
					<div className="value">{attempts.length}</div>
					<div className="hint">Submitted exams</div>
				</div>
				<div className="kpi">
					<div className="label">Avg Score</div>
					<div className="value">{attempts.length > 0 ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length) : 0}</div>
					<div className="hint">Across all exams</div>
				</div>
				<div className="kpi">
					<div className="label">Pass Rate</div>
					<div className="value">{attempts.length > 0 ? Math.round((attempts.filter(a => {
						const exam = exams.find(e => e.id === a.examId);
						const questions = getQuestionsForExam(exam?.id || '');
						return a.score >= Math.ceil((questions.length || 1) / 2);
					}).length / attempts.length) * 100) : 0}%</div>
					<div className="hint">Overall success rate</div>
				</div>
			</div>

			<div className="grid cols-2">
				{/* Overall Leaderboard */}
				<div className="panel">
					<h3>Overall Student Leaderboard</h3>
					<div className="subtitle" style={{marginBottom: 12}}>Top performers across all exams</div>
					{overallLeaderboard.length === 0 ? (
						<div className="footer-note">No exam attempts yet</div>
					) : (
						<table className="table">
							<thead>
								<tr>
									<th>Rank</th>
									<th>Student</th>
									<th>Avg Score</th>
									<th>Best Score</th>
									<th>Exams</th>
									<th>Avg Time</th>
								</tr>
							</thead>
							<tbody>
								{overallLeaderboard.slice(0, 10).map(student => (
									<tr key={student.userId}>
										<td>
											<span className={`badge ${student.rank <= 3 ? 'success' : ''}`}>
												#{student.rank}
											</span>
										</td>
										<td>{student.userName}</td>
										<td><strong>{student.avgScore}</strong></td>
										<td>{student.bestScore}</td>
										<td>{student.totalExams}</td>
										<td>{student.avgTime}m</td>
									</tr>
								))}
							</tbody>
						</table>
					)}
				</div>

				{/* Subject Performance */}
				<div className="panel">
					<h3>Subject Performance</h3>
					<div className="subtitle" style={{marginBottom: 12}}>Average scores by subject</div>
					{subjectPerformance.length === 0 ? (
						<div className="footer-note">No data available</div>
					) : (
						<table className="table">
							<thead>
								<tr>
									<th>Subject</th>
									<th>Avg Score</th>
									<th>Pass Rate</th>
									<th>Attempts</th>
									<th>Exams</th>
								</tr>
							</thead>
							<tbody>
								{subjectPerformance.map(perf => (
									<tr key={perf.subjectName}>
										<td><strong>{perf.subjectName}</strong></td>
										<td>{perf.avgScore}</td>
										<td>
											<span className={`badge ${perf.passRate >= 70 ? 'success' : perf.passRate >= 50 ? 'warning' : 'danger'}`}>
												{perf.passRate}%
											</span>
										</td>
										<td>{perf.totalAttempts}</td>
										<td>{perf.examCount}</td>
									</tr>
								))}
							</tbody>
						</table>
					)}
				</div>
			</div>

			{/* Exam-wise Leaderboards */}
			<div className="panel">
				<h3>Exam-wise Leaderboards</h3>
				<div className="grid cols-3" style={{marginBottom: 16}}>
					<div className="field">
						<label>Select Exam</label>
						<select value={selectedExamId} onChange={e => setSelectedExamId(e.target.value)}>
							<option value="all">-- Select an exam --</option>
							{exams.map(exam => (
								<option key={exam.id} value={exam.id}>
									{exam.title} ({subjects.find(s => s.id === exam.subjectId)?.name})
								</option>
							))}
						</select>
					</div>
				</div>

				{selectedExamData ? (
					<div>
						<div className="exam-info" style={{marginBottom: 16, padding: 12, background: 'var(--panel-bg)', border: '1px solid var(--border)', borderRadius: 6}}>
							<h4 style={{margin: 0, marginBottom: 4}}>{selectedExamData.examTitle}</h4>
							<div className="footer-note">
								Subject: {selectedExamData.subjectName} | 
								Total Participants: {selectedExamData.attempts.length} | 
								Pass Rate: {selectedExamData.attempts.length > 0 ? 
									Math.round((selectedExamData.attempts.filter(a => a.pass).length / selectedExamData.attempts.length) * 100) : 0}%
							</div>
						</div>

						{selectedExamData.attempts.length === 0 ? (
							<div className="footer-note">No attempts for this exam yet</div>
						) : (
							<table className="table">
								<thead>
									<tr>
										<th>Rank</th>
										<th>Student</th>
										<th>Score</th>
										<th>Percentage</th>
										<th>Time</th>
										<th>Status</th>
										<th>Date</th>
									</tr>
								</thead>
								<tbody>
									{selectedExamData.attempts.map(attempt => (
										<tr key={attempt.id}>
											<td>
												<span className={`badge ${attempt.rank <= 3 ? 'success' : ''}`}>
													#{attempt.rank}
												</span>
											</td>
											<td>{attempt.userName}</td>
											<td><strong>{attempt.score}</strong></td>
											<td>{attempt.percentage}%</td>
											<td>{attempt.timeMinutes}m</td>
											<td>
												{attempt.pass ? 
													<span className="badge success">Pass</span> : 
													<span className="badge danger">Fail</span>
												}
											</td>
											<td>{new Date(attempt.submittedAt).toLocaleDateString()}</td>
										</tr>
									))}
								</tbody>
							</table>
						)}
					</div>
				) : (
					<div className="footer-note">Select an exam to view its leaderboard</div>
				)}
			</div>

			{/* Repository Overview */}
			<div className="grid cols-2">
				<div className="panel">
					<h3>Repository Overview</h3>
					<table className="table">
						<thead><tr><th>Subject</th><th>Exams</th><th>Easy</th><th>Medium</th><th>Hard</th></tr></thead>
						<tbody>
							{subjectRows.map(r => (
								<tr key={r.subject}>
									<td>{r.subject}</td><td>{r.examCount}</td><td>{r.Easy}</td><td>{r.Medium}</td><td>{r.Hard}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>

				{/* Recent Exam Attempts */}
				<div className="panel">
					<h3>Recent Exam Attempts</h3>
					<div className="subtitle" style={{marginBottom: 12}}>Last 20 submissions</div>
					{attemptRows.length === 0 ? (
						<div className="footer-note">No attempts yet</div>
					) : (
						<table className="table compact">
							<thead><tr><th>Student</th><th>Exam</th><th>Score</th><th>Status</th><th>Time</th></tr></thead>
							<tbody>
								{attemptRows.reverse().map(r => (
									<tr key={r.id}>
										<td>{r.student}</td>
										<td>{r.exam}</td>
										<td>{r.score}</td>
										<td>{r.status === 'Pass' ? <span className="badge success">Pass</span> : <span className="badge danger">Fail</span>}</td>
										<td>{r.time}</td>
									</tr>
								))}
							</tbody>
						</table>
					)}
				</div>
			</div>
		</div>
	);
} 