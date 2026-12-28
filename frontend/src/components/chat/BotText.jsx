import { Link } from "react-router-dom";

export const TRACK = /SL-\d{4}-\d{6}/i;
const TRACK_G = /(SL-\d{4}-\d{6})/gi;

/** Plain text with every tracking number turned into a link chip. */
export default function BotText({ text, onNavigate }) {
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
