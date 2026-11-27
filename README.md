# OSHADS website (MERN)

React + GSAP front end (`client/`), Express + MongoDB lead API (`server/`).

```bash
npm run install:all   # install client and server packages
npm run dev           # http://localhost:5173 (API on 5050)
npm test              # lead validation tests
npm run build && MONGODB_URI="mongodb+srv://..." npm start   # production on $PORT (default 5050)
```

Without `MONGODB_URI`, contact-form leads are written to `server/data/leads.jsonl`.
