"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
const linkClass =
 "text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";
export function Navbar() {
 const { data, isPending } = authClient.useSession();
 console.log(data);
 const router = useRouter();
 const role = data?.user.role;
 async function signOut() {
  await authClient.signOut();
  router.push("/");
  router.refresh();
 }
 return (
  <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
   <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
    <Link href="/" className="text-lg font-bold tracking-tight">
     ☕ Grand Roast
    </Link>

    <nav className="flex items-center gap-4">
     <Link href="/menu" className={linkClass}>
      Menu
     </Link>
     {data && (
      <Link href="/dashboard" className={linkClass}>
       My orders
      </Link>
     )}
     {role === "barista" && (
      <Link href="/barista/dashboard" className={linkClass}>
       Barista
      </Link>
     )}
     {role === "admin" && (
      <Link href="/admin/dashboard" className={linkClass}>
       Admin
      </Link>
     )}
    </nav>

    <div className="flex items-center gap-2">
     {isPending ? null : data ? (
      <>
       <span className="hidden text-sm text-muted-foreground sm:inline">
        {data.user.name}
       </span>
       <Button variant="outline" size="sm" onClick={signOut}>
        Sign out
       </Button>
      </>
     ) : (
      <>
       <Link
        href="/login"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
       >
        Sign in
       </Link>
       <Link href="/register" className={cn(buttonVariants({ size: "sm" }))}>
        Join
       </Link>
      </>
     )}
    </div>
   </div>
  </header>
 );
}
