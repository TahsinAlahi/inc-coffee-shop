"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
export function AuthForm({ mode }) {
 const router = useRouter();
 const [loading, setLoading] = useState(false);
 async function onSubmit(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const email = String(form.get("email"));
  const password = String(form.get("password"));
  const name = String(form.get("name") ?? "");
  const signupRole = form.get("role") === "barista" ? "barista" : "user";
  setLoading(true);
  const result =
   mode === "login"
    ? await authClient.signIn.email({ email, password })
    : await authClient.signUp.email({
       name,
       email,
       password,
       role: signupRole,
      });
  if (result.error) {
   toast.error(result.error.message ?? "Authentication failed");
   setLoading(false);
   return;
  }
  const { data } = await authClient.getSession();
  const sessionRole = data?.user.role;
  router.push(
   sessionRole === "admin"
    ? "/admin/dashboard"
    : sessionRole === "barista"
      ? "/barista/dashboard"
      : "/dashboard",
  );
  router.refresh();
 }
 const isLogin = mode === "login";
 return (
  <form onSubmit={onSubmit} className="space-y-4">
   {!isLogin && (
    <div className="space-y-2">
     <Label htmlFor="name">Name</Label>
     <Input id="name" name="name" required autoComplete="name" />
    </div>
   )}
   {!isLogin && (
    <div className="space-y-2">
     <Label>I want to</Label>
     <div className="grid grid-cols-2 gap-2">
      <label className="cursor-pointer rounded-lg border p-3 transition-colors hover:bg-muted/50 has-[:checked]:border-foreground has-[:checked]:bg-muted">
       <input
        type="radio"
        name="role"
        value="user"
        defaultChecked
        className="sr-only"
       />
       <span className="block text-sm font-medium">Order coffee</span>
       <span className="block text-xs text-muted-foreground">Customer</span>
      </label>
      <label className="cursor-pointer rounded-lg border p-3 transition-colors hover:bg-muted/50 has-[:checked]:border-foreground has-[:checked]:bg-muted">
       <input type="radio" name="role" value="barista" className="sr-only" />
       <span className="block text-sm font-medium">Make coffee</span>
       <span className="block text-xs text-muted-foreground">Barista</span>
      </label>
     </div>
    </div>
   )}
   <div className="space-y-2">
    <Label htmlFor="email">Email</Label>
    <Input id="email" name="email" type="email" required autoComplete="email" />
   </div>
   <div className="space-y-2">
    <Label htmlFor="password">Password</Label>
    <Input
     id="password"
     name="password"
     type="password"
     required
     minLength={8}
     autoComplete={isLogin ? "current-password" : "new-password"}
    />
   </div>
   <Button type="submit" className="w-full" disabled={loading}>
    {loading ? "Please wait…" : isLogin ? "Sign in" : "Create account"}
   </Button>
   <p className="text-center text-sm text-muted-foreground">
    {isLogin ? "New here? " : "Already have an account? "}
    <Link
     href={isLogin ? "/register" : "/login"}
     className="font-medium text-foreground underline underline-offset-4"
    >
     {isLogin ? "Create an account" : "Sign in"}
    </Link>
   </p>
  </form>
 );
}
