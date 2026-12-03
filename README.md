# RNA notebook · Project 4
React keeps the RNA viewer from Project 3. An Express 5 API now saves observations in a shared Supabase table. Anyone who can reach this classroom demo API can edit its notes; use sample observations only. RCSB still supplies the molecules. The frontend receives no Supabase key.

**Production API URL:** https://project-4-dreuxx.vercel.app

**Example request:** `GET https://project-4-dreuxx.vercel.app/api/observations?pdb=1EHZ`

**Setup, deployment and walkthrough (Spanish):** [docs/PROYECTO4.md](docs/PROYECTO4.md).

## Local run (Node 24)
Apply the SQL migration and configure backend/.env as described in the guide. In backend run npm ci and npm run dev (port 3001). In a second terminal at the repository root run npm ci and npm run dev (port 5173). The Vite development server forwards /api/observations to the API. For production set VITE_API_BASE_URL at build time to the Vercel origin.

## API reference
Use Content-Type: application/json for writes. An observation looks like this (example):
```json
{"id":"11111111-1111-4111-8111-111111111111","pdb_code":"1EHZ","chain_id":"A","rotation":30,"highlighted":false,"note":"The bend is visible.","created_at":"2026-10-25T12:00:00Z"}
```
Below, ROW means the complete example above; UUID means its id. Times and ids come from the database.

| Method | Path | JSON request body | Example response |
|---|---|---|---|
| GET | / | none | 200 {"name":"RNA notebook API","observations":"/api/observations"} |
| GET | /api/observations or /api/observations?pdb=1EHZ | none | 200 [ROW] or [] (newest first) |
| GET | /api/observations/:id | none | 200 ROW |
| POST | /api/observations | {"pdb_code":"1EHZ","chain_id":"A","rotation":30,"highlighted":false,"note":"The bend is visible."} | 201 ROW; Location points to the new observation |
| PATCH | /api/observations/:id | {"note":"Updated text."} | 200 ROW with note set to Updated text. |
| DELETE | /api/observations/:id | none | 200 {"id":"11111111-1111-4111-8111-111111111111"} |

A note is 1–240 characters; chain_id is 1–32; rotation is an integer from -180 through 180. A four-character PDB code is normalized to uppercase. Missing fields, invalid IDs and malformed JSON return 400; an absent observation returns 404; database failures return 500. All return JSON, for example {"error":"Observation not found."}.

## Tests
In backend: npm run typecheck and npm test. The HTTP tests run Express and the Supabase client with a local PostgREST test double; they do not use a live account. In the root: npm test and npm run build. Use backend/requests.http for live verification.

## Review evidence
See [the acceptance review](docs/REVISION.md) for local database and browser results, outstanding production checks and the grading checklist.
