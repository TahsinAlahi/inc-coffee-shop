import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
export default function Home() {
 return (
  <div className="flex flex-col">
   <section className="mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-4 py-24 text-center">
    <span className="rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
     Independent baristas · freshly roasted
    </span>
    <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-6xl">
     Great coffee, made by people who care.
    </h1>
    <p className="max-w-xl text-lg text-muted-foreground">
     Browse coffees from freelance baristas, order in a few taps, and pay once
     your drink is ready. Baristas keep their own menu and earnings.
    </p>
    <div className="flex flex-wrap justify-center gap-3">
     <Link href="/menu" className={cn(buttonVariants({ size: "lg" }))}>
      Browse the menu
     </Link>
     <Link
      href="/register"
      className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
     >
      Join Grand Roast
     </Link>
    </div>
   </section>

   <section className="border-t bg-muted/40">
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-16 sm:grid-cols-3">
     {[
      [
       "Pick your coffee",
       "Every drink is listed by the barista who makes it.",
      ],
      [
       "Order & track",
       "Follow your order from pending to finished to delivered.",
      ],
      [
       "Pay when ready",
       "Secure Stripe checkout, only after your coffee is made.",
      ],
     ].map(([title, body]) => (
      <div key={title}>
       <h2 className="font-semibold">{title}</h2>
       <p className="mt-1 text-sm text-muted-foreground">{body}</p>
      </div>
     ))}
    </div>
   </section>
  </div>
 );
}
