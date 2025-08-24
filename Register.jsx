import { useEffect, useState } from 'react';
import { registerStudent } from '../services/auth.js';
import { useNavigate, Link } from 'react-router-dom';
//import { EyeIcon, EyeOffIcon } from '../components/Icons.jsx';
import './Register.css';

function validateEmailGmail(email) {
	return /@gmail\.com$/i.test(email);
}
function validatePasswordComplex(pw) {
	return /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{9,}$/.test(pw);
}

export default function Register({ isModal = false, onClose, onSwitchToLogin }) {
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [confirm, setConfirm] = useState('');
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);
	const [error, setError] = useState('');
	const [ok, setOk] = useState('');
	const [emailError, setEmailError] = useState('');
	const [passwordError, setPasswordError] = useState('');
	const [confirmError, setConfirmError] = useState('');
	const navigate = useNavigate();

	useEffect(() => { setName(''); setEmail(''); setPassword(''); setConfirm(''); }, []);

	function onSubmit(e) {
		e.preventDefault();
		setError(''); setOk('');
		const isEmailOk = validateEmailGmail(email);
		const isPwOk = validatePasswordComplex(password);
		const isMatch = password === confirm;
		setEmailError(isEmailOk ? '' : 'Email must be a valid @gmail.com address');
		setPasswordError(isPwOk ? '' : 'Password must be >8 chars, include 1 uppercase, 1 number, 1 special');
		setConfirmError(isMatch ? '' : 'Passwords do not match');
		if (!isEmailOk || !isPwOk || !isMatch) return;
		try {
			registerStudent({ name, email, password });
			setOk('Registered! You can login now.');
			if (isModal) {
				setTimeout(() => {
					if (onSwitchToLogin) onSwitchToLogin();
					setOk('');
				}, 1500);
			} else {
				setTimeout(() => navigate('/'), 800);
			}
		} catch (err) { setError(err.message || 'Failed to register'); }
	}

	function onEmailChange(v) {
		setEmail(v);
		setEmailError(v ? (validateEmailGmail(v) ? '' : 'Use an @gmail.com address') : '');
	}
	function onPasswordChange(v) {
		setPassword(v);
		setPasswordError(v ? (validatePasswordComplex(v) ? '' : 'Password must be strong') : '');
		setConfirmError(confirm && v !== confirm ? 'Passwords do not match' : '');
	}
	function onConfirmChange(v) {
		setConfirm(v);
		setConfirmError(v ? (v === password ? '' : 'Passwords do not match') : '');
	}

	return (
		<>
		<div className="register-page">
			<div className="page-brand">
				<h1 className="brand-heading">Ace-X</h1>
				<div className="brand-subtitle">An Online Exam Portal</div>
			</div>
			<div className="panel register-card">
				<h2>Student Registration</h2>
				<form className="form" onSubmit={onSubmit} autoComplete="off">
					<div className="grid cols-2">
						<div className="field">
							<label>Name</label>
							<input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
						</div>
						<div className="field">
							<label>Email</label>
							<input value={email} onChange={e => onEmailChange(e.target.value)} placeholder="you@gmail.com" type="email" name="email" autoComplete="off" />
							{emailError && <div className="footer-note">{emailError}</div>}
						</div>
					</div>
					<div className="field">
						<label>Password</label>
						<div className="input-wrap">
							<input type={showPassword ? 'text' : 'password'} value={password} onChange={e => onPasswordChange(e.target.value)} placeholder="••••••••" name="new-password" autoComplete="new-password" />
							{/* <button type="button" className="eye-btn" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOffIcon /> : <EyeIcon />}</button> */}
						</div>
						{passwordError && <div className="footer-note">{passwordError}</div>}
					</div>
					<div className="field">
						<label>Confirm Password</label>
						<div className="input-wrap">
							<input type={showConfirm ? 'text' : 'password'} value={confirm} onChange={e => onConfirmChange(e.target.value)} placeholder="••••••••" name="confirm-password" autoComplete="new-password" />
							{/* <button type="button" className="eye-btn" onClick={() => setShowConfirm(v => !v)} aria-label={showConfirm ? 'Hide password' : 'Show password'}>{showConfirm ? <EyeOffIcon /> : <EyeIcon />}</button> */}
						</div>
						{confirmError && <div className="footer-note">{confirmError}</div>}
					</div>
					{error && <div className="badge warn">{error}</div>}
					{ok && <div className="badge success">{ok}</div>}
					<div className="row gap-8">
						<button className="btn primary" type="submit">Register</button>
						{isModal ? (
							<button type="button" className="btn" onClick={onSwitchToLogin}>Back to Login</button>
						) : (
							<Link to="/" className="btn">Back to Login</Link>
						)}
					</div>
				</form>
			</div>
		</div>
		</>
	);
} 