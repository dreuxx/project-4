import { useRef, useState } from "react";

export default function ObservationList({
  observations,
  onRemove,
  onRestore,
  onEdit,
  busy,
}) {
  const [filter, setFilter] = useState("all");
  const [newestFirst, setNewestFirst] = useState(true);
  const [announcement, setAnnouncement] = useState("");
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState("");
  const heading = useRef(null);
  const filtered = observations.filter(
    (observation) => filter === "all" || observation.highlighted,
  );
  const visible = newestFirst ? [...filtered].reverse() : filtered;

  async function removeNote(id) {
    if (!(await onRemove(id))) return;
    setAnnouncement("Observation removed.");
    heading.current.focus();
  }

  function restoreView(observation) {
    onRestore(observation);
    setAnnouncement(`View restored to ${observation.rotation} degrees.`);
  }

  return (
    <div className="saved-notes">
      <p className="eyebrow">The notebook</p>
      <h3 ref={heading} tabIndex={-1}>
        Saved observations{" "}
        <span className="note-total">{observations.length}</span>
      </h3>
      <p className="session-note">
        Shared class notebook. Observations stay here after a reload.
      </p>
      {observations.length > 0 && (
        <div className="note-toolbar">
          <label htmlFor="note-filter">
            Show
            <select
              id="note-filter"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="all">All observations</option>
              <option value="highlighted">Anticodon highlighted</option>
            </select>
          </label>
          <button type="button" onClick={() => setNewestFirst(!newestFirst)}>
            {newestFirst ? "Newest first" : "Oldest first"}{" "}
            <span aria-hidden="true">↕</span>
          </button>
        </div>
      )}
      {visible.length === 0 ? (
        <p className="empty-notes">
          {observations.length === 0
            ? "Nothing saved yet. Rotate the molecule and write your first observation."
            : "No saved observations have the anticodon highlighted. Choose All observations to see the rest."}
        </p>
      ) : (
        <ul className="observation-list">
          {visible.map((observation) => (
            <li key={observation.id}>
              <p className="saved-view">
                {observation.rotation}° ·{" "}
                {observation.highlighted
                  ? "anticodon highlighted"
                  : "whole strand"}
              </p>
              <p className="saved-view">
                Viewer: {observation.linkedStructure?.id ?? "1EHZ"} · Chain:{" "}
                {observation.chainId ?? "A"} · Linked record:{" "}
                {observation.linkedStructure?.id ?? "none"}
              </p>
              {editing === observation.id ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (await onEdit(observation.id, draft)) {
                      setEditing(null);
                      setAnnouncement("Observation updated.");
                    }
                  }}
                >
                  <label>
                    Edit observation{" "}
                    <textarea
                      value={draft}
                      disabled={busy}
                      maxLength={240}
                      required
                      onChange={(e) => setDraft(e.target.value)}
                    />
                  </label>
                  <button disabled={busy || !draft.trim()}>Save changes</button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setEditing(null)}
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <p className="saved-text">{observation.text}</p>
              )}
              <div className="note-actions">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setDraft(observation.text);
                    setEditing(observation.id);
                  }}
                >
                  Edit
                </button>
                <button type="button" onClick={() => restoreView(observation)}>
                  Restore view
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => removeNote(observation.id)}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="form-feedback" role="status">
        {announcement}
      </p>
    </div>
  );
}
