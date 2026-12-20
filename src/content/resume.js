// YOUR RESUME
// The page on the website AND the PDF download are both made from this file,
// so you only change the words once. It is ATS friendly: one column, normal
// headings, real text, no pictures and no tables.
import { profile, links } from './profile.js'
import { skills } from './skills.js'
import { projects } from './projects.js'
import { education } from './education.js'
import { coding, total } from './coding.js'

export const fileName = 'Deekshith-Kumar-Reddy-Resume.pdf'
const pick = (g, names) => names.filter((n) => skills[g].list.some((s) => s.n === n && s.level > 1)) // skills marked "Next" stay out of the resume
const url = (id) => (links.find((l) => l.id === id)?.url || '').replace(/^https?:\/\/(www\.)?/, '')

export const resume = {
  name: profile.name,
  title: 'AI Engineer and Software Developer, Student',
  contact: [profile.email, profile.phone, profile.place, url('linkedin'), url('github'), url('leetcode')].filter(Boolean),
  summary:
    'Computer Science Engineering student who builds AI tools and web applications from start to finish. Works with Python, language models, React and SQL. Looking for an internship as an AI engineer or software developer.',
  skills: [
    ['Languages', ['Python', 'C++', 'JavaScript', 'SQL']],
    ['AI and machine learning', [...pick('ai', ['Machine learning', 'Deep learning', 'PyTorch', 'NumPy', 'Pandas', 'Computer vision']), 'Large language models (LLM)', 'Retrieval augmented generation (RAG)', 'Prompt engineering', ...pick('ai', ['AI agents', 'Vector databases'])]],
    ['Web and servers', [...pick('sde', ['React', 'Node.js', 'REST APIs']), 'FastAPI', 'Tailwind CSS', 'Three.js']],
    ['Tools', pick('sde', ['Git', 'Docker', 'Linux', 'Testing'])],
    ['Computer science', [...pick('sde', ['Data structures', 'Algorithms']), 'Object oriented programming', ...pick('sde', ['Operating systems']), 'Computer networks', 'Databases']],
  ],
  // two short lines for each project
  projects: [
    { name: projects[0].name, made: projects[0].made, points: ['Built a web app that compares a resume with a job description and returns a match score.', 'Used a language model to list missing skills and suggest clearer wording.'] },
    { name: projects[1].name, made: projects[1].made, points: ['Built a question and answer tool for PDF notes using retrieval augmented generation.', 'Showed the page number with every answer so the user can check it.'] },
    { name: projects[2].name, made: projects[2].made, points: ['Created a code review tool that marks bugs and explains each fix in simple words.', 'Added one-click fixes for common mistakes.'] },
    { name: projects[3].name, made: projects[3].made, points: ['Trained an image model that finds leaf disease from a phone photo.', 'Designed simple next steps for farmers for every result.'] },
    { name: projects[4].name, made: projects[4].made, points: ['Developed a voice assistant that listens and answers in Telugu.', 'Connected speech recognition, a language model and speech output.'] },
  ],
  education: [
    { what: education.fullDegree, where: `${education.college}, ${education.collegeFull}`, when: education.years.replace(' to ', ' - '), note: `${education.marks.label}: ${education.marks.value}` },
    ...education.before.map((b) => ({ what: b.what, where: '', when: b.when, note: `Marks: ${b.marks}` })),
  ],
  achievements: [
    `Solved ${total} problems on ${coding.site}: ${coding.solved.easy} easy, ${coding.solved.medium} medium and ${coding.solved.hard} hard.`,
    `${coding.site} contest rating ${coding.rating.toLocaleString('en')}, with a longest streak of ${coding.streak} days.`,
  ],
}
