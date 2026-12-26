import { useLayoutEffect } from "react";

/** Keep the side notches of a Ticket level with its tear line, whatever the height.
 *  `ref` is any element inside the ticket. Re-measures when the paper resizes. */
export default function useTear(ref, deps = []) {
  useLayoutEffect(() => {
    const ticket = ref.current?.closest(".ticket");
    if (!ticket) return;
    const set = () => {
      const tear = ticket.querySelector(".tear");
      if (tear) ticket.style.setProperty("--notch-y", `${tear.offsetTop + 1}px`);
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(ticket);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
