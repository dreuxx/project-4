import { useEffect, useState } from "react";
import { requestNotes, viewNote } from "../services/observations";

export default function useObservations() {
  const [notes, setNotes] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setBusy(true);
    setError("");
    requestNotes("", { signal: controller.signal })
      .then((rows) => {
        if (!controller.signal.aborted) {
          setNotes(rows.map(viewNote).reverse());
          setLoaded(true);
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [attempt]);
  async function change(method, id, body) {
    setBusy(true);
    setError("");
    try {
      const row = await requestNotes(id ? "/" + id : "", {
        method,
        body: body && JSON.stringify(body),
      });
      setNotes((current) =>
        method === "DELETE"
          ? current.filter((n) => n.id !== id)
          : method === "PATCH"
            ? current.map((n) => (n.id === id ? viewNote(row) : n))
            : [...current, viewNote(row)],
      );
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  return {
    notes,
    loaded,
    busy,
    error,
    change,
    reload: () => setAttempt((n) => n + 1),
  };
}
