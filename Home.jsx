import { useState } from 'react';
import Login from './Login.jsx';
import Register from './Register.jsx';
import './Home.css';

export default function Home() {
	const [showModal, setShowModal] = useState(false);
	const [modalType, setModalType] = useState('login'); // 'login' or 'register'

	const openModal = (type) => {
		setModalType(type);
		setShowModal(true);
	};

	const closeModal = () => {
		setShowModal(false);
	};

	return (
		<>
			<div className={`home-page ${showModal ? 'blur' : ''}`}>
				<div className="home-content">
					<div className="hero-section">
						<h1 className="hero-title">Welcome to Ace-X</h1>
						<p className="hero-subtitle">An Online Exam Portal</p>
						<p className="hero-description">
							Login to unlock your skills and take your knowledge to the next level.
							Join thousands of students who are already mastering their subjects with Ace-X.
						</p>
						<div className="hero-buttons">
							<button 
								className="btn primary large" 
								onClick={() => openModal('login')}
							>
								Login
							</button>
							<button 
								className="btn secondary large" 
								onClick={() => openModal('register')}
							>
								Sign Up
							</button>
						</div>
					</div>

					<div className="features-section">
						<div className="features-grid">
							<div className="feature-card">
								<h3>Smart Assessments</h3>
								<p>Take adaptive exams that adjust to your skill level</p>
							</div>
							<div className="feature-card">
								<h3>Instant Results</h3>
								<p>Get immediate feedback and detailed performance analytics</p>
							</div>
							<div className="feature-card">
								<h3>Progress Tracking</h3>
								<p>Monitor your learning journey with comprehensive reports</p>
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* Modal Overlay */}
			{showModal && (
				<div className="modal-overlay" onClick={closeModal}>
					<div className="modal-content-wrapper" onClick={(e) => e.stopPropagation()}>
						<button className="modal-close" onClick={closeModal}>×</button>
						{modalType === 'login' ? 
							<Login isModal={true} onClose={closeModal} onSwitchToRegister={() => setModalType('register')} /> : 
							<Register isModal={true} onClose={closeModal} onSwitchToLogin={() => setModalType('login')} />
						}
					</div>
				</div>
			)}
		</>
	);
} 