import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export const TRACK = /SL-\d{4}-\d{6}/i;
const TRACK_G = /(SL-\d{4}-\d{6})/gi;

/** Plain text with every tracking number turned into a link chip. */
function Linked({ text, onNavigate }) {
  return text.split(TRACK_G).map((part, i) =>
    TRACK.test(part) && part.length === 14 ? (
      <Link key={i} className="chat-track" to={`/suivi/${part.toUpperCase()}`} onClick={onNavigate}>
        {part.toUpperCase()}
      </Link>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

/** Bot text. When `type` is true the words appear one by one, until a click or key press. */
export default function BotText({ text, type, onTick, onDone, onNavigate }) {
  const words = text.split(/(\s+)/);
  const [shown, setShown] = useState(type ? 0 : words.length);

  useEffect(() => {
    if (!type) return;
    let n = 0;
    let id;
    const finish = () => {
      clearInterval(id);
      setShown(words.length);
      onDone?.();
    };
    id = setInterval(() => {
      n += 2; // a word and its space
      if (n >= words.length) return finish();
      setShown(n);
      onTick?.();
    }, 38);
    window.addEventListener("pointerdown", finish, { once: true });
    window.addEventListener("keydown", finish, { once: true });
    return () => {
      clearInterval(id);
      window.removeEventListener("pointerdown", finish);
      window.removeEventListener("keydown", finish);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  return (
    <>
      <Linked text={words.slice(0, shown).join("")} onNavigate={onNavigate} />
      {type && shown < words.length && <span className="chat-caret" aria-hidden="true" />}
    </>
  );
}
