export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import { OrderForm } from "@/components/order-form";
import { Card, CardContent } from "@/components/ui/card";
import { money } from "@/lib/format";
import { getServerSession } from "@/lib/session";
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
export default async function MenuItemPage({ params }) {
 const { id } = await params;
 // const [res, session] = await Promise.all([
 //  fetch(`${API_BASE}/api/menu/${id}`, { cache: "no-store" }),
 //  getServerSession(),
 // ]);
 const session = await getServerSession();
 const res = await fetch(`${API_BASE}/api/menu/${id}`, { cache: "no-store" });
 if (!res.ok) notFound();
 const item = await res.json();
 return (
  <div className="mx-auto w-full max-w-4xl px-4 py-10">
   <Card className="overflow-hidden md:flex">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
     src={item.image}
     alt={item.name}
     className="h-64 w-full object-cover md:h-auto md:w-1/2"
    />
    <CardContent className="flex flex-1 flex-col gap-4 p-6">
     <div>
      <h1 className="text-2xl font-bold tracking-tight">{item.name}</h1>
      <p className="mt-2 text-muted-foreground">{item.description}</p>
     </div>
     <p className="text-xl font-semibold">{money(item.price)}</p>
     <OrderForm item={item} canOrder={Boolean(session)} />
    </CardContent>
   </Card>
  </div>
 );
}
