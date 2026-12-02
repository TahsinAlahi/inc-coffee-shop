/**
 * Admin overview (/admin/dashboard) — client component.
 *
 * Functionality to implement:
 * 1. State `stats` (null = loading).
 * 2. useEffect: api.stats.admin().then(setStats), toast.error on failure.
 *    Hits GET /api/stats/admin.
 * 3. While loading show Skeletons.
 * 4. StatCards: totalUsers, totalBaristas, totalOrders, totalRevenue (money),
 *    pendingSuggestions, ordersByStatus.pending.
 * 5. "Orders by status" Card: map Object.entries(stats.ordersByStatus) into
 *    label/count rows.
 * 6. "Revenue by month" Card: map stats.revenueByMonth ({ month, amount })
 *    with money(amount); empty message when the array is empty.
 * 7. "Top baristas" Card: map stats.topBaristas ({ baristaId, name, orders,
 *    earnings }) showing "N orders · $X".
 *
 * Access control is handled by app/admin/layout.jsx (requireRole "admin").
 */
export default function AdminDashboardPage() {
  // TODO: students implement
  return null;
}
