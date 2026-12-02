import { Router } from "express";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types.ts";
import { HttpError } from "./errors.ts";

type Insert = Database["public"]["Tables"]["observations"]["Insert"];
type Edit = Pick<Insert, "note">;
let client: SupabaseClient<Database>;
function db() {
  const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
  if (!url || !key) throw new Error("Database not configured");
  client ??= createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client.from("observations");
}
function bad(message: string): never {
  throw new HttpError(400, message);
}
function object(value: unknown, fields: string[]): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    bad("Send a JSON object.");
  for (const key of Object.keys(value))
    if (!fields.includes(key)) bad("Unknown field: " + key);
  return value as Record<string, unknown>;
}
function text(value: unknown, name: string, max: number) {
  if (
    typeof value !== "string" ||
    !value.trim() ||
    !value.isWellFormed() ||
    value.includes("\0") ||
    [...value.trim()].length > max
  )
    bad(name + " must contain 1 to " + max + " characters.");
  return value.trim();
}
function pdb(value: unknown) {
  const code = text(value, "pdb_code", 4).toUpperCase();
  if (!/^[1-9][A-Z0-9]{3}$/.test(code)) bad("Use a PDB code such as 1EHZ.");
  return code;
}
function createBody(body: unknown): Insert {
  const b = object(body, [
    "pdb_code",
    "chain_id",
    "rotation",
    "highlighted",
    "note",
  ]);
  if (
    typeof b.rotation !== "number" ||
    !Number.isInteger(b.rotation) ||
    Math.abs(b.rotation) > 180
  )
    bad("rotation must be a whole number from -180 to 180.");
  if (typeof b.highlighted !== "boolean")
    bad("highlighted must be true or false.");
  return {
    pdb_code: pdb(b.pdb_code),
    chain_id: text(b.chain_id, "chain_id", 32),
    rotation: b.rotation,
    highlighted: b.highlighted,
    note: text(b.note, "note", 240),
  };
}
function found<T>(data: T | null, error: unknown): T {
  if (error) throw error;
  if (!data) throw new HttpError(404, "Observation not found.");
  return data;
}

export const observations = Router();
observations.param("id", (_req, _res, next, id: string) => {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id))
    return next(new HttpError(400, "Use a UUID for id."));
  next();
});
observations.get("/", async (req, res) => {
  const filter = req.query.pdb === undefined ? null : pdb(req.query.pdb);
  let query = db()
    .select("*")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });
  if (filter) query = query.eq("pdb_code", filter);
  const { data, error } = await query;
  if (error) throw error;
  res.json(data);
});
observations.get("/:id", async (req, res) => {
  const { data, error } = await db()
    .select("*")
    .eq("id", req.params.id)
    .maybeSingle();
  res.json(found(data, error));
});
observations.post("/", async (req, res) => {
  const record = createBody(req.body);
  const { data, error } = await db().insert(record).select("*").single();
  if (error) throw error;
  res
    .location("/api/observations/" + data.id)
    .status(201)
    .json(data);
});
observations.patch("/:id", async (req, res) => {
  const body = object(req.body, ["note"]);
  const edit: Edit = { note: text(body.note, "note", 240) };
  const { data, error } = await db()
    .update(edit)
    .eq("id", req.params.id)
    .select("*")
    .maybeSingle();
  res.json(found(data, error));
});
observations.delete("/:id", async (req, res) => {
  const { data, error } = await db()
    .delete()
    .eq("id", req.params.id)
    .select("id")
    .maybeSingle();
  res.json(found(data, error));
});
