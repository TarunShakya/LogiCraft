import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusPill } from "./status";

export default function ActiveShipments({ shipments }) {
  return (
    <Card>
      <div className="flex items-center justify-between px-5 py-4">
        <h2 className="text-base font-semibold">Active Shipments</h2>
        <button type="button" className="text-sm font-medium text-primary hover:underline">View all</button>
      </div>
      <Table className="min-w-[640px]">
        <TableHeader>
          <TableRow>
            <TableHead>Tracking ID</TableHead>
            <TableHead>Origin</TableHead>
            <TableHead>Destination</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>ETA</TableHead>
            <TableHead>Vehicle</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shipments.map((s) => (
            <TableRow key={s.id}>
              <TableCell className="font-semibold">{s.id}</TableCell>
              <TableCell>{s.origin}</TableCell>
              <TableCell>{s.destination}</TableCell>
              <TableCell><StatusPill status={s.status} /></TableCell>
              <TableCell className="whitespace-nowrap">{s.eta}</TableCell>
              <TableCell>{s.vehicle}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
