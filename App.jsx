import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import Users from './pages/admin/Users.jsx';
import Subjects from './pages/admin/Subjects.jsx';

import Questions from './pages/shared/Questions.jsx';
import Exams from './pages/shared/Exams.jsx';
import Reports from './pages/shared/Reports.jsx';

import StudentExams from './pages/student/StudentExams.jsx';
import StudentResults from './pages/student/StudentResults.jsx';
import ExamAttempt from './pages/student/ExamAttempt.jsx';
import ExamResult from './pages/student/ExamResult.jsx';

export default function App() {
	return (
		<Routes>
			<Route path="/" element={<Home />} />
			<Route element={<Layout />}>

				<Route path="admin" element={<ProtectedRoute roles={['Admin']}><AdminDashboard /></ProtectedRoute>} />
				<Route path="admin/users" element={<ProtectedRoute roles={['Admin']}><Users /></ProtectedRoute>} />
				<Route path="admin/subjects" element={<ProtectedRoute roles={['Admin']}><Subjects /></ProtectedRoute>} />
				<Route path="admin/questions" element={<ProtectedRoute roles={['Admin']}><Questions /></ProtectedRoute>} />
				<Route path="admin/exams" element={<ProtectedRoute roles={['Admin']}><Exams /></ProtectedRoute>} />
				<Route path="admin/reports" element={<ProtectedRoute roles={['Admin']}><Reports /></ProtectedRoute>} />

				<Route path="examiner" element={<ProtectedRoute roles={['Examiner']}><AdminDashboard /></ProtectedRoute>} />
				<Route path="examiner/subjects" element={<ProtectedRoute roles={['Examiner']}><Subjects /></ProtectedRoute>} />
				<Route path="examiner/questions" element={<ProtectedRoute roles={['Examiner']}><Questions /></ProtectedRoute>} />
				<Route path="examiner/exams" element={<ProtectedRoute roles={['Examiner']}><Exams /></ProtectedRoute>} />
				<Route path="examiner/reports" element={<ProtectedRoute roles={['Examiner']}><Reports /></ProtectedRoute>} />

				<Route path="student" element={<ProtectedRoute roles={['Student']}><StudentExams /></ProtectedRoute>} />
				<Route path="student/exams" element={<ProtectedRoute roles={['Student']}><StudentExams /></ProtectedRoute>} />
				<Route path="student/qb" element={<ProtectedRoute roles={['Student']}><StudentExams /></ProtectedRoute>} />
				<Route path="student/results" element={<ProtectedRoute roles={['Student']}><StudentResults /></ProtectedRoute>} />
				<Route path="student/attempt/:id" element={<ProtectedRoute roles={['Student']}><ExamAttempt /></ProtectedRoute>} />
				<Route path="student/result/:id" element={<ProtectedRoute roles={['Student']}><ExamResult /></ProtectedRoute>} />
			</Route>
		</Routes>
	);
} 