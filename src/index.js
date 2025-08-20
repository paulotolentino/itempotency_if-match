import express from "express";
import ordersIdempotent from "./orders-idempotent.js";
import ordersNaive from "./orders-naive.js";
import usersEtag from "./users-etag.js";
import usersNaive from "./users-naive.js";

const app = express();
app.use(express.json());

app.use(ordersIdempotent);
app.use(ordersNaive);
app.use(usersEtag);
app.use(usersNaive);

app.listen(3000, () => console.log("orders-idempotent on http://localhost:3000"));