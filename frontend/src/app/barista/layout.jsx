import { RoleNav } from "@/components/role-nav";
import { requireRole } from "@/lib/session";
export default async function BaristaLayout({ children, }) {
    await requireRole(["barista"]);
    return (<div>
      <RoleNav items={[
            { href: "/barista/dashboard", label: "Overview" },
            { href: "/barista/orders", label: "Orders" },
            { href: "/barista/suggestions", label: "Suggestions" },
        ]}/>
      {children}
    </div>);
}
