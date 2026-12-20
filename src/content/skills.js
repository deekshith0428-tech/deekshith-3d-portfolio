// YOUR SKILLS
// level: 3 = Know well, 2 = Learning, 1 = Next
// Be honest here. Interviewers ask about everything you mark as "Know well".
// Each group looks best with 16 skills.

export const levels = { 3: 'Know well', 2: 'Learning', 1: 'Next' }

export const skills = {
  ai: {
    name: 'AI engineer',
    list: [
      { n: 'Python', level: 3, use: 'My main language for AI, scripts and servers.' },
      { n: 'NumPy', level: 3, use: 'Fast maths on big lists of numbers.' },
      { n: 'Pandas', level: 3, use: 'Cleaning and reading data before training.' },
      { n: 'Statistics', level: 2, use: 'Checking if a result is real or just luck.' },
      { n: 'Machine learning', level: 2, use: 'Models that predict from past examples.' },
      { n: 'Deep learning', level: 2, use: 'Neural networks for images and text.' },
      { n: 'PyTorch', level: 2, use: 'Building and training neural networks.' },
      { n: 'Computer vision', level: 2, use: 'Reading photos, like leaves in Crop doctor.' },
      { n: 'LLMs', level: 3, use: 'Language models inside real apps.' },
      { n: 'Prompt design', level: 3, use: 'Clear instructions that give steady answers.' },
      { n: 'RAG', level: 2, use: 'Answers from your own files, with the page number.' },
      { n: 'Vector databases', level: 2, use: 'Finding text by meaning, not only by words.' },
      { n: 'AI agents', level: 2, use: 'Models that use tools and finish small jobs.' },
      { n: 'FastAPI', level: 2, use: 'Putting a model behind a fast server.' },
      { n: 'Model testing', level: 2, use: 'Measuring how often an AI is right.' },
      { n: 'MLOps', level: 1, use: 'Keeping models healthy after launch.' },
    ],
  },
  sde: {
    name: 'Software developer',
    list: [
      { n: 'C++', level: 3, use: 'Problem solving and LeetCode.' },
      { n: 'Data structures', level: 3, use: 'Arrays, trees, graphs and when to use them.' },
      { n: 'Algorithms', level: 2, use: 'Searching, sorting and dynamic programming.' },
      { n: 'OOP', level: 3, use: 'Splitting big programs into clean parts.' },
      { n: 'JavaScript', level: 3, use: 'Everything that moves on this website.' },
      { n: 'React', level: 3, use: 'This website is made with it.' },
      { n: 'Node.js', level: 2, use: 'Servers written in JavaScript.' },
      { n: 'REST APIs', level: 2, use: 'Letting apps talk to each other.' },
      { n: 'SQL', level: 3, use: 'Storing data and asking it questions.' },
      { n: 'Operating systems', level: 2, use: 'Processes, threads and memory.' },
      { n: 'Networks', level: 2, use: 'What happens after you press Enter on a link.' },
      { n: 'Git', level: 3, use: 'Saving every version of my code.' },
      { n: 'Linux', level: 2, use: 'Servers and the command line.' },
      { n: 'Docker', level: 2, use: 'Running the same app on any computer.' },
      { n: 'Testing', level: 2, use: 'Catching mistakes before users do.' },
      { n: 'System design', level: 1, use: 'Planning apps for a lot of users.' },
    ],
  },
}
