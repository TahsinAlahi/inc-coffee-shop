"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { getBaristaOrders, updateOrderStatus } from "@/lib/api";
import { formatDate, money } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
export default function BaristaOrdersPage() {
 const [status, setStatus] = useState("");
 const [orders, setOrders] = useState(null);
 const [busyId, setBusyId] = useState(null);
 const [loading, setLoading] = useState(false);

 useEffect(() => {
  async function getData() {
   setLoading(true);
   setOrders(await getBaristaOrders(status || undefined));
  }

  getData();
  setLoading(false);
 }, [loading]);

 async function setOrderStatus(id, next) {
  setBusyId(id);
  try {
   await updateOrderStatus(id, next);
   setOrders(await getBaristaOrders(status || undefined));
   toast.success(
    next === "finished" ? "Marked as finished" : "Marked as delivered",
   );
  } catch (error) {
   toast.error(error instanceof Error ? error.message : "Update failed");
  } finally {
   setBusyId(null);
  }
 }
 return (
  <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-10">
   <PageHeader
    title="Assigned orders"
    description="Make the coffee, then mark orders finished and delivered."
    action={
     <select
      value={status}
      onChange={(e) => setStatus(e.target.value)}
      className="h-9 rounded-lg border bg-background px-3 text-sm"
     >
      <option value="">All statuses</option>
      <option value="pending">Pending</option>
      <option value="finished">Finished</option>
      <option value="delivered">Delivered</option>
      <option value="cancelled">Cancelled</option>
     </select>
    }
   />

   {!orders ? (
    <div className="space-y-3">
     <Skeleton className="h-24 w-full" />
     <Skeleton className="h-24 w-full" />
    </div>
   ) : orders.length === 0 ? (
    <Card>
     <CardContent className="py-16 text-center text-muted-foreground">
      No orders here yet.
     </CardContent>
    </Card>
   ) : (
    <div className="space-y-3">
     {orders.map((order) => (
      <Card key={order._id}>
       <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <div>
         <p className="font-semibold">
          {order.name} × {order.quantity}
         </p>
         <p className="text-sm text-muted-foreground">
          {formatDate(order.createdAt)} · {money(order.total)}
         </p>
        </div>
        <div className="flex items-center gap-3">
         <StatusBadge status={order.status} />
         <StatusBadge status={order.paymentStatus} />
         {order.status === "pending" && (
          <Button
           size="sm"
           disabled={busyId === order._id}
           onClick={() => setOrderStatus(order._id, "finished")}
          >
           Mark finished
          </Button>
         )}
         {order.status === "finished" && (
          <Button
           size="sm"
           disabled={order.paymentStatus !== "paid" || busyId === order._id}
           onClick={() => setOrderStatus(order._id, "delivered")}
          >
           {order.paymentStatus === "paid"
            ? "Mark delivered"
            : "Awaiting payment"}
          </Button>
         )}
        </div>
       </CardContent>
      </Card>
     ))}
    </div>
   )}
  </div>
 );
}
