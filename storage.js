const PREFIX = 'xam-portal';

function key(name) { return `${PREFIX}:${name}`; }

export function load(name, fallback) {
	try {
		const stored = localStorage.getItem(key(name));
		return stored ? JSON.parse(stored) : fallback;
	} catch {
		return fallback;
	}
}

export function save(name, data) {
	try {
		localStorage.setItem(key(name), JSON.stringify(data));
	} catch (error) {
		console.error('Error saving to localStorage:', error);
	}
} 