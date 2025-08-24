import { Navigate } from 'react-router-dom';
import { getCurrentUser } from '../services/auth.js';

export default function ProtectedRoute({ roles, children }) {
	const user = getCurrentUser();
	if (!user) return <Navigate to="/" replace />;
	if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
	return children;
} 