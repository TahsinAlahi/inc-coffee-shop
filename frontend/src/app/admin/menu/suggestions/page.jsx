"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { reviewSuggestion, getAdminSuggestions } from "@/lib/api";
import { formatDate, money } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
export default function AdminSuggestionsPage() {
 const [status, setStatus] = useState("pending");
 const [suggestions, setSuggestions] = useState(null);
 const [busyId, setBusyId] = useState(null);
 const [loading, setLoading] = useState(false);

 useEffect(() => {
  async function getData() {
   setLoading(true);
   setSuggestions(await getAdminSuggestions(status));
  }
  getData();
  setLoading(false);
 }, [loading]);

 async function review(id, next) {
  setBusyId(id);
  try {
   await reviewSuggestion(id, next);
   setSuggestions(await getAdminSuggestions(status));
   toast.success(`Suggestion ${next}`);
  } catch (error) {
   toast.error(error instanceof Error ? error.message : "Review failed");
  } finally {
   setBusyId(null);
  }
 }
 return (
  <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10">
   <PageHeader
    title="Menu suggestions"
    description="Approve barista ideas to publish them on the menu."
    action={
     <select
      value={status}
      onChange={(e) => setStatus(e.target.value)}
      className="h-9 rounded-lg border bg-background px-3 text-sm"
     >
      <option value="pending">Pending</option>
      <option value="approved">Approved</option>
      <option value="rejected">Rejected</option>
     </select>
    }
   />

   {!suggestions ? (
    <div className="space-y-3">
     <Skeleton className="h-32 w-full" />
     <Skeleton className="h-32 w-full" />
    </div>
   ) : suggestions.length === 0 ? (
    <Card>
     <CardContent className="py-16 text-center text-muted-foreground">
      Nothing to review here.
     </CardContent>
    </Card>
   ) : (
    <div className="space-y-4">
     {suggestions.map((suggestion) => (
      <Card key={suggestion._id}>
       <CardHeader className="flex-row items-center justify-between">
        <CardTitle>{suggestion.name}</CardTitle>
        <StatusBadge status={suggestion.status} />
       </CardHeader>
       <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
         {suggestion.description}
        </p>
        <p className="text-sm">
         {money(suggestion.price)} · {formatDate(suggestion.createdAt)}
        </p>
        {suggestion.status === "pending" && (
         <div className="flex gap-2">
          <Button
           size="sm"
           disabled={busyId === suggestion._id}
           onClick={() => review(suggestion._id, "approved")}
          >
           Approve
          </Button>
          <Button
           size="sm"
           variant="outline"
           disabled={busyId === suggestion._id}
           onClick={() => review(suggestion._id, "rejected")}
          >
           Reject
          </Button>
         </div>
        )}
       </CardContent>
      </Card>
     ))}
    </div>
   )}
  </div>
 );
}
