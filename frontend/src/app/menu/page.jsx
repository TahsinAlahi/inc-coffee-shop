export const dynamic = "force-dynamic";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { money } from "@/lib/format";
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
async function getMenu() {
 const res = await fetch(`${API_BASE}/api/menu`, { cache: "no-store" });
 if (!res.ok) return [];
 return res.json();
}
export default async function MenuPage() {
 const items = await getMenu();
 return (
  <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10">
   <PageHeader
    title="Menu"
    description="Every coffee is made by an independent barista."
   />

   {items.length === 0 ? (
    <Card>
     <CardContent className="py-16 text-center text-muted-foreground">
      No coffees on the menu yet. Check back soon.
     </CardContent>
    </Card>
   ) : (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
     {items.map((item) => (
      <Link key={item._id} href={`/menu/${item._id}`} className="group">
       <Card className="h-full overflow-hidden transition-shadow group-hover:shadow-md">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
         src={item.image}
         alt={item.name}
         className="h-44 w-full object-cover"
        />
        <CardContent className="space-y-2">
         <div className="flex items-start justify-between gap-2">
          <h2 className="font-semibold">{item.name}</h2>
          <span className="font-medium">{money(item.price)}</span>
         </div>
         <p className="line-clamp-2 text-sm text-muted-foreground">
          {item.description}
         </p>
        </CardContent>
       </Card>
      </Link>
     ))}
    </div>
   )}
  </div>
 );
}
