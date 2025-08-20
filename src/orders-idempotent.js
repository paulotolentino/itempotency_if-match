
import express from "express";
import crypto from "crypto";
const router = express.Router();

let orders = [];
let nextId = 1;

// Idempotency store, in memory
const idemStore = new Map(); // key -> { status, response, requestHash }

const hashBody = (body) =>
  crypto.createHash("sha256").update(JSON.stringify(body)).digest("hex");

router.get("/orders-idempotent", (req, res) => {
  res.json(orders);
});

router.post("/orders-idempotent", async (req, res) => {
  const idemKey = req.header("Idempotency-Key");
  if (!idemKey) return res.status(400).json({ error: "Missing Idempotency-Key" });

  const requestHash = hashBody(req.body);
  const existing = idemStore.get(idemKey);

  if (existing?.status === "succeeded") {
    if (existing.requestHash !== requestHash) {
      return res.status(422).json({ error: "Same Idempotency-Key, different payload" });
    }
    console.log("Idempotent HIT for key:", idemKey);
    return res.status(existing.response.status).json(existing.response.body);
  }

  if (existing?.status === "in_progress") {
    res.set("Retry-After", "2");
    return res.status(409).json({ error: "Processing in progress. Retry later." });
  }

  idemStore.set(idemKey, { status: "in_progress", requestHash });

  try {
    const order = { id: nextId++, items: req.body.items, total: req.body.total };
    orders.push(order);

    const response = { status: 201, body: order };
    idemStore.set(idemKey, { status: "succeeded", response, requestHash });

    console.log("Created ORDER (idempotent owner)", order, "key:", idemKey);
    return res.status(201).json(order);
  } catch (e) {
    idemStore.set(idemKey, { status: "failed", requestHash });
    return res.status(500).json({ error: "Could not create order" });
  }
});

export default router;
