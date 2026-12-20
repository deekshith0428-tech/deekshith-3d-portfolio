// YOUR PROJECTS
// The five here are samples. Put your name on a project only after you build it.
// "demo" says which small working demo opens inside the project (see src/projects/demos).
import resume from '../assets/screens/resume.webp'
import pdf from '../assets/screens/pdf.webp'
import review from '../assets/screens/review.webp'
import crop from '../assets/screens/crop.webp'
import voice from '../assets/screens/voice.webp'

export const projects = [
  {
    id: 'resume-checker',
    name: 'Resume checker',
    screen: resume, // the picture on the 3D screen
    demo: 'resume',
    line: 'Compares your resume with a job post and shows what is missing.',
    problem: 'Students send the same resume everywhere and never hear why it was rejected.',
    steps: ['Reads the resume and the job post', 'Finds the skills and words that matter', 'Gives a match score and a list of what to add'],
    made: ['Python', 'FastAPI', 'LLM', 'React'],
    code: 'https://github.com',
    live: '',
  },
  {
    id: 'chat-pdf',
    name: 'Chat with your PDF',
    screen: pdf,
    demo: 'pdf',
    line: 'Ask your notes a question and get the answer with its page number.',
    problem: 'Before an exam, nobody has time to search 300 pages for one answer.',
    steps: ['Splits the PDF into small pieces', 'Finds the pieces closest to your question', 'Answers only from those pieces and shows the page'],
    made: ['Python', 'RAG', 'Vector database', 'LLM'],
    code: 'https://github.com',
    live: '',
  },
  {
    id: 'code-reviewer',
    name: 'Code reviewer',
    screen: review,
    demo: 'review',
    line: 'Finds bugs in your code and explains how to fix them.',
    problem: 'Beginners see an error but not the reason behind it.',
    steps: ['Reads the code line by line', 'Marks mistakes and risky lines', 'Explains each one in simple words and fixes it'],
    made: ['JavaScript', 'Node.js', 'LLM', 'React'],
    code: 'https://github.com',
    live: '',
  },
  {
    id: 'crop-doctor',
    name: 'Crop doctor',
    screen: crop,
    demo: 'crop',
    line: 'A photo of a leaf tells the farmer what is wrong and what to do.',
    problem: 'Farmers often notice a disease only after it has spread.',
    steps: ['Takes a photo of one leaf', 'Looks for yellow parts, brown spots and holes', 'Names the likely problem and the next step'],
    made: ['Python', 'PyTorch', 'Computer vision'],
    code: 'https://github.com',
    live: '',
  },
  {
    id: 'telugu-helper',
    name: 'Telugu voice helper',
    screen: voice,
    demo: 'voice',
    line: 'Speak in Telugu and it answers you in Telugu.',
    problem: 'Most voice assistants work best in English, which many people at home don’t speak.',
    steps: ['Listens to your question in Telugu', 'Understands what you need', 'Says the answer out loud in Telugu'],
    made: ['Speech to text', 'LLM', 'Text to speech', 'React'],
    code: 'https://github.com',
    live: '',
  },
]
