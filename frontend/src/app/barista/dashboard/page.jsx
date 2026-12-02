/**
 * Barista overview (/barista/dashboard) — client component.
 *
 * Functionality to implement:
 * 1. State `stats` (null = loading).
 * 2. useEffect: api.stats.barista().then(setStats), toast.error on failure.
 *    This hits GET /api/stats/barista/me.
 * 3. Loading -> a grid of four Skeletons.
 * 4. Loaded -> StatCards for totalOrders, pendingOrders, totalEarnings,
 *    thisMonthEarnings, finishedOrders, deliveredOrders, averageOrderValue.
 *    Money values go through the money() helper (cents -> $).
 *
 * Access control is handled by app/barista/layout.jsx (requireRole "barista").
 */
export default function BaristaDashboardPage() {
  // TODO: students implement
  return null;
}
