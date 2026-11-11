import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ChartCard from "./ChartCard";

export default function TopRoutes({ rows }) {
  return (
    <ChartCard title="Top Routes">
      <Table className="text-foreground">
        <TableHeader>
          <TableRow>
            <TableHead>Route</TableHead>
            <TableHead className="text-right">Deliveries</TableHead>
            <TableHead className="text-right">On-Time</TableHead>
            <TableHead className="text-right">Delay</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.route}>
              <TableCell className="font-medium">{r.route}</TableCell>
              <TableCell className="text-right">{r.deliveries}</TableCell>
              <TableCell className="text-right">{r.onTime}%</TableCell>
              <TableCell className={`text-right font-semibold ${r.delay >= 10 ? "text-red-600" : "text-green-600"}`}>{r.delay}%</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ChartCard>
  );
}
