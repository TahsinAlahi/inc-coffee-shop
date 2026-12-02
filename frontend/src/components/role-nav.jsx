import Link from "next/link";
export function RoleNav({ items }) {
    return (<div className="flex flex-wrap gap-1 border-b px-4 py-2">
      <div className="mx-auto flex w-full max-w-6xl gap-1">
        {items.map((item) => (<Link key={item.href} href={item.href} className="rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            {item.label}
          </Link>))}
      </div>
    </div>);
}
