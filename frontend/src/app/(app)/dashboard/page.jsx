"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { getMyOrders } from "@/lib/api";
import { formatDate, money } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
export default function DashboardPage() {
 const [orders, setOrders] = useState(null);
 useEffect(() => {
  getMyOrders()
   .then(setOrders)
   .catch((error) => toast.error(error.message));
 }, []);
 return (
  <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10">
   <PageHeader
    title="My orders"
    description="Track your coffees and pay when they are ready."
   />

   {!orders ? (
    <div className="space-y-3">
     <Skeleton className="h-24 w-full" />
     <Skeleton className="h-24 w-full" />
    </div>
   ) : orders.length === 0 ? (
    <Card>
     <CardContent className="py-16 text-center text-muted-foreground">
      No orders yet.{" "}
      <Link href="/menu" className="text-foreground underline">
       Browse the menu
      </Link>
      .
     </CardContent>
    </Card>
   ) : (
    <div className="space-y-3">
     {orders.map((order) => (
      <Link key={order._id} href={`/orders/${order._id}`}>
       <Card className="transition-shadow hover:shadow-md">
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
         <div>
          <p className="font-semibold">
           {order.name} × {order.quantity}
          </p>
          <p className="text-sm text-muted-foreground">
           {formatDate(order.createdAt)}
          </p>
         </div>
         <div className="flex items-center gap-3">
          <span className="font-medium">{money(order.total)}</span>
          <StatusBadge status={order.status} />
          <StatusBadge status={order.paymentStatus} />
         </div>
        </CardContent>
       </Card>
      </Link>
     ))}
    </div>
   )}
  </div>
 );
}
