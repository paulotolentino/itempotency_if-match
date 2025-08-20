
import express from "express";
const router = express.Router();

const users = { 123: { id: 123, name: "Paulo", email: "paulo@arionkoder.com" } };

router.get("/users/:id", (req, res) => {
  const u = users[req.params.id];
  if (!u) return res.status(404).end();
  return res.json(u); // without ETag
});

router.put("/users/:id", async (req, res) => {
  const u = users[req.params.id];
  if (!u) return res.status(404).end();
  users[req.params.id] = { ...u, ...req.body }; // last PUT wins
  console.log("Updated (naive)", users[req.params.id]);
  return res.json(users[req.params.id]);
});

export default router;
