"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { createSuggestion, getMySuggestions } from "@/lib/api";
import { formatDate, money } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
export default function SuggestionsPage() {
 const [suggestions, setSuggestions] = useState(null);
 const [loading, setLoading] = useState(false);
 function load() {
  getMySuggestions()
   .then(setSuggestions)
   .catch((error) => toast.error(error.message));
 }
 useEffect(load, []);
 async function submit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  setLoading(true);
  try {
   await createSuggestion({
    name: String(data.get("name")),
    description: String(data.get("description")),
    image: String(data.get("image")),
    price: Math.round(Number(data.get("price")) * 100),
   });
   form.reset();
   load();
   toast.success("Suggestion submitted for review");
  } catch (error) {
   toast.error(error instanceof Error ? error.message : "Submit failed");
  } finally {
   setLoading(false);
  }
 }
 return (
  <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-10 lg:grid-cols-[380px_1fr]">
   <Card className="h-fit">
    <CardHeader>
     <CardTitle>Suggest a coffee</CardTitle>
    </CardHeader>
    <CardContent>
     <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
       <Label htmlFor="name">Name</Label>
       <Input id="name" name="name" required />
      </div>
      <div className="space-y-2">
       <Label htmlFor="description">Description</Label>
       <Textarea id="description" name="description" required />
      </div>
      <div className="space-y-2">
       <Label htmlFor="price">Price (USD)</Label>
       <Input
        id="price"
        name="price"
        type="number"
        step="0.01"
        min="0.01"
        required
       />
      </div>
      <div className="space-y-2">
       <Label htmlFor="image">Image URL</Label>
       <Input id="image" name="image" type="url" required />
      </div>
      <Button type="submit" disabled={loading} className="w-full">
       {loading ? "Submitting…" : "Submit suggestion"}
      </Button>
     </form>
    </CardContent>
   </Card>

   <div className="space-y-4">
    <PageHeader
     title="My suggestions"
     description="Admin review status for your coffee ideas."
    />
    {!suggestions ? (
     <Skeleton className="h-24 w-full" />
    ) : suggestions.length === 0 ? (
     <Card>
      <CardContent className="py-12 text-center text-muted-foreground">
       You have not suggested any coffees yet.
      </CardContent>
     </Card>
    ) : (
     suggestions.map((suggestion) => (
      <Card key={suggestion._id}>
       <CardContent className="flex flex-wrap items-center justify-between gap-3">
        <div>
         <p className="font-semibold">{suggestion.name}</p>
         <p className="text-sm text-muted-foreground">
          {money(suggestion.price)} · {formatDate(suggestion.createdAt)}
         </p>
        </div>
        <StatusBadge status={suggestion.status} />
       </CardContent>
      </Card>
     ))
    )}
   </div>
  </div>
 );
}
