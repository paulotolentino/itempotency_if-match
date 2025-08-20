
import express from "express";
const router = express.Router();

const orders = []; // mock DB
let nextId = 1;

router.get("/orders", (req, res) => {
  res.json(orders);
});

router.post("/orders", (req, res) => {
  const order = { id: nextId++, items: req.body.items, total: req.body.total };
  orders.push(order);
  console.log("Created ORDER", order);
  return res.status(201).json(order);
});

export default router;
