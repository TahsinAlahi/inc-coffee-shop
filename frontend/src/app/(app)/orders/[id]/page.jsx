"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";

import {
 cancelOrder,
 createCheckout,
 getMyOrder,
 verifyPayment,
} from "@/lib/api";
import { formatDate, money } from "@/lib/format";

import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function OrderDetailPage() {
 const { id } = useParams();

 const [order, setOrder] = useState(null);
 const [error, setError] = useState(null);
 const [busy, setBusy] = useState(false);

 async function loadOrder() {
  const fresh = await getMyOrder(id);
  setOrder(fresh);
  return fresh;
 }

 useEffect(() => {
  async function fetchOrder() {
   try {
    const fresh = await getMyOrder(id);
    setOrder(fresh);

    const params = new URLSearchParams(window.location.search);

    if (params.get("payment") === "success" && fresh.stripeSessionId) {
     await verifyPayment(fresh.stripeSessionId);

     window.history.replaceState(null, "", `/orders/${id}`);

     await loadOrder();
     toast.success("Payment confirmed");
    }
   } catch (err) {
    setError(err instanceof Error ? err.message : "Failed");
   }
  }

  fetchOrder();
 }, [id]);

 async function cancel() {
  setBusy(true);

  try {
   await cancelOrder(id);
   await loadOrder();
   toast.success("Order cancelled");
  } catch (err) {
   toast.error(err instanceof Error ? err.message : "Failed to cancel");
  } finally {
   setBusy(false);
  }
 }

 async function pay() {
  if (!order) return;

  setBusy(true);

  try {
   const { url } = await createCheckout(order._id);
   window.location.href = url;
  } catch (err) {
   toast.error(err instanceof Error ? err.message : "Payment failed");
   setBusy(false);
  }
 }

 if (error) {
  return (
   <div className="mx-auto w-full max-w-2xl px-4 py-10">
    <p className="text-muted-foreground">{error}</p>
    <Link href="/dashboard" className="mt-4 inline-block underline">
     Back to orders
    </Link>
   </div>
  );
 }

 if (!order) {
  return (
   <div className="mx-auto w-full max-w-2xl space-y-4 px-4 py-10">
    <Skeleton className="h-8 w-40" />
    <Skeleton className="h-64 w-full" />
   </div>
  );
 }

 const canPay = order.status === "finished" && order.paymentStatus === "unpaid";

 return (
  <div className="mx-auto w-full max-w-2xl space-y-6 px-4 py-10">
   <Link
    href="/dashboard"
    className="text-sm text-muted-foreground underline underline-offset-4"
   >
    ← Back to orders
   </Link>

   <Card>
    <CardHeader className="flex-row items-center justify-between">
     <CardTitle className="text-xl">
      {order.name} × {order.quantity}
     </CardTitle>

     <div className="flex gap-2">
      <StatusBadge status={order.status} />
      <StatusBadge status={order.paymentStatus} />
     </div>
    </CardHeader>

    <CardContent className="space-y-3">
     <Row label="Order total" value={money(order.total)} />
     <Row label="Unit price" value={money(order.price)} />
     <Row label="Placed" value={formatDate(order.createdAt)} />

     {order.finishedAt && (
      <Row label="Finished" value={formatDate(order.finishedAt)} />
     )}

     {order.deliveredAt && (
      <Row label="Delivered" value={formatDate(order.deliveredAt)} />
     )}

     <div className="flex flex-wrap gap-3 pt-2">
      {canPay && (
       <Button onClick={pay} disabled={busy}>
        Pay {money(order.total)}
       </Button>
      )}

      {order.status === "pending" && (
       <Button variant="outline" onClick={cancel} disabled={busy}>
        Cancel order
       </Button>
      )}
     </div>

     {order.status === "pending" && (
      <p className="text-sm text-muted-foreground">
       Your barista is preparing this order.
      </p>
     )}

     {canPay && (
      <p className="text-sm text-muted-foreground">
       Your coffee is ready — pay now so the barista can hand it over.
      </p>
     )}
    </CardContent>
   </Card>
  </div>
 );
}

function Row({ label, value }) {
 return (
  <div className="flex items-center justify-between border-b py-2 last:border-0">
   <span className="text-sm text-muted-foreground">{label}</span>
   <span className="text-sm font-medium">{value}</span>
  </div>
 );
}
