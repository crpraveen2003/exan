import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle.jsx';
import { getCurrentUser, logout } from '../services/auth.js';
import { useEffect, useState } from 'react';
import './Layout.css';

export default function Layout() {
	const [open, setOpen] = useState(false);
	const user = getCurrentUser();
	const navigate = useNavigate();
	const { pathname } = useLocation();

	useEffect(() => { setOpen(false); }, [pathname]);

	useEffect(() => {
		function onOpenSidebar() { setOpen(true); }
		window.addEventListener('xam:openSidebar', onOpenSidebar);
		return () => window.removeEventListener('xam:openSidebar', onOpenSidebar);
	}, []);

	const navItems = user ? (
		user.role === 'Admin' ? [
			{ to: '/admin', label: 'Dashboard' },
			{ to: '/admin/subjects', label: 'Subjects' },
			{ to: '/admin/users', label: 'Users' },
			{ to: '/admin/questions', label: 'Questions' },
			{ to: '/admin/exams', label: 'Exams' },
			{ to: '/admin/reports', label: 'Reports' },
		] : user.role === 'Examiner' ? [
			{ to: '/examiner', label: 'Dashboard' },
			{ to: '/examiner/subjects', label: 'Subjects' },
			{ to: '/examiner/questions', label: 'Questions' },
			{ to: '/examiner/exams', label: 'Exams' },
			{ to: '/examiner/reports', label: 'Reports' },
		] : [
			{ to: '/student/exams', label: 'My Exams' },
			{ to: '/student/qb', label: 'Question Bank' },
			{ to: '/student/results', label: 'Results' },
		]
	) : [];

	return (
		<div className={`app-shell ${open ? '' : 'sidebar-closed'}`}>
			<aside className={`sidebar ${open ? 'open' : ''}`}>
				<div className="brand">
					<img src="/assets/AX.jpg" alt="Logo" className="brand-logo" />
					Ace-X
				</div>
				<nav className="nav">
					{navItems.map((n) => (
						<NavLink key={n.to} to={n.to} className={({ isActive }) => isActive ? 'active' : undefined}>
							{n.label}
						</NavLink>
					))}
				</nav>
			</aside>
			<main className="content">
				<div className="header">
					<button className="btn hamburger" onClick={() => setOpen(v => !v)}>☰</button>
					<div className="header-actions">
						<ThemeToggle />
						{user ? (
							<>
								<span className="badge">{user.role}</span>
								<button className="btn" onClick={() => { logout(); navigate('/'); }}>Logout</button>
							</>
						) : (
							<button className="btn primary" onClick={() => navigate('/')}>Login</button>
						)}
					</div>
				</div>
				<Outlet />
			</main>
		</div>
	);
} 