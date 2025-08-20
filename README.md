# Demo — API Consistency: Idempotency & ETag/If-Match

This project contains small **Express.js servers** that demonstrate best practices for API consistency:

- **Idempotency in `POST /orders`**
- **Optimistic concurrency with `ETag` / `If-Match` in `PUT /users/:id`**

These examples highlight common pitfalls in naive implementations and how to fix them with widely used API design techniques.

---

## Features

### 1. Idempotency in `POST /orders`

- **Naive implementation**: `src/orders-naive.js` — retries create duplicate orders.
- **Fixed implementation**: `src/orders-idempotent.js` — uses `Idempotency-Key` header and response caching to avoid duplicates.

### 2. Optimistic Concurrency Control with `ETag/If-Match`

- **Naive implementation**: `src/users-naive.js` — vulnerable to "lost updates".
- **Fixed implementation**: `src/users-etag.js` — requires `If-Match` header, returns `412 Precondition Failed` when conflicts occur.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or newer recommended)
- [npm](https://www.npmjs.com/)

### Installation

```bash
git clone <this-repo>
cd <this-repo>
npm install
```

---

## Usage

### Naive Orders (POST /orders)

```bash
npm run start:orders:naive
# in another terminal:
curl -X POST http://localhost:3000/orders \
     -H "Content-Type: application/json" \
     -d '{"items":[1,2],"total":100}'
# send the same request again (simulating retry) → different IDs created (duplication)
```

### Idempotent Orders (POST /orders)

```bash
npm run start:orders:idempotent
# first request
curl -X POST http://localhost:3000/orders-idempotent \
     -H "Content-Type: application/json" \
     -H "Idempotency-Key: abc-123" \
     -d '{"items":[1,2],"total":100}'

# retry with SAME key → same response, no duplicate
curl -X POST http://localhost:3000/orders-idempotent \
     -H "Content-Type: application/json" \
     -H "Idempotency-Key: abc-123" \
     -d '{"items":[1,2],"total":100}'
```

### ETag/If-Match (PUT /users/\:id)

```bash
npm run start:users:etag
# fetch current ETag
curl -i http://localhost:3000/users-etag/123

# update with correct If-Match
curl -i -X PUT http://localhost:3000/users-etag/123 \
     -H "Content-Type: application/json" \
     -H 'If-Match: "v1"' \
     -d '{"name":"Ana Silva"}'

# retry with OLD ETag → 412 Precondition Failed
curl -i -X PUT http://localhost:3000/users-etag/123 \
     -H "Content-Type: application/json" \
     -H 'If-Match: "v1"' \
     -d '{"email":"new@example.com"}'
```

---

## Production Considerations

- Replace **in-memory stores** with **Database or Redis**.
- Use **unique indexes** to enforce idempotency.
- Implement **TTL (Time-To-Live) and cleanup** for old idempotency keys.
