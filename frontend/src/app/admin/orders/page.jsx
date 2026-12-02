/**
 * Admin orders (/admin/orders) — client component, table view.
 *
 * Functionality to implement:
 * 1. Constants: STATUSES = ["pending", "finished", "delivered", "cancelled"].
 * 2. State: orders (null = loading), status filter, paymentStatus filter,
 *    total count, busyId.
 * 3. load() = useCallback: api.admin.orders({ status, paymentStatus }) returns
 *    { orders, total }; store both. useEffect depends on [load].
 * 4. update(id, data): api.admin.updateOrder(id, data), reload, toast.
 * 5. PageHeader description shows the total, with two <select> filters in the
 *    `action` slot.
 * 6. Table columns: Item ("name × quantity"), Total (money), Placed
 *    (formatDate), Status <select>, Payment <select> (unpaid/paid).
 *    Changing a select calls update(order._id, { status }) or
 *    { paymentStatus }; selects are disabled while that row is busy.
 * 7. Empty result renders one full-width "No orders found." row.
 */
export default function AdminOrdersPage() {
  // TODO: students implement
  return null;
}
