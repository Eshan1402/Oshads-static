# OSHADS website (MERN)

React + GSAP front end (`client/`), Express + MongoDB lead API (`server/`).

```bash
npm run install:all   # install client and server packages
npm run dev           # http://localhost:5173 (API on 5050)
npm test              # lead validation tests
npm run build && MONGODB_URI="mongodb+srv://..." npm start   # production on $PORT (default 5050)
```

Without `MONGODB_URI`, contact-form leads are written to `server/data/leads.jsonl`.

## Deploy (DigitalOcean droplet)

Push to `main` on GitHub, then:

```bash
deploy/deploy.sh root@165.227.6.26
```

The droplet pulls `main`, builds the site, and runs it behind nginx on port 8080 (http://165.227.6.26:8080). Ports 80/443 belong to the Caddy stack serving click.oshads.com. The API runs as the `oshads` systemd service on 127.0.0.1:5050. Put `MONGODB_URI=...` in `/etc/oshads.env` on the droplet to store leads in MongoDB.
