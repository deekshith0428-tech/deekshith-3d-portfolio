// YOUR NAME, INTRO, LINKS AND SETTINGS
// Change any text between the quotes and save. The website updates by itself.

// true  = small "Sample" tags are shown next to made-up numbers
// false = no tags (set this once everything here is really yours)
export const SAMPLE = true

export const profile = {
  site: 'https://deekshith-portfolio-site.vercel.app', // the address of your website (used for the picture when you share the link)
  first: 'Deekshith', // used on the loading screen and in the menu
  name: 'Y. Deekshith Kumar Reddy',
  nameLines: ['Y. Deekshith', 'Kumar Reddy'],
  initials: 'DKR', // the red letters on the laptop in About
  role: 'AI and software developer', // shown in the browser tab
  intro: 'Computer Science Engineering student who builds AI tools and the websites around them.',
  place: 'India',
  email: 'you@example.com', // the email people will copy
  phone: '', // only used in the resume. Leave empty to hide it

  about: {
    title: 'I make AI useful',
    text: [
      'I’m in my second year of Computer Science Engineering at NIAT. I like taking a real problem, finding where AI can help, and building the whole thing: the model, the server and the screen people touch.',
      'My goal is to work as an AI engineer or software developer on products that people use every day.',
    ],
  },
}

// Every platform button on the last page. Paste your own profile address in "url".
// Remove a line to remove its button.
export const links = [
  { id: 'github', name: 'GitHub', url: 'https://github.com' },
  { id: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com' },
  { id: 'leetcode', name: 'LeetCode', url: 'https://leetcode.com' },
  { id: 'hackerrank', name: 'HackerRank', url: 'https://www.hackerrank.com' },
  { id: 'codechef', name: 'CodeChef', url: 'https://www.codechef.com' },
  { id: 'kaggle', name: 'Kaggle', url: 'https://www.kaggle.com' },
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com' },
  { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com' },
]

// Colours of the whole website
export const colours = {
  paper: '#efeeea', // background
  ink: '#141414', // text
  red: '#dd2f18', // buttons, lines, the red moment
  nightPaper: '#100f0e', // background when Night is on
  nightInk: '#f4f2ed',
  nightRed: '#ff4c30',
}
