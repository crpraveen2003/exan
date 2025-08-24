import { load, save } from './storage.js';

const SUBJECTS = 'subjects';
const QUESTIONS = 'questions';
const EXAMS = 'exams';
const ATTEMPTS = 'attempts';
const RESPONSES = 'responses';
const SEED_VERSION_KEY = 'seedVersion';
const SEED_VERSION = '7'; // Bumped to reseed with hardcoded questions

function id(prefix) { return `${prefix}-${crypto.randomUUID()}`; }

// Sample questions for seeding
const sampleQuestions = {
	'Java': [
		{
			text: "What is the JVM?",
			answer: "The Java Virtual Machine executes Java bytecode",
			options: ["The Java Virtual Machine", "The Just-in-time Manager", "The Java Vendor Manager", "The Joint Virtual Module"],
			correctIndex: 0,
			difficulty: "Easy"
		},
		{
			text: "Difference between JDK, JRE, and JVM?",
			answer: "JDK is the developer kit, JRE is the runtime, JVM is the engine",
			options: ["JDK=runtime, JRE=dev kit, JVM=compiler", "JDK=dev kit, JRE=runtime, JVM=engine", "JDK=engine, JRE=runtime, JVM=dev kit", "All three are the same"],
			correctIndex: 1,
			difficulty: "Medium"
		},
		{
			text: "What is inheritance in Java?",
			answer: "A mechanism where a class acquires properties of another class",
			options: ["Class acquires properties from another class", "Class creates new properties", "Class deletes properties", "Class hides properties"],
			correctIndex: 0,
			difficulty: "Easy"
		},
		{
			text: "What are Java generics?",
			answer: "Type parameters that enable compile-time type safety",
			options: ["Type parameters for compile-time type safety", "Runtime type checking mechanism", "Dynamic typing system", "Memory allocation strategy"],
			correctIndex: 0,
			difficulty: "Hard"
		},
		{
			text: "Explain method overloading vs overriding",
			answer: "Overloading: same name different parameters. Overriding: subclass changes parent method behavior",
			options: ["Overloading is runtime, overriding is compile-time", "Overloading is compile-time, overriding is runtime", "Both are compile-time", "Both are runtime"],
			correctIndex: 1,
			difficulty: "Medium"
		}
	],
	'JavaScript': [
		{
			text: "var vs let vs const?",
			answer: "var is function-scoped; let/const are block-scoped; const prevents reassignment",
			options: ["var and let are block-scoped", "let/const are block-scoped; var is function-scoped", "const allows reassignment", "None"],
			correctIndex: 1,
			difficulty: "Easy"
		},
		{
			text: "What is a closure?",
			answer: "A function that captures variables from its lexical scope",
			options: ["Function capturing variables from lexical scope", "Function without parameters", "Global function", "Function returning undefined"],
			correctIndex: 0,
			difficulty: "Medium"
		},
		{
			text: "== vs ===?",
			answer: "== performs type coercion; === is strict equality",
			options: ["== type coercion, === strict equality", "Both perform type coercion", "=== performs type coercion", "Both are exactly the same"],
			correctIndex: 0,
			difficulty: "Easy"
		},
		{
			text: "What is the event loop?",
			answer: "Single-threaded loop that processes call stack and task queues",
			options: ["Single-threaded loop processing call stack and queues", "Multi-threaded execution model", "Database connection pool", "File system monitoring"],
			correctIndex: 0,
			difficulty: "Hard"
		},
		{
			text: "What is async/await?",
			answer: "Syntactic sugar over promises for sequential async code",
			options: ["Syntactic sugar over promises for sequential async code", "Replacement for all functions", "Synchronous execution model", "Only for error handling"],
			correctIndex: 0,
			difficulty: "Medium"
		}
	],
	'Python': [
		{
			text: "What are Python's core data types?",
			answer: "Numbers, strings, lists, tuples, sets, dicts",
			options: ["Numbers, strings, bytes, lists, tuples, sets, dicts", "Only numbers and strings", "Only lists and dictionaries", "Only custom classes"],
			correctIndex: 0,
			difficulty: "Easy"
		},
		{
			text: "List vs tuple?",
			answer: "Lists are mutable; tuples are immutable",
			options: ["Lists mutable, tuples immutable", "Both are mutable", "Both are immutable", "Tuples are mutable"],
			correctIndex: 0,
			difficulty: "Easy"
		},
		{
			text: "What is the GIL?",
			answer: "Global Interpreter Lock allows only one thread to execute Python bytecode at a time",
			options: ["Global Interpreter Lock limiting one thread execution", "Graphics Interface Library", "General Input Language", "Global Import Lock"],
			correctIndex: 0,
			difficulty: "Hard"
		},
		{
			text: "What is a decorator?",
			answer: "A callable that takes a function and returns a new function with augmented behavior",
			options: ["Callable augmenting function behavior", "Function that deletes other functions", "Class inheritance mechanism", "Variable assignment method"],
			correctIndex: 0,
			difficulty: "Medium"
		},
		{
			text: "What are f-strings?",
			answer: "Formatted string literals prefixed with f, using {expr}",
			options: ["Formatted string literals with f prefix and {expr}", "Function strings", "File strings", "Fixed strings"],
			correctIndex: 0,
			difficulty: "Medium"
		}
	]
};

function ensureSeed() {
	if (!load(SUBJECTS, null)) {
		const subjects = [
			{ id: id('s'), name: 'Java', description: 'Java programming' },
			{ id: id('s'), name: 'JavaScript', description: 'JavaScript programming' },
			{ id: id('s'), name: 'Python', description: 'Python programming' },
		];
		save(SUBJECTS, subjects);
	}
	const currentVersion = load(SEED_VERSION_KEY, null);
	const existingQs = load(QUESTIONS, null);
	if (!existingQs || currentVersion !== SEED_VERSION) {
		const subjects = load(SUBJECTS, []);
		const bySubject = Object.fromEntries(subjects.map(s => [s.name, s.id]));
		const qs = [];
		for (const subjectName of Object.keys(sampleQuestions)) {
			const subjectId = bySubject[subjectName];
			if (!subjectId) continue;
			const arr = sampleQuestions[subjectName];
			for (let i = 0; i < arr.length; i++) {
				const q = arr[i];
				const qid = id('q');
				qs.push({
					id: qid,
					subjectId,
					text: q.text,
					category: 'MCQ',
					difficulty: q.difficulty || 'Easy',
					options: q.options.map((t, i) => ({ id: id('o'), text: t, correct: i === Number(q.correctIndex) })),
					createdAt: Date.now(),
				});
			}
		}
		save(QUESTIONS, qs);
		save(SEED_VERSION_KEY, SEED_VERSION);
	}
	if (!load(EXAMS, null)) {
		const subjects = load(SUBJECTS, []);
		const exams = subjects.map(s => ({ id: id('e'), title: `${s.name} Basics`, description: 'Mixed level exam', subjectId: s.id, durationMinutes: 30, totalMarks: 30, composition: { Easy: 2, Medium: 2, Hard: 1 }, isPublished: true, createdAt: Date.now() }));
		save(EXAMS, exams);
	}
	if (!load(ATTEMPTS, null)) save(ATTEMPTS, []);
	if (!load(RESPONSES, null)) save(RESPONSES, []);
}

ensureSeed();

export function listSubjects() { return load(SUBJECTS, []); }
export function createSubject(s) { const all = listSubjects(); const item = { id: id('s'), ...s }; save(SUBJECTS, [item, ...all]); return item; }
export function updateSubject(idv, s) { const all = listSubjects().map(x => x.id === idv ? { ...x, ...s } : x); save(SUBJECTS, all); }
export function deleteSubject(idv) { save(SUBJECTS, listSubjects().filter(x => x.id !== idv)); }

export function listQuestions(filter = {}) {
	let qs = load(QUESTIONS, []);
	if (filter.subjectId) qs = qs.filter(q => q.subjectId === filter.subjectId);
	if (filter.difficulty) qs = qs.filter(q => q.difficulty === filter.difficulty);
	if (filter.search) qs = qs.filter(q => q.text.toLowerCase().includes(filter.search.toLowerCase()));
	return qs;
}
export function createQuestion(q) { const all = load(QUESTIONS, []); const item = { id: id('q'), createdAt: Date.now(), ...q }; save(QUESTIONS, [item, ...all]); return item; }
export function updateQuestion(idv, q) { const all = load(QUESTIONS, []).map(x => x.id === idv ? { ...x, ...q } : x); save(QUESTIONS, all); }
export function deleteQuestion(idv) { save(QUESTIONS, load(QUESTIONS, []).filter(x => x.id !== idv)); }

export function listExams(filter = {}) {
	let es = load(EXAMS, []);
	if (filter.subjectId) es = es.filter(e => e.subjectId === filter.subjectId);
	if (filter.published != null) es = es.filter(e => e.isPublished === filter.published);
	return es;
}
export function createExam(e) { const all = load(EXAMS, []); const item = { id: id('e'), createdAt: Date.now(), isPublished: false, ...e }; save(EXAMS, [item, ...all]); return item; }
export function updateExam(idv, e) { const all = load(EXAMS, []).map(x => x.id === idv ? { ...x, ...e } : x); save(EXAMS, all); }
export function deleteExam(idv) { save(EXAMS, load(EXAMS, []).filter(x => x.id !== idv)); }

export function listAttempts() { return load(ATTEMPTS, []); }

export function startAttempt({ examId, userId }) {
	const attempts = load(ATTEMPTS, []);
	const active = attempts.find(a => a.examId === examId && a.userId === userId && a.status === 'InProgress');
	if (active) return active;
	const attempt = { id: id('a'), examId, userId, startedAt: Date.now(), submittedAt: null, timeTakenSeconds: 0, status: 'InProgress', score: 0 };
	save(ATTEMPTS, [attempt, ...attempts]);
	return attempt;
}
export function getAttempt(idv) { return load(ATTEMPTS, []).find(a => a.id === idv) || null; }
export function getAttemptByExamAndUser(examId, userId) { return load(ATTEMPTS, []).find(a => a.examId === examId && a.userId === userId) || null; }

export function getQuestionsForExam(examId) {
	const exam = load(EXAMS, []).find(e => e.id === examId);
	if (!exam) return [];
	
	// If exam has explicit questionIds selected, use those
	if (Array.isArray(exam.questionIds) && exam.questionIds.length > 0) {
		const allQs = load(QUESTIONS, []);
		const selected = exam.questionIds
			.map(qid => allQs.find(q => q.id === qid))
			.filter(Boolean)
			.map((q, i) => ({ ...q, orderIndex: i + 1, marks: 1 }));
		return selected;
	}
	let pool = listQuestions({ subjectId: exam.subjectId });
	// Fallback: if there are no questions for this subject (e.g., newly created subject), use the global pool
	if (!pool || pool.length === 0) pool = listQuestions({});
	const pick = (arr, n) => arr.slice(0, n);
	const easy = pick(pool.filter(q => q.difficulty === 'Easy'), exam.composition.Easy || 0);
	const medium = pick(pool.filter(q => q.difficulty === 'Medium'), exam.composition.Medium || 0);
	const hard = pick(pool.filter(q => q.difficulty === 'Hard'), exam.composition.Hard || 0);
	return [...easy, ...medium, ...hard].map((q, i) => ({ ...q, orderIndex: i + 1, marks: 1 }));
}

export function upsertResponses(attemptId, responses) {
	const all = load(RESPONSES, []);
	const rest = all.filter(r => r.attemptId !== attemptId || !responses.some(nr => nr.questionId === r.questionId));
	save(RESPONSES, [...rest, ...responses]);
}
export function getResponses(attemptId) { return load(RESPONSES, []).filter(r => r.attemptId === attemptId); }

export function submitAttempt(attemptId) {
	const attempts = load(ATTEMPTS, []);
	const idx = attempts.findIndex(a => a.id === attemptId);
	if (idx === -1) return null;
	const examQuestions = getQuestionsForExam(attempts[idx].examId);
	const responses = getResponses(attemptId);
	let score = 0;
	for (const q of examQuestions) {
		const r = responses.find(x => x.questionId === q.id);
		if (!r) continue;
		const correctOption = q.options.find(o => o.correct);
		if (r.selectedOptionId === correctOption.id) score += q.marks || 1;
	}
	const submittedAt = Date.now();
	const timeTakenSeconds = Math.round((submittedAt - attempts[idx].startedAt) / 1000);
	attempts[idx] = { ...attempts[idx], status: 'Submitted', submittedAt, timeTakenSeconds, score };
	save(ATTEMPTS, attempts);
	return attempts[idx];
} 