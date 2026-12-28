export const ORDER = ["CREE", "COLLECTE", "EN_STOCK", "EN_TRANSIT", "LIVRE"];
export const label = (s) => s.replace("_", " ");

/** What each status means, one line. */
export const MEANING = {
  CREE: "Registered by the sender.",
  COLLECTE: "A courier picked it up.",
  EN_STOCK: "At the depot, waiting for a route.",
  EN_TRANSIT: "On the road to the receiver.",
  LIVRE: "Delivered, signed proof on file.",
};

export const FORMAT = /^SL-\d{4}-\d{6}$/i;
