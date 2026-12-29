# Interview AI

A mock interviewer you talk to out loud. Give it your résumé and it asks you questions in a 3D interview room, listens to your answers and ends with a report on what to practise. It runs on your own computer and works without an API key.

![The interview room: a 3D interviewer asks the first question, and the camera is off](docs/readme/room.jpg)

Built with TypeScript, Node, React, Three.js, Python, MediaPipe and OpenCV.

## Try it

You need [Node](https://nodejs.org) 22.13 or newer (tested with 24). Use Windows if you can: the interviewer's voice and the offline dictation run on the speech engine that comes with it.

On Windows, type the commands into Command Prompt, because PowerShell blocks `npm` unless scripts are allowed.

```bash
git clone https://github.com/PIYUSHYUZTA/Interview-Ai.git
cd Interview-Ai
npm ci
npm --prefix frontend ci
npm run start:api
```

Leave that running and open a second terminal in the same folder:

```bash
npm run dev:frontend
```

Open http://localhost:5173 in Edge or Chrome, click "Start practicing" and create an account. It is saved on your computer only. The next page asks for your résumé, and if you don't have one at hand, "Use sample resume" fills one in.

## How an interview goes

1. The app reads your résumé (PDF, Word or pasted text) and suggests a role. You choose the level, the type of interview and how many questions you want.
2. The interviewer asks each question aloud and you answer aloud. Once you stop talking for five seconds, it takes your answer as finished.
3. Your answer decides the next question. After a weak one you go back to the basics; after a strong one the questions get harder.
4. The report scores every answer, lists the gaps it found and gives you exercises for them. You can print it, save it as a PDF or download the data.

![Report of a sample interview: 60 out of 100 overall, scores for each skill, and a map with one dot per answer](docs/readme/report.jpg)

## How answers are scored

By default, fixed rules do it, and the app shows "Demo mode" at the top. The rules look for expected terms, reasons, examples and numbers. They can't tell a right answer from a wrong one, so treat that score as a rough guide.

A language model can judge the answers instead. Get a key from [OpenRouter](https://openrouter.ai), copy `.env.example` to `.env`, set the provider, add your key and restart the API:

```ini
INTERVIEW_PROVIDER=live
OPENROUTER_API_KEY=your-key
```

A key from OpenAI or Anthropic works too: use `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` for it. The app then asks `gpt-6-luna` or `claude-opus-5-6` (you can change the model with `OPENAI_MODEL` or `ANTHROPIC_MODEL`).

With a key set, each question goes to that company together with your answer. Your résumé stays on your computer. If a question quotes a line of it on the screen, the app cuts that part out before sending.

Either way, the model or the rules only rate single answers. The final score comes from the app's own code: technical knowledge and problem solving count 25% each, communication and logical reasoning 15% each, adaptability and delivery 10% each.

## Camera checks (optional)

These stay off until you set them up and agree to them. The setup needs Windows, about 260 MB of space, and [uv](https://docs.astral.sh/uv/) or Python 3.13:

```bash
npm run setup:vision
```

Then tick "Allow sampled Python visual monitoring with my camera" in the interview room before you start. Your browser sends a few still frames per second to the server on your own computer, which checks them and throws them away.

A second face, nobody in view, or a phone can each lead to a warning. So can leaving the tab for more than five seconds, even with the camera off. You get two warnings, and the third incident ends the interview. Looking away, turning your head or holding a hand near your face only adds a note to the report.

The checks are approximate. They can't know why you looked away, and they don't verify who you are.

## How the code is organised

| Folder | What is in it |
| --- | --- |
| `frontend/` | The React pages and the Three.js interview room |
| `src/api/` | The Node server: accounts, uploads, speech, interviews and warnings |
| `src/core/` | Résumé analysis, question choice, scoring and the report |
| `proctoring/` | The Python camera checks, built on MediaPipe and OpenCV |

The Python part only reports what it sees. The Node server decides what becomes a warning, and a camera or model failure never counts against you.

[ARCHITECTURE_RELIABILITY.md](ARCHITECTURE_RELIABILITY.md) has a diagram and more on these decisions. [REPORTS.md](REPORTS.md) explains the report, and [proctoring/README.md](proctoring/README.md) the camera checks.

## Tests

```bash
npm test
```

There are more than 300. Nine of them need the camera setup above and fail without it. The Python side has its own tests:

```bash
npm run setup:vision -- -Dev
npm run test:vision
```

GitHub runs all of these tests for every pull request and after every change on `main`. It uses a Windows computer, with Node 22.13 and 24.

## Your data

Accounts, résumés, answers and reports are files in the `.data` folder of the project. Passwords are stored as hashes. The app never saves your voice or the camera pictures. If you choose "Browser recognition" for your answers, though, the company behind your browser may process the audio. To start over, stop the API and delete `.data`.

## Known limits

- If you leave or refresh the page during an interview, you can't continue it.
- The offline dictation is an old Windows recogniser that needs clear English. If it keeps rejecting your answers, choose "Browser recognition" when you set up the interview.
- On a Mac or Linux, only the browser's own voice and speech recognition are available. That is untested.
- Scoring by a language model was tested with a stand-in for each of the three services, not with a real key.

## Who built what

Piyush Nawani built the first version: the interview logic, the server, the web pages and the camera checks. Aman Singh Lingwal redesigned the interface, built the voice interview room and got the camera checks working.

## Contributing

Bug reports, ideas and pull requests are welcome. Start with an [issue](https://github.com/PIYUSHYUZTA/Interview-Ai/issues), or read [how to contribute](https://github.com/PIYUSHYUZTA/.github/blob/main/CONTRIBUTING.md).

## License

[MIT](LICENSE). You can use, change and share the code, as long as you keep the license text with it.

Some parts were made by others and keep their own licenses:

| Part | License |
| --- | --- |
| The interviewer's head, in `assets/avatar-source/` | [CC0](assets/avatar-source/NOTICE.md) |
| A few interface components, in `frontend/src/components/vendor/` | MIT, with the texts in [frontend/vendor-sources/](frontend/vendor-sources) |
| MediaPipe models, in `proctoring/models/` | [Apache 2.0](proctoring/models/LICENSE.txt) |
| Test photos, in `proctoring/fixtures/` | CC0, CC BY and CC BY-SA, or from MediaPipe's test files. See the lists for the [phone photos](proctoring/fixtures/phones/README.md) and [the others](proctoring/fixtures/README.md) |
