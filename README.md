# Deekshith, 3D fly-through portfolio

**Open the website: https://deekshith-portfolio-site.vercel.app**

[![Y. Deekshith Kumar Reddy, Computer Science Engineering student who builds AI tools and the websites around them](public/share.jpg)](https://deekshith-portfolio-site.vercel.app)

A white and red 3D website. One scroll flies you to the next topic: about me, skills, five AI projects with small working demos, education, LeetCode and my resume with a PDF download.

It works on laptops, tablets and phones. There is also a simple version without 3D, a night look and a hidden game.

> The five projects, the marks, the LeetCode numbers and the links are samples for now. They have a small "Sample" tag on the website.

Made with React, Vite, Tailwind CSS, Three.js, React Three Fiber, GSAP, Lenis and Framer Motion.

## Run it

You need [Node.js](https://nodejs.org) (the LTS version).

```
npm install
npm run dev
```

## Change it

1. Double-click **START-EDITING.bat**. VS Code opens with the files and the website opens in the browser. The first time this takes a few minutes.
2. In VS Code open a file in `src/content`. Change the words between the quotes and press **Ctrl + S**. The website in the browser changes by itself.
3. When you like it, double-click **PUT-ONLINE.bat**. It sends the change to GitHub, and Vercel updates the live website in about one minute.

If a quote or a comma is missing, PUT-ONLINE tells you the file and the line and sends nothing.

| I want to change | File |
| --- | --- |
| Name, intro, about, email, links, colours, the letters on the laptop | `src/content/profile.js` |
| Skills and levels | `src/content/skills.js` |
| The 5 projects | `src/content/projects.js` |
| College and marks | `src/content/education.js` |
| LeetCode numbers and look | `src/content/coding.js` |
| Resume | `src/content/resume.js` |

The resume page and the PDF download are both made from `resume.js`, so you change the words once.

### Make it really yours

1. Everything marked **Sample** is made up: marks, LeetCode numbers, links and the 5 projects. Change it to your own.
2. When all of it is really yours, set `SAMPLE = false` in `src/content/profile.js`. The Sample tags disappear.
3. Double-click **PUT-ONLINE.bat**.

### See it without internet

Double-click **SAVE-CHANGES.bat**. It makes a new `OPEN-WEBSITE.html` on your computer. That one file opens with a double-click.

## Where things are

- `src/content`: all words and numbers
- `src/flight`: the 3D world (route, speed lines, screens, blocks, laptop, books, bugs)
- `src/sections`: the text of every topic
- `src/projects`: the project pages and their small working demos
- `src/resume`: the resume page and the PDF
- `src/ui`: loading screen, menu, simple version, sound
- `src/assets`: fonts, 3D models and project pictures (all in this folder, no outside links)
- `public`: the share picture (what WhatsApp and LinkedIn show with your link)
- `vercel.json`: makes a second visit load faster, and sends the old address deekshith-3d-portfolio.vercel.app to the new one

Project pictures are 1600 x 1000. Put a new one in `src/assets/screens` with the same name to replace it.

## Good to know

- One scroll flies to the next topic and stops there. Is the flight too fast or too slow for you? In `src/flight/scroll.js` change `SPEED` (0.5 = one topic in 2 seconds, bigger = faster) and `FOLLOW` (how softly the camera follows). The flight route is in `src/flight/path.js`. How softly it starts and stops is `START` and `END` there.
- The laptop in About comes in closed, turns round once and opens. The letters on it are `initials` in `src/content/profile.js`. Too fast or too slow? Change `TURN` and `OPEN` (seconds) at the top of `src/flight/Laptop.jsx`.
- The five red bugs always look for the biggest free place of a topic, so they never walk on the laptop, on a screen or on the words (`src/flight/freePlace.js`).
- LeetCode has more looks: change `look` in `coding.js` to `sentence`, `ticket`, `rings`, `ring`, `days`, `bars`, `dial` or `medal`.
- The demos run in the browser with simple rules. They do not send anything to an AI. The Telugu voice button uses the speech tool of your browser.
- PUT-ONLINE only sends files of the website. Other files you put in this folder stay on your computer.

Fonts: Sofia Sans Extra Condensed, Hanken Grotesk, JetBrains Mono and Anek Telugu, free under the SIL Open Font License (`src/assets/fonts/OFL.txt`).
