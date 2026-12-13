import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Truck, Snowflake, MoreVertical, ChevronRight, FileText, X, MapPin, Package, Clock } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusPill } from "@/components/tracking/status";

const TypeIcon = ({ type, className }) => (type === "Refrigerated" ? <Snowflake className={className} aria-hidden="true" /> : <Truck className={className} aria-hidden="true" />);
const tile = "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary";

export default function ShipmentsTable({ rows, selected, onToggle, onToggleAll, onInvoice }) {
  const navigate = useNavigate();
  const [openMenuId, setOpenMenuId] = useState(null);
  const [viewItem, setViewItem] = useState(null);

  const allOn = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const someOn = rows.some((r) => selected.has(r.id));

  // ✅ View Modal kholo
  const handleView = (r) => {
    setViewItem(r);
    setOpenMenuId(null);
  };

  // ✅ Live Tracking pe le jao
  const handleTrack = (r) => {
    setOpenMenuId(null);
    navigate("/tracking");
  };

  if (rows.length === 0) {
    return <p className="px-5 py-10 text-center text-sm text-muted-foreground">No shipments match these filters. Clear the search or change a filter.</p>;
  }

  return (
    <>
      {/* Large screens: table */}
      <div className="hidden lg:block" onClick={() => setOpenMenuId(null)}>
        <Table className="min-w-">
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
                    <button type="button" onClick={() => handleView(r)} className="text-sm font-medium text-primary hover:underline">View</button>
                    <button
                      type="button"
                      onClick={() => onInvoice && onInvoice(r)}
                      title={`Download Invoice for ${r.id}`}
                      className="flex items-center gap-1 rounded-md border border-[#DCFCE7] bg-[#F0FDF4] px-2 py-1 text-xs font-medium text-[#15803D] hover:bg-[#DCFCE7]"
                    >
                      <FileText className="h-3.5 w-3.5" /> Invoice
                    </button>
                    {/* ✅ 3-DOT MENU - Ab functional hai! */}
                    <div className="relative">
                      <button
                        type="button"
                        aria-label={`More actions for ${r.id}`}
                        onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === r.id ? null : r.id); }}
                        className="rounded-md p-1 text-muted-foreground hover:bg-muted"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                      {openMenuId === r.id && (
                        <div onClick={(e) => e.stopPropagation()} className="absolute right-0 top-full z-30 mt-1 w-48 rounded-lg border bg-white p-1 shadow-lg dark:bg-[#1E293B]">
                          <button onClick={() => handleView(r)} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted">👁️ View Details</button>
                          <button onClick={() => { setOpenMenuId(null); onInvoice && onInvoice(r); }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted">🧾 Download Invoice</button>
                          <button onClick={() => handleTrack(r)} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted">📍 Track on Live Map</button>
                          <button onClick={() => { navigator.clipboard?.writeText(r.id); alert(`Tracking ID ${r.id} copied!`); setOpenMenuId(null); }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted">📋 Copy Tracking ID</button>
                        </div>
                      )}
                    </div>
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
          <li key={r.id} className="rounded-xl border bg-card p-4">
            <button type="button" onClick={() => handleView(r)} className="flex w-full items-start gap-3 text-left">
              <span className={tile}><TypeIcon type={r.type} className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{r.id}</span>
                <span className="block truncate text-xs text-muted-foreground">{r.origin} → {r.destination}</span>
                <span className="mt-2 block text-xs text-muted-foreground">ETA: {r.eta} · {r.carrier}</span>
              </span>
              <StatusPill status={r.status} />
              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </button>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => handleView(r)} className="flex-1 rounded-lg border py-2 text-xs font-medium">View Details</button>
              <button type="button" onClick={() => onInvoice && onInvoice(r)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#DCFCE7] bg-[#F0FDF4] py-2 text-xs font-medium text-[#15803D]"><FileText className="h-3.5 w-3.5" /> Invoice</button>
            </div>
          </li>
        ))}
      </ul>

      {/* ✅ VIEW DETAILS MODAL */}
      {viewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setViewItem(null)}>
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl dark:bg-[#1E293B]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold dark:text-white">Shipment Details</h3>
                <p className="text-xs text-[#64748B]">Tracking ID: <b>{viewItem.id}</b></p>
              </div>
              <button onClick={() => setViewItem(null)} className="rounded-full p-1 hover:bg-gray-100 dark:hover:bg-[#334155]"><X className="h-4 w-4" /></button>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center gap-3 rounded-lg bg-[#F8FAFC] p-3 dark:bg-[#0F172A]">
                <MapPin className="h-4 w-4 shrink-0 text-[#2563EB]" />
                <div><div className="text-xs text-[#64748B]">Route</div><div className="font-medium dark:text-white">{viewItem.origin} → {viewItem.destination}</div></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border p-3"><div className="text-xs text-[#64748B]">Status</div><div className="mt-1"><StatusPill status={viewItem.status} /></div></div>
                <div className="rounded-lg border p-3"><div className="text-xs text-[#64748B]">ETA</div><div className="font-medium dark:text-white">{viewItem.eta || "—"}</div></div>
                <div className="rounded-lg border p-3"><div className="text-xs text-[#64748B] flex items-center gap-1"><Package className="h-3 w-3" /> Cargo</div><div className="font-medium dark:text-white">{viewItem.cargo?.type || viewItem.type || "General Goods"} • {viewItem.cargo?.weight || viewItem.weight || "—"} kg</div></div>
                <div className="rounded-lg border p-3"><div className="text-xs text-[#64748B] flex items-center gap-1"><Clock className="h-3 w-3" /> Created</div><div className="font-medium dark:text-white">{viewItem.createdAt ? new Date(viewItem.createdAt).toLocaleDateString("en-IN") : "—"}</div></div>
              </div>
              <div className="rounded-lg border p-3"><div className="text-xs text-[#64748B]">Carrier / Driver</div><div className="font-medium dark:text-white">{viewItem.carrier || viewItem.driver?.name || viewItem.driverName || "Unassigned"}</div></div>
            </div>

            <div className="mt-5 flex gap-2">
              <button onClick={() => { onInvoice && onInvoice(viewItem); }} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#16A34A] py-2.5 text-sm font-medium text-white"><FileText className="h-4 w-4" /> Download Invoice</button>
              <button onClick={() => { setViewItem(null); navigate("/tracking"); }} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2.5 text-sm font-medium"><MapPin className="h-4 w-4" /> Track Live</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}