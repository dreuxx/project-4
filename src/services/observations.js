const base = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
export async function requestNotes(path = "", options = {}) {
  const response = await fetch(base + "/api/observations" + path, {
    ...options,
    headers: options.body ? { "Content-Type": "application/json" } : {},
  });
  if (!response.headers.get("content-type")?.includes("application/json"))
    throw new Error("The notebook API did not return JSON. Check its address.");
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "The request failed.");
  return data;
}
export function viewNote(row) {
  return {
    id: row.id,
    text: row.note,
    linkedStructure: { id: row.pdb_code, title: row.pdb_code },
    chainId: row.chain_id,
    rotation: row.rotation,
    highlighted: row.highlighted,
  };
}
