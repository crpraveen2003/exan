import { useEffect, useState } from 'react';

const THEME_KEY = 'xam_theme';

export default function ThemeToggle() {
	const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light');

	useEffect(() => {
		const root = document.documentElement;
		root.setAttribute('data-theme', theme);
		localStorage.setItem(THEME_KEY, theme);
	}, [theme]);

	return (
		<button className="btn" onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')} aria-label="Toggle dark mode">
			{theme === 'light' ? '🌙 Dark' : '☀️ Light'}
		</button>
	);
} 