Setup & running the backend

1) Create environment variables
- Copy `backend/.env.example` to `backend/.env` and fill in real values for `GEMINI_API_URL` and `GEMINI_API_KEY`.
- If you don't want to call the real Gemini API during development, set `USE_MOCK_GEMINI=true` in the `.env` file. That returns a canned response so you can test the endpoint without credentials.
- To start the server even if MongoDB connection fails, set `START_WITHOUT_DB=true` (useful for local dev).

Example `.env` (development):

GEMINI_API_URL=https://your-gemini-endpoint.example/v1/generate
GEMINI_API_KEY=sk-REPLACE_WITH_REAL_KEY
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.hkcry3v.mongodb.net/dbname
START_WITHOUT_DB=true
USE_MOCK_GEMINI=true

2) Install and run

```bash
cd backend
npm install
npm run dev
```

3) Test the endpoint

Open a browser or use curl:

```bash
http://localhost:8000/?prompt=who%20are%20you

# or
curl "http://localhost:8000/?prompt=who%20are%20you"
```

4) Notes
- The server endpoint returns the full Gemini-shaped JSON under `data`:
  - `{ success: true, data: <gemini-response> }` on success
  - `{ success: false, error: <message> }` on error
- Do NOT commit real API keys to version control. Keep `.env` in `.gitignore`.
