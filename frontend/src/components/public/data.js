import { translate } from "../../i18n";

export const ORDER = ["CREE", "COLLECTE", "EN_STOCK", "EN_TRANSIT", "LIVRE"];

/** Human label of a status code in the current language. Unknown codes come back as they are. */
export const label = (s) => {
  const k = `statuses.${s}`;
  const v = translate(k);
  return v === k ? s : v;
};

/** What each status means, one line, in the current language. */
export const meaning = (s) => {
  const k = `meanings.${s}`;
  const v = translate(k);
  return v === k ? "" : v;
};

export const FORMAT = /^SL-\d{4}-\d{6}$/i;
