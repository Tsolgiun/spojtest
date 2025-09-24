spojtest — Minimal C Online Runner

Overview
- Simple Node.js backend with a static frontend to compile and run C code locally.
- Accepts C code, optional stdin, compiles with gcc, runs with a short timeout.
- Intended for local use only; do not expose to untrusted networks.

Requirements
- Node.js 16+
- gcc (e.g., clang/gcc available on PATH)

Setup
1) From `spojtest/`, start the server:
   - `node server.js`
2) Open http://localhost:8090 in your browser.
   - Use `PORT=8080 node server.js` to choose a different port.

Endpoints
- POST `/api/run`
  - JSON body: `{ code: string, input?: string, timeoutMs?: number }`
  - Response: `{ ok: boolean, compile?: { code: number, output: string }, run?: { code: number|null, stdout: string, stderr: string, timeMs: number }, error?: string }`

Notes
- Security: Compiling and executing arbitrary code is dangerous. This app provides only a basic timeout and should be used on your own machine, never on a shared/remote server without proper sandboxing (containers, seccomp, cgroups, etc.).
- Port and paths can be configured via env vars: `PORT`.
