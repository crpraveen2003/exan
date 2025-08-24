import { load, save } from './storage.js';

const USERS_KEY = 'users';
const SESSION_KEY = 'session';

const defaultUsers = [
	{ id: 'u-admin', name: 'Admin', email: 'harshan@gmail.com', password: 'harshan123', role: 'Admin', isActive: true },
];

function ensureSeed() {
	const users = load(USERS_KEY, null);
	if (!users) {
		save(USERS_KEY, defaultUsers);
	}
}

export function getUsers() { ensureSeed(); return load(USERS_KEY, []); }
export function setUsers(users) { save(USERS_KEY, users); }

export function getCurrentUser() { return load(SESSION_KEY, null); }
export function setCurrentUser(user) { save(SESSION_KEY, user); }
export function logout() { save(SESSION_KEY, null); }

export function login(email, password) {
	ensureSeed();
	const users = getUsers();
	const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password && u.isActive !== false);
	if (!user) throw new Error('Invalid credentials or inactive user');
	setCurrentUser({ id: user.id, name: user.name, email: user.email, role: user.role });
	return getCurrentUser();
}

export function registerStudent({ name, email, password }) {
	ensureSeed();
	const users = getUsers();
	if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) throw new Error('Email already exists');
	const id = `u-${crypto.randomUUID()}`;
	const student = { id, name, email, password, role: 'Student', isActive: true };
	users.push(student);
	setUsers(users);
	return student;
}

export function adminCreateUser({ name, email, password, role }) {
	ensureSeed();
	const users = getUsers();
	if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) throw new Error('Email already exists');
	const id = `u-${crypto.randomUUID()}`;
	const user = { id, name, email, password, role, isActive: true };
	users.push(user);
	setUsers(users);
	return user;
}

export function setUserActive(userId, isActive) {
	const users = getUsers().map(u => u.id === userId ? { ...u, isActive } : u);
	setUsers(users);
}

export function deleteUser(userId) {
	const session = getCurrentUser();
	if (session && session.id === userId) throw new Error('You cannot delete your own account');
	const users = getUsers();
	const target = users.find(u => u.id === userId);
	if (target?.email === 'harshan@gmail.com') throw new Error('Default admin cannot be deleted');
	const updated = users.filter(u => u.id !== userId);
	setUsers(updated);
	return true;
} 