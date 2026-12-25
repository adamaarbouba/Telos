# Telos front

React front of the Telos API (Vite, React Router, GSAP, Lenis). Plain JavaScript.

```bash
cp .env.example .env      # VITE_API_URL, where the API runs
npm install
npm run dev               # http://localhost:5173
```

The API must allow this address: `CORS_ORIGINS` in the API `.env` (default includes
`http://localhost:5173`). Build for production with `npm run build`.

## What each role sees

| Page | Who | What |
|---|---|---|
| `/` | everyone | track a parcel by its number, ask the chatbot |
| `/suivi/:numero` | everyone | the steps of a parcel on a timeline drawn while scrolling |
| `/login` | everyone | sign in, the token is kept in `localStorage` |
| `/app` | gestionnaire | parcels (search, filter, assign a livreur, history), couriers, clients, zones, accounts, chatbot log |
| `/app` | livreur | its parcels, move each to the next status, upload the proof before `LIVRE` |
| `/app` | client | send a parcel (the receiver is created with it), list its parcels (all, in progress, delivered) |

The API is the only authority: the front hides what a role cannot use, but a wrong
call still gets 401 or 403 from the API. A 401 signs the user out.

## Style

Dark editorial look: Fraunces for titles, Bricolage Grotesque for text, DM Mono for
labels, Courgette for one script word per screen, one accent colour (`--accent` in
`src/styles.css`). Motion respects `prefers-reduced-motion`.
