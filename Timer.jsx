import { useEffect, useMemo, useRef, useState } from 'react';

export default function Timer({ minutes, startedAt, onExpire }) {
	const startMs = useMemo(() => startedAt ? new Date(startedAt).getTime() : Date.now(), [startedAt]);
	const endMs = startMs + minutes * 60 * 1000;
	const [now, setNow] = useState(Date.now());
	const tickRef = useRef(null);

	useEffect(() => {
		tickRef.current = setInterval(() => setNow(Date.now()), 250);
		return () => clearInterval(tickRef.current);
	}, []);

	const remaining = Math.max(0, endMs - now);
	const mm = String(Math.floor(remaining / 60000)).padStart(2, '0');
	const ss = String(Math.floor((remaining % 60000) / 1000)).padStart(2, '0');

	useEffect(() => { if (remaining === 0 && onExpire) onExpire(); }, [remaining, onExpire]);

	return <span className="badge warn">⏳ {mm}:{ss}</span>;
} 