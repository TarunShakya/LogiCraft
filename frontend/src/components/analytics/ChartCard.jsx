import { Card } from "@/components/ui/card";

export default function ChartCard({ title, action, children, className = "" }) {
  return (
    <Card className={`p-4 sm:p-5 ${className}`}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold">{title}</h2>
        {action}
      </div>
      <div className="text-muted-foreground">{children}</div>
    </Card>
  );
}
