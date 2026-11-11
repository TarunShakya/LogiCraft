import { Truck, Snowflake, MoreVertical, ChevronRight } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusPill } from "@/components/tracking/status";

const TypeIcon = ({ type, className }) => (type === "Refrigerated" ? <Snowflake className={className} aria-hidden="true" /> : <Truck className={className} aria-hidden="true" />);
const tile = "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary";

export default function ShipmentsTable({ rows, selected, onToggle, onToggleAll }) {
  const allOn = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const someOn = rows.some((r) => selected.has(r.id));

  if (rows.length === 0) {
    return <p className="px-5 py-10 text-center text-sm text-muted-foreground">No shipments match these filters. Clear the search or change a filter.</p>;
  }

  return (
    <>
      {/* Large screens: table */}
      <div className="hidden lg:block">
        <Table className="min-w-[760px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"><Checkbox aria-label="Select all shipments" checked={allOn ? true : someOn ? "indeterminate" : false} onCheckedChange={onToggleAll} /></TableHead>
              <TableHead>Tracking ID</TableHead>
              <TableHead>Origin</TableHead>
              <TableHead>Destination</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>ETA</TableHead>
              <TableHead>Carrier</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id} data-state={selected.has(r.id) ? "selected" : undefined}>
                <TableCell><Checkbox aria-label={`Select ${r.id}`} checked={selected.has(r.id)} onCheckedChange={() => onToggle(r.id)} /></TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className={tile}><TypeIcon type={r.type} className="h-4 w-4" /></span>
                    <div>
                      <p className="font-semibold">{r.id}</p>
                      <p className="text-xs text-muted-foreground">{r.type}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{r.origin}</TableCell>
                <TableCell>{r.destination}</TableCell>
                <TableCell><StatusPill status={r.status} /></TableCell>
                <TableCell className="whitespace-nowrap">{r.eta}</TableCell>
                <TableCell>{r.carrier}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-2">
                    <button type="button" className="text-sm font-medium text-primary hover:underline">View</button>
                    <button type="button" aria-label={`More actions for ${r.id}`} className="rounded-md p-1 text-muted-foreground hover:bg-muted"><MoreVertical className="h-4 w-4" /></button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Phones and tablets: cards */}
      <ul className="space-y-3 p-3 sm:p-4 lg:hidden">
        {rows.map((r) => (
          <li key={r.id}>
            <button type="button" className="flex w-full items-start gap-3 rounded-xl border bg-card p-4 text-left hover:bg-muted/50">
              <span className={tile}><TypeIcon type={r.type} className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{r.id}</span>
                <span className="block truncate text-xs text-muted-foreground">{r.origin} → {r.destination}</span>
                <span className="mt-2 block text-xs text-muted-foreground">ETA: {r.eta} · {r.carrier}</span>
              </span>
              <StatusPill status={r.status} />
              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
