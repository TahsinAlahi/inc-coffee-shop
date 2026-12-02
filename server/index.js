import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Stripe from "stripe";
import { MongoClient, ObjectId } from "mongodb";

dotenv.config();

function toId(id) {
 if (ObjectId.isValid(id)) {
  return new ObjectId(id);
 } else {
  return id;
 }
}

const paginate = (req) => {
 const page = Math.max(1, parseInt(req.query.page, 10) || 1);
 const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
 return { page, limit, skip: (page - 1) * limit };
};

const verifyToken = async (req, res, next) => {
 try {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
   return res.status(401).json({ error: "Unauthorized" });
  }

  // "Bearer abc123" -> "abc123"
  const token = authHeader.split(" ")[1];
  if (!token) {
   return res.status(401).json({ error: "Unauthorized" });
  }

  const query = { token };
  const session = await sessions.findOne(query);
  if (!session) {
   return res.status(401).json({ error: "Unauthorized" });
  }
  if (session.expiresAt && new Date(session.expiresAt) < new Date()) {
   return res.status(401).json({ error: "Session expired" });
  }

  // session.userId is the id of the user who logged in
  const userId = session.userId;
  if (!ObjectId.isValid(userId)) {
   return res.status(401).json({ error: "Unauthorized" });
  }

  const userQuery = { _id: new ObjectId(userId) };
  const user = await users.findOne(userQuery);
  if (!user) {
   return res.status(401).json({ error: "Unauthorized" });
  }

  req.user = user;
  req.user.id = user._id.toString();
  req.user.role = user.role || "user";
  next();
 } catch (error) {
  console.log(error);
  res.status(500).json({ error: "Internal server error" });
 }
};

const validateOrder = (req, res, next) => {
 const { menuItemId, quantity } = req.body || {};
 if (!menuItemId) {
  return res.status(400).json({ error: "menuItemId required" });
 }
 if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
  return res
   .status(400)
   .json({ error: "quantity must be an integer between 1 and 99" });
 }
 next();
};

const verifyBarista = (req, res, next) => {
 if (req.user.role !== "barista") {
  return res.status(403).json({ error: "Forbidden" });
 }
 next();
};

const verifyAdmin = (req, res, next) => {
 if (req.user.role !== "admin") {
  return res.status(403).json({ error: "Forbidden" });
 }
 next();
};

const validateSuggestion = (req, res, next) => {
 const { name, description, price, image } = req.body || {};
 if (!name || !description || !image) {
  return res
   .status(400)
   .json({ error: "All fields required: name, description, price, image" });
 }
 if (!Number.isInteger(price) || price <= 0) {
  return res
   .status(400)
   .json({ error: "price must be a positive integer (cents)" });
 }
 next();
};

const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

const stripe = process.env.STRIPE_SECRET_KEY
 ? new Stripe(process.env.STRIPE_SECRET_KEY)
 : null;

const ROLES = ["user", "barista", "admin"];
const ORDER_STATUSES = ["pending", "finished", "delivered", "cancelled"];
const SUGGESTION_STATUSES = ["pending", "approved", "rejected"];

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db(process.env.DB_NAME);

const users = db.collection("users");
const sessions = db.collection("sessions");
const menuItems = db.collection("menu_items");
const orders = db.collection("orders");
const payments = db.collection("payments");
const suggestions = db.collection("barista_suggestions");

app.use(cors({ origin: FRONTEND_URL, credentials: true }));

// checking if the api is running
app.get("/api/health", (req, res) => res.json({ ok: true }));

app.get("/api/menu", async (req, res) => {
 try {
  const filter = { approved: true };
  const items = await menuItems.find(filter).sort({ createdAt: -1 }).toArray();
  res.json(items);
 } catch (error) {
  console.log(error);
  res.status(500).json({ error: "Internal server Error" });
 }
});

app.get("/api/menu/:id", async (req, res) => {
 try {
  const id = toId(req.params.id);
  const item = await menuItems.findOne({ _id: id, approved: true });
  if (!item) return res.status(404).json({ error: "Menu not found" });
  res.json(item);
 } catch (error) {
  console.log(error);
  res.status(500).json({ error: "Internal server Error" });
 }
});

app.post("/api/orders", verifyToken, validateOrder, async (req, res) => {
 try {
  const { menuItemId, quantity } = req.body;
  const oid = toId(menuItemId);
  if (!oid) return res.status(400).json({ error: "Invalid menuItemId" });

  const menuItem = await menuItems.findOne({ _id: oid, approved: true });
  if (!menuItem) {
   return res
    .status(404)
    .json({ error: "Menu item not found or not approved" });
  }

  const now = new Date();
  const order = {
   userId: new ObjectId(req.user.id),
   baristaId: menuItem.baristaId,
   menuItemId: menuItem._id,
   name: menuItem.name,
   price: menuItem.price,
   quantity,
   total: menuItem.price * quantity,
   status: "pending",
   paymentStatus: "unpaid",
   createdAt: now,
   updatedAt: now,
  };
  const result = await orders.insertOne(order);
  res.status(201).json({ ...order, _id: result.insertedId });
 } catch (error) {
  console.log(error);
  res.status(500).json({ error: "Internal server error" });
 }
});

app.get("/api/orders/me/:id", verifyToken, async (req, res) => {
 try {
  const oid = toId(req.params.id);
  const order = oid
   ? await orders.findOne({ _id: oid, userId: new ObjectId(req.user.id) })
   : null;
  if (!order) return res.status(404).json({ error: "Order not found" });
  res.json(order);
 } catch (error) {
  console.log(error);
  res.status(500).json({ error: "Internal server error" });
 }
});

app.get("/api/orders/me", verifyToken, async (req, res) => {
 try {
  const { skip, limit } = paginate(req);
  const items = await orders
   .find({ userId: new ObjectId(req.user.id) })
   .sort({ createdAt: -1 })
   .skip(skip)
   .limit(limit)
   .toArray();
  res.json(items);
 } catch (error) {
  console.log(error);
  res.status(500).json({ error: "Internal server error" });
 }
});

app.get(
 "/api/orders/barista/me",
 verifyToken,
 verifyBarista,
 async (req, res) => {
  try {
   const filter = { baristaId: new ObjectId(req.user.id) };
   if (req.query.status) {
    if (!ORDER_STATUSES.includes(req.query.status)) {
     return res.status(400).json({ error: "Invalid status filter" });
    }
    filter.status = req.query.status;
   }
   const { skip, limit } = paginate(req);
   const items = await orders
    .find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();
   res.json(items);
  } catch (error) {
   console.log(error);
   res.status(500).json({ error: "Internal server error" });
  }
 },
);

app.patch(
 "/api/orders/:id/status",
 verifyToken,
 verifyBarista,
 async (req, res) => {
  try {
   const oid = toId(req.params.id);
   const { status } = req.body || {};
   if (!oid) return res.status(400).json({ error: "Invalid id" });
   if (!["finished", "delivered"].includes(status)) {
    return res
     .status(400)
     .json({ error: "status must be finished or delivered" });
   }

   const order = await orders.findOne({
    _id: oid,
    baristaId: new ObjectId(req.user.id),
   });
   if (!order) return res.status(404).json({ error: "Order not found" });

   const now = new Date();
   const set = { status, updatedAt: now };
   if (status === "finished") {
    if (order.status !== "pending") {
     return res
      .status(409)
      .json({ error: "Only pending orders can be finished" });
    }
    set.finishedAt = now;
   } else {
    if (order.status !== "finished") {
     return res
      .status(409)
      .json({ error: "Only finished orders can be delivered" });
    }
    if (order.paymentStatus !== "paid") {
     return res
      .status(409)
      .json({ error: "Order must be paid before delivery" });
    }
    set.deliveredAt = now;
   }

   // Status is part of the filter to reject concurrent/duplicate transitions.
   const updated = await orders.findOneAndUpdate(
    { _id: oid, baristaId: new ObjectId(req.user.id), status: order.status },
    { $set: set },
    { returnDocument: "after" },
   );
   if (!updated)
    return res.status(409).json({ error: "Order status changed, retry" });
   res.json(updated);
  } catch (error) {
   console.log(error);
   res.status(500).json({ error: "Internal server error" });
  }
 },
);

app.get(
 "/api/orders/barista/me",
 verifyToken,
 verifyBarista,
 async (req, res) => {
  try {
   const filter = { baristaId: new ObjectId(req.user.id) };
   if (req.query.status) {
    if (!ORDER_STATUSES.includes(req.query.status)) {
     return res.status(400).json({ error: "Invalid status filter" });
    }
    filter.status = req.query.status;
   }
   const { skip, limit } = paginate(req);
   const items = await orders
    .find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();
   res.json(items);
  } catch (error) {
   console.log(error);
   res.status(500).json({ error: "Internal server error" });
  }
 },
);

app.post("/api/payments/create-checkout", verifyToken, async (req, res) => {
 try {
  if (!stripe) return res.status(503).json({ error: "Stripe not configured" });

  const oid = toId(req.body?.orderId);
  if (!oid) return res.status(400).json({ error: "orderId required" });

  const order = await orders.findOne({
   _id: oid,
   userId: new ObjectId(req.user.id),
  });
  if (!order) return res.status(404).json({ error: "Order not found" });
  if (order.status !== "finished") {
   return res.status(400).json({ error: "Order is not ready for payment" });
  }
  if (order.paymentStatus === "paid") {
   return res.status(400).json({ error: "Order is already paid" });
  }

  if (order.stripeSessionId) {
   const existing = await stripe.checkout.sessions
    .retrieve(order.stripeSessionId)
    .catch(() => null);

   if (existing?.status === "open") {
    return res.json({ sessionId: existing.id, url: existing.url });
   }
  }

  const session = await stripe.checkout.sessions.create({
   payment_method_types: ["card"],
   line_items: [
    {
     price_data: {
      currency: "usd",
      product_data: { name: `${order.name} x${order.quantity}` },
      unit_amount: order.price,
     },
     quantity: order.quantity,
    },
   ],
   mode: "payment",
   success_url: `${FRONTEND_URL}/orders/${order._id}?payment=success`,
   cancel_url: `${FRONTEND_URL}/orders/${order._id}?payment=cancelled`,
   metadata: { orderId: order._id.toString() },
  });

  await payments.insertOne({
   orderId: order._id,
   userId: order.userId,
   baristaId: order.baristaId,
   amount: order.total,
   stripeSessionId: session.id,
   status: "pending",
   createdAt: new Date(),
  });
  await orders.updateOne(
   { _id: order._id },
   { $set: { stripeSessionId: session.id, updatedAt: new Date() } },
  );

  res.json({ sessionId: session.id, url: session.url });
 } catch (error) {
  console.log(error);
  res.status(500).json({ error: "Internal server error" });
 }
});

app.get("/api/payments/session/:sessionId", verifyToken, async (req, res) => {
 try {
  if (!stripe) return res.status(503).json({ error: "Stripe not configured" });

  const payment = await payments.findOne({
   stripeSessionId: req.params.sessionId,
  });
  if (!payment || payment.userId.toString() !== req.user.id) {
   return res.status(404).json({ error: "Payment not found" });
  }

  const session = await stripe.checkout.sessions.retrieve(
   payment.stripeSessionId,
  );

  // Fallback for when the webhook was not delivered (e.g. local dev without ngrok).
  if (session.payment_status === "paid" && payment.status !== "succeeded") {
   await markPaid(session);
   payment.status = "succeeded";
  }

  const order = await orders.findOne({ _id: payment.orderId });
  res.json({
   sessionStatus: session.status,
   paymentStatus: session.payment_status,
   recordStatus: payment.status,
   orderPaymentStatus: order?.paymentStatus || null,
  });
 } catch (error) {
  console.log(error);
  res.status(500).json({ error: "Internal server error" });
 }
});

app.post(
 "/api/menu/suggestions",
 verifyToken,
 verifyBarista,
 validateSuggestion,
 async (req, res) => {
  try {
   const { name, description, price, image } = req.body;
   const now = new Date();
   const result = await suggestions.insertOne({
    baristaId: new ObjectId(req.user.id),
    name,
    description,
    price,
    image,
    status: "pending",
    createdAt: now,
    updatedAt: now,
   });
   res.status(201).json({ _id: result.insertedId, status: "pending" });
  } catch (error) {
   console.log(error);
   res.status(500).json({ error: "Internal server error" });
  }
 },
);

app.get(
 "/api/menu/suggestions/me",
 verifyToken,
 verifyBarista,
 async (req, res) => {
  try {
   const items = await suggestions
    .find({ baristaId: new ObjectId(req.user.id) })
    .sort({ createdAt: -1 })
    .toArray();
   res.json(items);
  } catch (error) {
   console.log(error);
   res.status(500).json({ error: "Internal server error" });
  }
 },
);

app.get(
 "/api/admin/menu/suggestions",
 verifyToken,
 verifyAdmin,
 async (req, res) => {
  try {
   const status = req.query.status || "pending";
   if (!SUGGESTION_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Invalid status filter" });
   }
   const items = await suggestions
    .find({ status })
    .sort({ createdAt: 1 })
    .toArray();
   res.json(items);
  } catch (error) {
   console.log(error);
   res.status(500).json({ error: "Internal server error" });
  }
 },
);

app.patch(
 "/api/menu/suggestions/:id",
 verifyToken,
 verifyAdmin,
 async (req, res) => {
  try {
   const oid = toId(req.params.id);
   const { status } = req.body || {};
   if (!oid) return res.status(400).json({ error: "Invalid id" });
   if (!SUGGESTION_STATUSES.includes(status)) {
    return res
     .status(400)
     .json({ error: "status must be approved or rejected" });
   }

   // Atomically claim the pending suggestion so double-approval cannot duplicate menu items.
   const suggestion = await suggestions.findOneAndUpdate(
    { _id: oid, status: "pending" },
    { $set: { status, updatedAt: new Date() } },
    { returnDocument: "after" },
   );
   if (!suggestion) {
    return res
     .status(409)
     .json({ error: "Suggestion not found or already reviewed" });
   }

   if (status === "approved") {
    const now = new Date();
    await menuItems.insertOne({
     name: suggestion.name,
     description: suggestion.description,
     price: suggestion.price,
     image: suggestion.image,
     baristaId: suggestion.baristaId,
     approved: true,
     createdAt: now,
     updatedAt: now,
    });
   }
   res.json(suggestion);
  } catch (error) {
   console.log(error);
   res.status(500).json({ error: "Internal server error" });
  }
 },
);

app.get("/api/admin/users", verifyToken, verifyAdmin, async (req, res) => {
 try {
  const filter = {};
  const { page, limit, skip } = paginate(req);
  const items = await users
   .find(filter, {
    projection: { email: 1, name: 1, role: 1, avatar: 1, createdAt: 1 },
   })
   .sort({ createdAt: -1 })
   .skip(skip)
   .limit(limit)
   .toArray();
  const total = await users.countDocuments(filter);
  res.json({ users: items, total, page, limit });
 } catch (error) {
  console.log(error);
  res.status(500).json({ error: "Internal server error" });
 }
});

app.patch(
 "/api/admin/users/:id/role",
 verifyToken,
 verifyAdmin,
 async (req, res) => {
  try {
   const oid = toId(req.params.id);
   const { role } = req.body || {};
   if (!oid) return res.status(400).json({ error: "Invalid id" });
   if (!ROLES.includes(role)) {
    return res
     .status(400)
     .json({ error: `role must be one of: ${ROLES.join(", ")}` });
   }

   const target = await users.findOne({ _id: oid });
   if (!target) return res.status(404).json({ error: "User not found" });

   // Never leave the platform without an admin.
   if (target.role === "admin" && role !== "admin") {
    if ((await users.countDocuments({ role: "admin" })) <= 1) {
     return res.status(409).json({ error: "Cannot change the last admin" });
    }
   }

   await users.updateOne(
    { _id: oid },
    { $set: { role, updatedAt: new Date() } },
   );
   res.json({ _id: oid, role });
  } catch (error) {
   console.log(error);
   res.status(500).json({ error: "Internal server error" });
  }
 },
);

app.delete(
 "/api/admin/users/:id",
 verifyToken,
 verifyAdmin,
 async (req, res) => {
  try {
   const oid = toId(req.params.id);
   if (!oid) return res.status(400).json({ error: "Invalid id" });
   if (oid.toString() === req.user.id) {
    return res.status(409).json({ error: "Cannot delete your own account" });
   }

   const target = await users.findOne({ _id: oid });
   if (!target) return res.status(404).json({ error: "User not found" });
   if (
    target.role === "admin" &&
    (await users.countDocuments({ role: "admin" })) <= 1
   ) {
    return res.status(409).json({ error: "Cannot delete the last admin" });
   }

   // Orders/menu items stay: they hold denormalized data and history.
   await users.deleteOne({ _id: oid });
   await sessions.deleteMany({ userId: oid });
   res.json({ deleted: true });
  } catch (error) {
   console.log(error);
   res.status(500).json({ error: "Internal server error" });
  }
 },
);

const server = app.listen(PORT, () => {
 console.log(`API listening on http://localhost:${PORT}`);
});

const shutdown = async () => {
 server.close();
 await client.close();
 process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
