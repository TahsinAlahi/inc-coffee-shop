import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
export async function getServerSession() {
 return auth.api.getSession({ headers: await headers() }); // only for server components
}
export async function requireSession() {
 const session = await getServerSession();
 if (!session) redirect("/login");
 return session;
}
export async function requireRole(roles) {
 const session = await requireSession();
 if (!roles.includes(session.user.role)) redirect("/unauthorized");
 return session;
}
