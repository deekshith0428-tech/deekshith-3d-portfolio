// Compares two texts in the browser. The full project would send them to a language model.
import { useMemo, useState } from 'react'
const KNOWN = ['python', 'java', 'javascript', 'typescript', 'c++', 'sql', 'react', 'node.js', 'fastapi', 'django', 'flask', 'docker', 'kubernetes', 'git', 'linux', 'aws', 'azure', 'gcp', 'pytorch', 'tensorflow', 'numpy', 'pandas', 'scikit-learn', 'machine learning', 'deep learning', 'computer vision', 'nlp', 'llm', 'rag', 'prompt engineering', 'vector database', 'langchain', 'rest api', 'mongodb', 'postgresql', 'mysql', 'redis', 'testing', 'data structures', 'algorithms', 'system design', 'agile', 'communication', 'teamwork', 'statistics', 'mlops', 'ci/cd', 'html', 'css', 'tailwind']
const NAME = { sql: 'SQL', llm: 'LLM', rag: 'RAG', nlp: 'NLP', aws: 'AWS', gcp: 'GCP', html: 'HTML', css: 'CSS', 'c++': 'C++', 'ci/cd': 'CI/CD', numpy: 'NumPy', fastapi: 'FastAPI', pytorch: 'PyTorch', tensorflow: 'TensorFlow', javascript: 'JavaScript', typescript: 'TypeScript', mlops: 'MLOps', mongodb: 'MongoDB', postgresql: 'PostgreSQL', mysql: 'MySQL', 'rest api': 'REST API', langchain: 'LangChain' }
const JOB = 'AI engineer intern\nWe are looking for a student who knows Python, machine learning and SQL. You will build LLM and RAG features with FastAPI and React, pack them with Docker and write tests (testing). Git and good communication are needed.'
const CV = 'Computer Science student. I build web apps with React, JavaScript and Python. I trained models with PyTorch, NumPy and Pandas and made a RAG app with an LLM. I use Git and Linux every day and practise data structures and algorithms.'
const find = (t) => { const s = ` ${t.toLowerCase().replace(/[^\w+#./ -]/g, ' ').replace(/\s+/g, ' ')} `; return KNOWN.filter((k) => new RegExp(`[^\\w+#]${k.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}s?[^\\w+#]`).test(s)) }
export default function ResumeCheck() {
  const [cv, setCv] = useState(CV), [job, setJob] = useState(JOB)
  const { need, have, miss, score } = useMemo(() => { const need = find(job), mine = find(cv), have = need.filter((n) => mine.includes(n)); return { need, have, miss: need.filter((n) => !mine.includes(n)), score: need.length ? Math.round((have.length / need.length) * 100) : 0 } }, [cv, job]), big = (s) => NAME[s] || s[0].toUpperCase() + s.slice(1)
  return (
    <div className="grid bg-[#141312] text-white lg:grid-cols-[1fr_1fr_.95fr]">
      <label className="block p-6"><b className="mb-2 block text-[17px]">Your resume</b><textarea className="field h-[300px]" value={cv} onChange={(e) => setCv(e.target.value)} /></label>
      <label className="block p-6 lg:pl-0"><b className="mb-2 block text-[17px]">The job post</b><textarea className="field h-[300px]" value={job} onChange={(e) => setJob(e.target.value)} /></label>
      <div className="flex flex-col justify-between gap-5 bg-[#dd2f18] p-6" aria-live="polite">
        <div><p className="font-display text-[150px] font-[900] leading-[.78]">{score}%</p><p className="mt-3 text-[19px] font-[600]">{need.length ? `${have.length} of ${need.length} skills match` : 'Write some skills in the job post'}</p></div>
        <div className="text-[18px] leading-snug">{miss.length > 0 && <p><b>Add if you know it:</b> {miss.map(big).join(', ')}</p>}{have.length > 0 && <p className="mt-2"><b>Already there:</b> {have.map(big).join(', ')}</p>}</div>
        <p className="text-[16px]">Change the text and the score changes. This small demo matches skill words on your computer.</p>
      </div>
    </div>
  )
}
