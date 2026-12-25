# Demo script (about 5 minutes)

Start: `docker compose up --build`, then open http://localhost:8000/docs.
Have ready: one gestionnaire (see the README), a colis with a tracking number, and two
livreur accounts (use the "Full delivery scenario" Postman folder to create the data).

1. **401 without a token.** In Swagger, without logging in, run `GET /livreurs`.
   Answer: 401 "Authentification requise".
2. **Login.** `POST /auth/login` with the gestionnaire (email in `username`), copy the
   token, click Authorize. Run `GET /livreurs`: 200.
3. **403 on another livreur's record.** Log in as livreur A, then run
   `GET /livreurs/{id of B}/colis`: 403. With its own id: 200.
4. **Chatbot with a tracking number.** `POST /chatbot/messages` with
   `{"question": "Où en est mon colis ?", "numero_suivi": "SL-2026-000001"}`:
   the answer uses the real status. Show that no token was needed.
5. **503 with a fake key.** Put `GROQ_API_KEY=fake` in `.env`, restart the API, ask again:
   503 "Le chatbot est indisponible pour le moment" (the log says "Groq answered 401").
   Put the real key back.
6. **Tests.** `uv run pytest --cov=app`: all green, coverage in the last lines.
