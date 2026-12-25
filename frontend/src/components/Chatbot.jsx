import { useState } from "react";
import { api } from "../api";
import { Button, ErrorText, Field, useAction } from "./ui";

export default function Chatbot() {
  const [question, setQuestion] = useState("");
  const [numero, setNumero] = useState("");
  const [messages, setMessages] = useState([]);
  const { error, busy, run } = useAction();

  async function send(e) {
    e.preventDefault();
    const asked = question.trim();
    if (!asked) return;
    const body = { question: asked };
    if (numero.trim()) body.numero_suivi = numero.trim();
    const data = await run(() => api("/chatbot/messages", { method: "POST", body }));
    if (data) {
      setMessages([...messages, { me: true, text: asked }, { text: data.reponse }]);
      setQuestion("");
    }
  }

  return (
    <div className="chat">
      {messages.length > 0 && (
        <div className="bubbles" aria-live="polite">
          {messages.map((m, i) => (
            <div key={i} className={"bubble " + (m.me ? "me" : "bot")}>{m.text}</div>
          ))}
        </div>
      )}
      <form onSubmit={send} className="chat-form">
        <Field label="Your question" value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={500} placeholder="What does EN_STOCK mean?" />
        <Field label="Tracking number (optional)" value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="SL-2026-000001" />
        <Button solid arrow disabled={busy}>{busy ? "Thinking" : "Ask"}</Button>
      </form>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
