// YOUR LEETCODE NUMBERS
// These are samples. Copy the real ones from your LeetCode profile page.

export const coding = {
  site: 'LeetCode',
  // How this topic looks: 'sentence', 'ticket' (boarding pass), 'rings', 'ring', 'days', 'bars', 'dial' or 'medal'
  look: 'sentence',
  // The words for 'sentence'. {solved}, {rating} and {rank} are filled in with the numbers below and shown in red
  sentence: 'I solved {solved} problems on LeetCode. My rating is {rating} and my global rank is {rank}.',
  url: 'https://leetcode.com', // paste your profile address here, like https://leetcode.com/u/your-name
  rank: 348210,
  solved: { easy: 148, medium: 139, hard: 25 },
  goal: { easy: 200, medium: 250, hard: 50 }, // how many you want to finish
  rating: 1642, // contest rating
  streak: 64, // longest streak in days
  topics: [['Arrays', 88], ['Strings', 54], ['Trees', 41], ['Dynamic programming', 29], ['Graphs', 22]],
  // One number per day for 26 weeks (problems solved that day). Used for the 'days' picture.
  // Leave it empty and the website makes a sample pattern.
  days: [],
}

export const total = coding.solved.easy + coding.solved.medium + coding.solved.hard
export const days = coding.days.length ? coding.days : Array.from({ length: 182 }, (_, i) => { const r = Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1, wave = 0.5 + 0.5 * Math.sin(i / 17); return r < 0.2 ? 0 : Math.round(r * 5 * (0.45 + wave * 0.75) * (i % 7 === 6 ? 0.45 : 1)) })
