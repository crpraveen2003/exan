import { listSubjects, listExams } from '../../services/data.js';
import { getCurrentUser, getUsers } from '../../services/auth.js';
import './AdminDashboard.css';

export default function AdminDashboard() {
	const me = getCurrentUser();
	const subjects = listSubjects();
	const exams = listExams();
	const users = getUsers();
	const published = exams.filter(e => e.isPublished).length;
	const isAdmin = me?.role === 'Admin';
	const basePath = isAdmin ? '/admin' : '/examiner';
	return (
		<div className="admin-page">
			<div className="hero">
				<div>
					<h2>Welcome {isAdmin ? 'Admin' : me?.name}</h2>
					<div className="subtitle">Manage subjects, exams, questions, and users. Keep your institute’s assessments organized and on time.</div>
				</div>
				<div className="row gap-8">
					<a className="btn primary" href={`${basePath}/exams`}>Create Exam</a>
					<a className="btn" href={`${basePath}/questions`}>Add Questions</a>
				</div>
			</div>
			<div className="kpis">
				<div className="kpi"><div className="label">Subjects</div><div className="value">{subjects.length}</div><div className="hint">Total subjects</div></div>
				<div className="kpi"><div className="label">Exams</div><div className="value">{exams.length}</div><div className="hint">Configured</div></div>
				<div className="kpi"><div className="label">Published</div><div className="value">{published}</div><div className="hint">Available to students</div></div>
				{isAdmin && (
					<div className="kpi"><div className="label">Users</div><div className="value">{users.length}</div><div className="hint">Admin/Examiner/Student</div></div>
				)}
			</div>
			<div className="grid cols-2">
				<div className="panel">
					<h3>Quick Tips</h3>
					<ul className="quick-tips">
						<li>Use Users to create examiner accounts and import students.</li>
						<li>Keep at least 20 questions per difficulty per subject.</li>
						<li>Preview exams before publishing to students.</li>
					</ul>
				</div>
				<div className="panel">
					<h3>Recent Activity</h3>
					<div className="footer-note">You can enhance this with timestamps per action; currently showing seeded data.</div>
				</div>
			</div>
		</div>
	);
} 