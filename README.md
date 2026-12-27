# Interview AI

> Practice job interviews out loud and find out which skills to work on next.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=flat-square&logo=nodedotjs&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)

Interview AI is a mock interview app that runs on your own computer. It reads your resume, plans an interview for the role you want, asks each question aloud and listens to your spoken answer. The next question depends on what you just said. At the end you get a report with your strengths, your gaps and a practice plan.

It works right away in demo mode, with no API key and no paid service.

## Key features

- Reads a PDF or Word resume (up to 5 MB), or pasted text, and suggests a matching role
- Role presets for backend, frontend, full-stack, and data and ML jobs, with room to paste a real job description
- Complete, technical or behavioral interviews, with 1 to 4 rounds
- Questions spoken by a 3D interviewer. They get harder when you answer well and go back to basics when you struggle
- A final report with skill scores, gaps, a practice plan and which resume claims your answers backed up
- Accounts that keep your resume, past interviews and progress on your own machine
- An optional camera check for face, gaze and hand position, switched off by default

## Screenshot

![Interview AI screenshot](docs/screenshot.png)

<!-- Placeholder image: replace docs/screenshot.png with a real screenshot and keep the same file name. -->

## Quick start

**You need:** [Node.js](https://nodejs.org) 22.12 or newer, [Git](https://git-scm.com), Chrome or Edge, and a microphone.

**On Windows,** run these commands in Command Prompt. PowerShell blocks `npm` by default.

1. Get the code and install it. The download is about 230 MB.

   ```bash
   git clone https://github.com/PIYUSHYUZTA/Interview-Ai.git
   cd Interview-Ai
   npm install
   npm --prefix frontend install
   ```

2. Start the server and leave it running. Press Ctrl+C when you want to stop it.

   ```bash
   npm run start:api
   ```

3. Open a second terminal in the same folder and start the web app:

   ```bash
   npm run dev:frontend
   ```

4. Open <http://localhost:5173> in your browser.

## How to use it

1. Click **Start practicing** and create an account. It exists only on your computer.
2. Upload your resume. To try the app first, choose **Use sample resume**, then **Analyze resume**.
3. Confirm the suggested role and pick the interview type, difficulty and length. On macOS or Linux, also set **Voice transcription** to **Browser recognition**.
4. Click **Build my interview plan**, then **Enter interview room**, then **Start voice interview**.
5. Answer each question out loud. Your report opens when the interview ends.

No microphone nearby? This command plays a complete sample interview in the terminal:

```bash
npm run demo
```

## Optional setup

**Use an AI model.** Copy `.env.example` to `.env`, set `INTERVIEW_PROVIDER=auto` and add one key: `OPENROUTER_API_KEY`, `OPENAI_API_KEY` or `ANTHROPIC_API_KEY`. Then restart the server.

**Add the camera check (Windows).** Run `npm run setup:vision` once. It needs Python 3.10 to 3.13.

**Run the tests.** Use `npm test`. A few camera tests fail until you run the camera setup above.

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Three.js with React Three Fiber, GSAP, Motion
- **Backend:** Node.js, TypeScript, Zod
- **Resume reading:** pdf-parse for PDF, Mammoth for Word
- **Camera check:** Python, MediaPipe, OpenCV
- **Storage:** local JSON files, with SQLite as an option
- **Testing:** Vitest

## Troubleshooting

- **Port 3000 is already in use:** stop the other program, then run `npm run start:api` again.
- **Nothing happens when you speak:** allow microphone access for `localhost` in your browser, or set **Voice transcription** to **Browser recognition** when you plan the interview.

## Author

Piyush Nawani · [GitHub](https://github.com/PIYUSHYUZTA) · [LinkedIn](https://www.linkedin.com/in/piyush-nawani-b60030249)
