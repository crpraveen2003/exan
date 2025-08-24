import { useMemo } from 'react';
import { listExams, listAttempts, getQuestionsForExam } from '../../services/data.js';
import { getCurrentUser, getUsers } from '../../services/auth.js';
import { useNavigate } from 'react-router-dom';
import './StudentResults.css';

export default function StudentResults() {
	const user = getCurrentUser();
	const navigate = useNavigate();
	const allUsers = getUsers();
	const allAttempts = listAttempts();
	const allExams = listExams();

	// Get current user's attempts
	const myAttempts = useMemo(() => 
		allAttempts
			.filter(a => a.userId === user.id && a.status === 'Submitted')
			.sort((a, b) => b.submittedAt - a.submittedAt),
		[allAttempts, user.id]
	);

	// Calculate performance metrics
	const myStats = useMemo(() => {
		if (myAttempts.length === 0) return { totalExams: 0, avgScore: 0, bestScore: 0, totalTime: 0 };
		
		const totalScore = myAttempts.reduce((sum, a) => sum + a.score, 0);
		const totalTime = myAttempts.reduce((sum, a) => sum + a.timeTakenSeconds, 0);
		const bestScore = Math.max(...myAttempts.map(a => a.score));
		
		return {
			totalExams: myAttempts.length,
			avgScore: Math.round(totalScore / myAttempts.length),
			bestScore,
			totalTime: Math.round(totalTime / 60) // Convert to minutes
		};
	}, [myAttempts]);

	// Calculate rankings for each exam
	const examRankings = useMemo(() => {
		const rankings = {};
		
		allExams.forEach(exam => {
			const examAttempts = allAttempts
				.filter(a => a.examId === exam.id && a.status === 'Submitted')
				.sort((a, b) => b.score - a.score);
			
			rankings[exam.id] = {
				examTitle: exam.title,
				attempts: examAttempts.map((attempt, index) => {
					const user = allUsers.find(u => u.id === attempt.userId);
					return {
						...attempt,
						userName: user?.name || 'Unknown',
						rank: index + 1
					};
				})
			};
		});
		
		return rankings;
	}, [allExams, allAttempts, allUsers]);

	// Get my results with rankings
	const myResultsWithRank = useMemo(() => {
		return myAttempts.map(attempt => {
			const exam = allExams.find(e => e.id === attempt.examId);
			const ranking = examRankings[attempt.examId];
			const myRank = ranking?.attempts.find(a => a.id === attempt.id)?.rank || 'N/A';
			const totalParticipants = ranking?.attempts.length || 0;
			const questions = getQuestionsForExam(attempt.examId);
			const maxScore = questions.length;
			const percentage = maxScore > 0 ? Math.round((attempt.score / maxScore) * 100) : 0;
			
			return {
				...attempt,
				examTitle: exam?.title || 'Unknown Exam',
				rank: myRank,
				totalParticipants,
				percentage,
				maxScore
			};
		});
	}, [myAttempts, allExams, examRankings]);

	// Overall leaderboard across all exams
	const overallLeaderboard = useMemo(() => {
		const userScores = {};
		
		allAttempts
			.filter(a => a.status === 'Submitted')
			.forEach(attempt => {
				if (!userScores[attempt.userId]) {
					const user = allUsers.find(u => u.id === attempt.userId);
					userScores[attempt.userId] = {
						userId: attempt.userId,
						userName: user?.name || 'Unknown',
						totalScore: 0,
						totalExams: 0,
						avgScore: 0
					};
				}
				
				userScores[attempt.userId].totalScore += attempt.score;
				userScores[attempt.userId].totalExams += 1;
			});
		
		// Calculate average scores and sort
		return Object.values(userScores)
			.map(user => ({
				...user,
				avgScore: user.totalExams > 0 ? Math.round(user.totalScore / user.totalExams) : 0
			}))
			.sort((a, b) => b.avgScore - a.avgScore)
			.map((user, index) => ({ ...user, rank: index + 1 }))
			.slice(0, 10); // Top 10
	}, [allAttempts, allUsers]);

	const myOverallRank = overallLeaderboard.find(u => u.userId === user.id)?.rank || 'N/A';

	return (
		<div className="student-results-page">
			<div className="hero">
				<div>
					<h2>My Results & Scoreboard</h2>
					<div className="subtitle">Track your performance and see how you rank against others</div>
				</div>
			</div>

			{/* Performance Summary */}
			<div className="kpis">
				<div className="kpi">
					<div className="label">Exams Completed</div>
					<div className="value">{myStats.totalExams}</div>
					<div className="hint">Total attempts</div>
				</div>
				<div className="kpi">
					<div className="label">Average Score</div>
					<div className="value">{myStats.avgScore}</div>
					<div className="hint">Points per exam</div>
				</div>
				<div className="kpi">
					<div className="label">Best Score</div>
					<div className="value">{myStats.bestScore}</div>
					<div className="hint">Highest achieved</div>
				</div>
				<div className="kpi">
					<div className="label">Overall Rank</div>
					<div className="value">{myOverallRank}</div>
					<div className="hint">Among all students</div>
				</div>
			</div>

			<div className="grid cols-2">
				{/* My Exam Results */}
				<div className="panel">
					<h3>My Exam Results</h3>
					{myResultsWithRank.length === 0 ? (
						<div className="footer-note">No completed exams yet. <button className="btn primary" onClick={() => navigate('/student/exams')}>Take an Exam</button></div>
					) : (
						<table className="table">
							<thead>
								<tr>
									<th>Exam</th>
									<th>Score</th>
									<th>%</th>
									<th>Rank</th>
									<th>Date</th>
									<th>Action</th>
								</tr>
							</thead>
							<tbody>
								{myResultsWithRank.map(result => (
									<tr key={result.id}>
										<td>{result.examTitle}</td>
										<td>
											<span className="badge success">{result.score}/{result.maxScore}</span>
										</td>
										<td>{result.percentage}%</td>
										<td>
											<span className="badge">{result.rank}/{result.totalParticipants}</span>
										</td>
										<td>{new Date(result.submittedAt).toLocaleDateString()}</td>
										<td>
											<button 
												className="btn" 
												onClick={() => navigate(`/student/result/${result.id}`)}
											>
												View
											</button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					)}
				</div>

				{/* Overall Leaderboard */}
				<div className="panel">
					<h3>Overall Leaderboard</h3>
					<div className="subtitle" style={{marginBottom: 12}}>Top performers across all exams</div>
					<table className="table">
						<thead>
							<tr>
								<th>Rank</th>
								<th>Student</th>
								<th>Avg Score</th>
								<th>Exams</th>
							</tr>
						</thead>
						<tbody>
							{overallLeaderboard.map(student => (
								<tr key={student.userId} className={student.userId === user.id ? 'highlight-row' : ''}>
									<td>
										<span className={`badge ${student.rank <= 3 ? 'success' : ''}`}>
											#{student.rank}
										</span>
									</td>
									<td>
										{student.userName}
										{student.userId === user.id && <span className="badge primary" style={{marginLeft: 8}}>You</span>}
									</td>
									<td>{student.avgScore}</td>
									<td>{student.totalExams}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>

			{/* Individual Exam Leaderboards */}
			{Object.keys(examRankings).length > 0 && (
				<div className="panel">
					<h3>Exam-wise Leaderboards</h3>
					<div className="exam-leaderboards">
						{Object.entries(examRankings).map(([examId, ranking]) => {
							const myAttemptInExam = ranking.attempts.find(a => a.userId === user.id);
							if (ranking.attempts.length === 0) return null;
							
							return (
								<div key={examId} className="exam-leaderboard">
									<h4>{ranking.examTitle}</h4>
									<table className="table compact">
										<thead>
											<tr>
												<th>Rank</th>
												<th>Student</th>
												<th>Score</th>
												<th>Time</th>
											</tr>
										</thead>
										<tbody>
											{ranking.attempts.slice(0, 5).map(attempt => (
												<tr key={attempt.id} className={attempt.userId === user.id ? 'highlight-row' : ''}>
													<td>
														<span className={`badge ${attempt.rank <= 3 ? 'success' : ''}`}>
															#{attempt.rank}
														</span>
													</td>
													<td>
														{attempt.userName}
														{attempt.userId === user.id && <span className="badge primary" style={{marginLeft: 8}}>You</span>}
													</td>
													<td>{attempt.score}</td>
													<td>{Math.round(attempt.timeTakenSeconds / 60)}m</td>
												</tr>
											))}
										</tbody>
									</table>
									{ranking.attempts.length > 5 && (
										<div className="footer-note">Showing top 5 of {ranking.attempts.length} participants</div>
									)}
								</div>
							);
						})}
					</div>
				</div>
			)}
		</div>
	);
} 