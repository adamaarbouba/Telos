import { Link } from "react-router-dom";

export const TRACK = /SL-\d{4}-\d{6}/i;
const TRACK_G = /(SL[-\u2010-\u2015]\d{4}[-\u2010-\u2015]\d{6})/gi;
// **bold**, *italic*, `code`. Underscores are NOT markup, so EN_STOCK and EN_TRANSIT stay intact.
const INLINE = /(\*\*[^*\n]+?\*\*|`[^`\n]+?`|\*[^*\s][^*\n]*?\*)/g;

/** Tracking numbers become link chips. The model sometimes writes the dashes as non-breaking hyphens, so normalise them. */
function withTracking(text, keyBase, onNavigate) {
  return text.split(TRACK_G).map((part, i) => {
    const n = part.replace(/[\u2010-\u2015]/g, "-");
    return TRACK.test(n) && n.length === 14 ? (
      <Link key={`${keyBase}-${i}`} className="chat-track" to={`/suivi/${n.toUpperCase()}`} onClick={onNavigate}>{n.toUpperCase()}</Link>
    ) : (
      <span key={`${keyBase}-${i}`}>{part}</span>
    );
  });
}

/** **bold**, *italic*, `code` inside one line. Everything else stays text. */
function inline(text, keyBase, onNavigate) {
  return text.split(INLINE).map((chunk, i) => {
    const k = `${keyBase}-${i}`;
    if (/^\*\*.+\*\*$/s.test(chunk)) return <strong key={k}>{withTracking(chunk.slice(2, -2), k, onNavigate)}</strong>;
    if (/^`.+`$/.test(chunk)) return <code key={k}>{chunk.slice(1, -1)}</code>;
    if (/^\*.+\*$/s.test(chunk) && chunk.length > 2) return <em key={k}>{withTracking(chunk.slice(1, -1), k, onNavigate)}</em>;
    return withTracking(chunk, k, onNavigate);
  });
}

const BULLET = /^\s*[-*\u2022]\s+(.*)$/;
const NUMBER = /^\s*\d+[.)]\s+(.*)$/;
const HEADING = /^\s{0,3}#{1,6}\s+(.*)$/;

/** A small, safe Markdown subset for assistant replies: paragraphs, bullet and numbered lists, bold, italic, code.
 *  Only React elements are built, so reply text can never inject HTML. */
export default function BotText({ text, onNavigate }) {
  const blocks = [];
  let list = null;
  const flush = () => { if (list) { blocks.push(list); list = null; } };
  text.replace(/\r/g, "").split("\n").forEach((line, i) => {
    const bullet = line.match(BULLET), number = line.match(NUMBER);
    if (bullet || number) {
      const type = bullet ? "ul" : "ol";
      if (!list || list.type !== type) { flush(); list = { type, items: [] }; }
      list.items.push((bullet || number)[1]);
    } else if (!line.trim()) {
      flush();
    } else {
      flush();
      const heading = line.match(HEADING);
      blocks.push({ type: "p", text: heading ? heading[1] : line, strong: !!heading, i });
    }
  });
  flush();
  return blocks.map((b, i) => {
    if (b.type === "p") return <p key={i}>{b.strong ? <strong>{inline(b.text, i, onNavigate)}</strong> : inline(b.text, i, onNavigate)}</p>;
    const Tag = b.type;
    return <Tag key={i}>{b.items.map((it, j) => <li key={j}>{inline(it, `${i}-${j}`, onNavigate)}</li>)}</Tag>;
  });
}
