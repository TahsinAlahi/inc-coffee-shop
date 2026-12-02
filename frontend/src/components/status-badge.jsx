import { Badge } from "@/components/ui/badge";
import { orderStatusStyles } from "@/lib/format";
export function StatusBadge({ status }) {
    return (<Badge variant="secondary" className={orderStatusStyles[status]}>
      {status}
    </Badge>);
}
