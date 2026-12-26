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

"Paper trail": a parcel is paper on a dark desk. Labels with notched edges, a tear line,
a barcode, and ink stamps that thump on when a status changes. Fraunces for titles,
Bricolage Grotesque for text, DM Mono for labels, Courgette for one script word per
screen, one accent colour (stamp red, `--accent` in `src/styles.css`). The shared pieces
are `Ticket`, `Stamp` and `Barcode` in `src/components/paper.jsx` with `src/paper.css`.
Motion respects `prefers-reduced-motion`.

## Chat

The floating "Ask the front desk" button (`src/components/ChatWidget.jsx`) is on every
page. The API answers each question on its own (no history, no streaming), so the
widget keeps the thread in `sessionStorage` and sends a tracking number as context when
the question or the current `/suivi/:numero` page has one. Any page can open it with
`window.dispatchEvent(new CustomEvent("telos:chat", { detail: { open: true, question: "..." } }))`.
