"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createOrder } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
export function OrderForm({ item, canOrder }) {
 const router = useRouter();
 const [quantity, setQuantity] = useState(1);
 const [loading, setLoading] = useState(false);
 async function order() {
  setLoading(true);
  try {
   const created = await createOrder({
    menuItemId: item._id,
    quantity,
   });
   toast.success("Order placed");
   router.push(`/orders/${created._id}`);
  } catch (error) {
   toast.error(error instanceof Error ? error.message : "Order failed");
   setLoading(false);
  }
 }
 return (
  <div className="space-y-4">
   <div className="flex items-end gap-3">
    <div className="space-y-2">
     <Label htmlFor="quantity">Quantity</Label>
     <Input
      id="quantity"
      type="number"
      min={1}
      max={99}
      value={quantity}
      onChange={(e) =>
       setQuantity(Math.max(1, Math.min(99, Number(e.target.value))))
      }
      className="w-24"
     />
    </div>
    <Button onClick={order} disabled={loading || !canOrder}>
     {canOrder
      ? `Order · $${((item.price * quantity) / 100).toFixed(2)}`
      : "Sign in to order"}
    </Button>
   </div>
   {!canOrder && (
    <p className="text-sm text-muted-foreground">
     <a href="/login" className="underline underline-offset-4">
      Sign in
     </a>{" "}
     to place an order.
    </p>
   )}
  </div>
 );
}
