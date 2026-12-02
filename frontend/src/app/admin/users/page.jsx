"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { deleteUser, getAdminUsers, updateUserRole } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
 Table,
 TableBody,
 TableCell,
 TableHead,
 TableHeader,
 TableRow,
} from "@/components/ui/table";
const ROLES = ["user", "barista", "admin"];
export default function AdminUsersPage() {
 const [users, setUsers] = useState(null);
 const [role, setRole] = useState("");
 const [q, setQ] = useState("");
 const [total, setTotal] = useState(0);
 const [busyId, setBusyId] = useState(null);
 const [search, setSearch] = useState("");
 const load = async () => {
  const data = await getAdminUsers({ role, q });
  setUsers(data.users);
  setTotal(data.total);
 };
 useEffect(() => {
  load().catch((error) => toast.error(error.message));
 }, []);
 async function changeRole(id, next) {
  setBusyId(id);
  try {
   await updateUserRole(id, next);
   await load();
   toast.success("Role updated");
  } catch (error) {
   toast.error(error instanceof Error ? error.message : "Update failed");
  } finally {
   setBusyId(null);
  }
 }
 async function remove(user) {
  if (!confirm(`Delete ${user.name || user.email}?`)) return;
  setBusyId(user._id);
  try {
   await deleteUser(user._id);
   await load();
   toast.success("User deleted");
  } catch (error) {
   toast.error(error instanceof Error ? error.message : "Delete failed");
  } finally {
   setBusyId(null);
  }
 }
 return (
  <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10">
   <PageHeader
    title="Users"
    description={`${total} registered account${total === 1 ? "" : "s"}.`}
    action={
     <div className="flex gap-2">
      <form
       onSubmit={(e) => {
        e.preventDefault();
        setQ(search.trim());
       }}
      >
       <Input
        placeholder="Search name or email"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
       />
      </form>
      <select
       value={role}
       onChange={(e) => setRole(e.target.value)}
       className="h-9 rounded-lg border bg-background px-3 text-sm"
      >
       <option value="">All roles</option>
       {ROLES.map((r) => (
        <option key={r} value={r}>
         {r}
        </option>
       ))}
      </select>
     </div>
    }
   />

   <Card>
    <CardContent className="p-0">
     {!users ? (
      <div className="space-y-2 p-4">
       <Skeleton className="h-10 w-full" />
       <Skeleton className="h-10 w-full" />
      </div>
     ) : (
      <Table>
       <TableHeader>
        <TableRow>
         <TableHead>Name</TableHead>
         <TableHead>Email</TableHead>
         <TableHead>Joined</TableHead>
         <TableHead>Role</TableHead>
         <TableHead />
        </TableRow>
       </TableHeader>
       <TableBody>
        {users.length === 0 ? (
         <TableRow>
          <TableCell
           colSpan={5}
           className="py-10 text-center text-muted-foreground"
          >
           No users found.
          </TableCell>
         </TableRow>
        ) : (
         users.map((user) => (
          <TableRow key={user._id}>
           <TableCell className="font-medium">{user.name}</TableCell>
           <TableCell className="text-muted-foreground">{user.email}</TableCell>
           <TableCell className="text-muted-foreground">
            {formatDate(user.createdAt)}
           </TableCell>
           <TableCell>
            <select
             value={user.role}
             disabled={busyId === user._id}
             onChange={(e) => changeRole(user._id, e.target.value)}
             className="h-8 rounded-lg border bg-background px-2 text-sm"
            >
             {ROLES.map((r) => (
              <option key={r} value={r}>
               {r}
              </option>
             ))}
            </select>
           </TableCell>
           <TableCell className="text-right">
            <Button
             variant="destructive"
             size="sm"
             disabled={busyId === user._id}
             onClick={() => remove(user)}
            >
             Delete
            </Button>
           </TableCell>
          </TableRow>
         ))
        )}
       </TableBody>
      </Table>
     )}
    </CardContent>
   </Card>
  </div>
 );
}
