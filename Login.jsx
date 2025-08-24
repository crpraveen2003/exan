import { useEffect, useState } from 'react';
import { login } from '../services/auth.js';
import { useNavigate, Link } from 'react-router-dom';
//import { EyeIcon, EyeOffIcon } from '../components/Icons.jsx';
import './Login.css';

function validateEmailGmail(email) {
	return /@gmail\.com$/i.test(email);
}
function validatePasswordComplex(pw) {
	// > 8 chars (min 9), at least one uppercase, one digit, one special
	return /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{9,}$/.test(pw);
}

export default function Login() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [showPassword, setShowPassword] = useState(false);
	const [error, setError] = useState('');
	const [emailError, setEmailError] = useState('');
	const [passwordError, setPasswordError] = useState('');
	const navigate = useNavigate();

	useEffect(() => { setEmail(''); setPassword(''); }, []);

	function onSubmit(e) {
		e.preventDefault();
		setError('');
		// Try login; if fails, show validations
		try {
			const user = login(email, password);
			navigate(`/${user.role.toLowerCase()}`);
			return;
		} catch (err) {
			setError(err.message || 'Login failed');
		}
		setEmailError(validateEmailGmail(email) ? '' : 'Email must be a valid @gmail.com address');
		setPasswordError(validatePasswordComplex(password) ? '' : 'Password must be >8 chars, include 1 uppercase, 1 number, 1 special');
	}

	function onEmailChange(v) {
		setEmail(v);
		setEmailError(v ? (validateEmailGmail(v) ? '' : 'Use an @gmail.com address') : '');
	}
	function onPasswordChange(v) {
		setPassword(v);
		setPasswordError(v ? (validatePasswordComplex(v) ? '' : 'Password must be strong') : '');
	}

	return (
		<>
		<div className="login-page"> 
			<div className="page-brand">
				<h1 className="brand-heading">Ace-X</h1>
				<div className="brand-subtitle">An Online Exam Portal</div>
			</div>
			<div className="panel login-card">
				<h2>Login</h2>
				<form className="form" onSubmit={onSubmit} autoComplete="off">
					<div className="field">
						<label>Email</label>
						<input value={email} onChange={e => onEmailChange(e.target.value)} placeholder="Example: you@gmail.com" type="email" name="email" autoComplete="off" />
						{emailError && <div className="footer-note">{emailError}</div>}
					</div>
					<div className="field">
						<label>Password</label>
						<div className="input-wrap">
							<input type={showPassword ? 'text' : 'password'} value={password} onChange={e => onPasswordChange(e.target.value)} placeholder="Example: Acex123*" name="password" autoComplete="new-password" />
							{/* <button type="button" className="eye-btn" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOffIcon /> : <EyeIcon />}</button> */}
						</div>
						{passwordError && <div className="footer-note">{passwordError}</div>}
					</div>
					{error && <div className="badge warn">{error}</div>}
					<div className="row gap-8">
						<button className="btn primary" type="submit">Login</button>
						<Link to="/register" className="btn">Register</Link>
					</div>
				</form>
			</div>
			</div>
		</>
	);
}
