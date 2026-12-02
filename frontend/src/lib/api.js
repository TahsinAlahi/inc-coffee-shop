import { authClient } from "./auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export class ApiError extends Error {
 constructor(message, status) {
  super(message);
  this.status = status;
 }
}

async function getHeaders() {
 const { data } = await authClient.getSession();

 return {
  "Content-Type": "application/json",
  ...(data?.session?.token && {
   Authorization: `Bearer ${data.session.token}`,
  }),
 };
}

// MENU
export async function getMenu() {
 const res = await fetch(`${API_BASE}/api/menu`);
 return res.json();
}

export async function getMenuItem(id) {
 const res = await fetch(`${API_BASE}/api/menu/${id}`);
 return res.json();
}

// SUGGESTIONS
export async function createSuggestion(data) {
 const res = await fetch(`${API_BASE}/api/menu/suggestions`, {
  method: "POST",
  headers: await getHeaders(),
  body: JSON.stringify(data),
 });

 return res.json();
}

export async function getMySuggestions() {
 const res = await fetch(`${API_BASE}/api/menu/suggestions/me`, {
  headers: await getHeaders(),
 });

 return res.json();
}

// ORDERS
export async function createOrder(data) {
 console.log(data);
 const res = await fetch(`${API_BASE}/api/orders`, {
  method: "POST",
  headers: await getHeaders(),
  body: JSON.stringify(data),
 });

 return res.json();
}

export async function getMyOrders() {
 const res = await fetch(`${API_BASE}/api/orders/me`, {
  headers: await getHeaders(),
 });

 return res.json();
}

export async function getMyOrder(id) {
 const res = await fetch(`${API_BASE}/api/orders/me/${id}`, {
  headers: await getHeaders(),
 });

 return res.json();
}

export async function getBaristaOrders(status) {
 const res = await fetch(
  `${API_BASE}/api/orders/barista/me${status ? `?status=${status}` : ""}`,
  { headers: await getHeaders() },
 );

 return res.json();
}

export async function updateOrderStatus(id, status) {
 const res = await fetch(`${API_BASE}/api/orders/${id}/status`, {
  method: "PATCH",
  headers: await getHeaders(),
  body: JSON.stringify({ status }),
 });

 return res.json();
}

export async function cancelOrder(id) {
 const res = await fetch(`${API_BASE}/api/orders/${id}`, {
  method: "DELETE",
  headers: await getHeaders(),
 });

 return res.status === 204 ? undefined : res.json();
}

// PAYMENTS
export async function createCheckout(orderId) {
 const res = await fetch(`${API_BASE}/api/payments/create-checkout`, {
  method: "POST",
  headers: await getHeaders(),
  body: JSON.stringify({ orderId }),
 });

 return res.json();
}

export async function verifyPayment(sessionId) {
 const res = await fetch(`${API_BASE}/api/payments/session/${sessionId}`, {
  headers: await getHeaders(),
 });

 return res.json();
}

// STATS
export async function getBaristaStats() {
 const res = await fetch(`${API_BASE}/api/stats/barista/me`, {
  headers: await getHeaders(),
 });

 return res.json();
}

export async function getAdminStats() {
 const res = await fetch(`${API_BASE}/api/stats/admin`, {
  headers: await getHeaders(),
 });

 return res.json();
}

// ADMIN USERS
export async function getAdminUsers(params = {}) {
 const qs = new URLSearchParams(params);

 const res = await fetch(`${API_BASE}/api/admin/users?${qs}`, {
  headers: await getHeaders(),
 });

 return res.json();
}

export async function updateUserRole(id, role) {
 const res = await fetch(`${API_BASE}/api/admin/users/${id}/role`, {
  method: "PATCH",
  headers: await getHeaders(),
  body: JSON.stringify({ role }),
 });

 return res.json();
}

export async function deleteUser(id) {
 const res = await fetch(`${API_BASE}/api/admin/users/${id}`, {
  method: "DELETE",
  headers: await getHeaders(),
 });

 return res.status === 204 ? undefined : res.json();
}

// ADMIN ORDERS
export async function getAdminOrders(params = {}) {
 const qs = new URLSearchParams(params);

 const res = await fetch(`${API_BASE}/api/admin/orders?${qs}`, {
  headers: await getHeaders(),
 });

 return res.json();
}

export async function updateAdminOrder(id, data) {
 const res = await fetch(`${API_BASE}/api/admin/orders/${id}`, {
  method: "PATCH",
  headers: await getHeaders(),
  body: JSON.stringify(data),
 });

 return res.json();
}

// ADMIN SUGGESTIONS
export async function getAdminSuggestions(status = "pending") {
 const res = await fetch(
  `${API_BASE}/api/admin/menu/suggestions?status=${status}`,
  { headers: await getHeaders() },
 );

 return res.json();
}

export async function reviewSuggestion(id, status) {
 const res = await fetch(`${API_BASE}/api/menu/suggestions/${id}`, {
  method: "PATCH",
  headers: await getHeaders(),
  body: JSON.stringify({ status }),
 });

 return res.json();
}
