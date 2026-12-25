import { useCallback, useEffect, useState } from "react";
import { api, query } from "./api";

/** Load one page of a list from the API. `reload()` fetches it again. */
export function useList(path, params = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const key = path + query(params);

  const reload = useCallback(() => {
    setError("");
    return api(key).then(setData).catch((e) => setError(e.message));
  }, [key]);

  useEffect(() => { reload(); }, [reload]);
  return { data, error, reload };
}
