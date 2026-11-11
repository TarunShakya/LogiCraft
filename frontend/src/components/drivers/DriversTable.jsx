import { Phone, Star, MoreVertical, ChevronRight } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import DriverStatus from "./DriverStatus";

function Avatar({ name, className = "h-10 w-10" }) {
  const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2);
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary ${className}`} aria-hidden="true">
      {initials}
    </span>
  );
}

function Rating({ value }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-medium">
      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
      {(value || 4.5).toFixed(1)}
    </span>
  );
}

export default function DriversTable({ rows }) {
  if (rows.length === 0) {
    return <p className="px-5 py-10 text-center text-sm text-muted-foreground">No drivers match these filters. Clear the search or change a filter.</p>;
  }

  return (
    <>
      {/* Large screens: table */}
      <div className="hidden md:block">
        <Table className="min-w-[640px]">
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Vehicle</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((d) => (
              <TableRow key={d.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar name={d.name} />
                    <span className="font-semibold">{d.name}</span>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap">{d.phone}</TableCell>
                <TableCell>{d.vehicle}</TableCell>
                <TableCell><DriverStatus status={d.status} /></TableCell>
                <TableCell><Rating value={d.rating} /></TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <a href={`tel:${d.phone.replace(/\s/g, "")}`} aria-label={`Call ${d.name}`} className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-primary"><Phone className="h-4 w-4" /></a>
                    <button type="button" aria-label={`More actions for ${d.name}`} className="rounded-md p-1.5 text-muted-foreground hover:bg-muted"><MoreVertical className="h-4 w-4" /></button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Phones: cards */}
      <ul className="space-y-3 p-3 md:hidden">
        {rows.map((d) => (
          <li key={d.id}>
            <div className="flex items-center gap-3 rounded-xl border bg-card p-3.5">
              <Avatar name={d.name} className="h-12 w-12" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold">{d.name}</p>
                  <DriverStatus status={d.status} />
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{d.phone}</p>
                <div className="mt-1.5 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Vehicle: {d.vehicle}</span>
                  <Rating value={d.rating} />
                </div>
              </div>
              <a href={`tel:${d.phone.replace(/\s/g, "")}`} aria-label={`Call ${d.name}`} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Phone className="h-4 w-4" /></a>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
