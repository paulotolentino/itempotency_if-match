
import express from "express";
const router = express.Router();

const users = { 123: { id: 123, name: "Paulo", email: "paulo@arionkoder.com", version: 1 } };

const etagOf = (u) => `"v${u.version}"`; // Could be a hash of the user data

router.get("/users-etag/:id", (req, res) => {
  const u = users[req.params.id];
  if (!u) return res.status(404).end();
  res.set("ETag", etagOf(u));
  return res.json({ id: u.id, name: u.name, email: u.email });
});

router.put("/users-etag/:id", async (req, res) => {
  const u = users[req.params.id];
  if (!u) return res.status(404).end();

  const ifMatch = req.header("If-Match");
  if (!ifMatch) {
    return res.status(428).json({ error: "Missing If-Match (Precondition Required)" });
  }

  const currentEtag = etagOf(u);
  if (ifMatch !== currentEtag) {
    return res.status(412).json({ error: "Precondition Failed (ETag mismatch)" });
  }

  users[req.params.id] = { ...u, ...req.body, version: u.version + 1 };
  const updated = users[req.params.id];

  res.set("ETag", etagOf(updated));
  console.log("Updated (etag)", updated);
  return res.json({ id: updated.id, name: updated.name, email: updated.email });
});

export default router;
