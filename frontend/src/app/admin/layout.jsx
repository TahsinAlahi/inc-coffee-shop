import { RoleNav } from "@/components/role-nav";
import { requireRole } from "@/lib/session";
export default async function AdminLayout({ children, }) {
    await requireRole(["admin"]);
    return (<div>
      <RoleNav items={[
            { href: "/admin/dashboard", label: "Overview" },
            { href: "/admin/users", label: "Users" },
            { href: "/admin/orders", label: "Orders" },
            { href: "/admin/menu/suggestions", label: "Suggestions" },
        ]}/>
      {children}
    </div>);
}
