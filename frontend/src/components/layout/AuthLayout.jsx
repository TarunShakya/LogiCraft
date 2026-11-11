import { Truck } from "lucide-react";

function Logo({ className = "" }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-primary text-white">
        <Truck className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="text-[22px] font-bold text-white">LogiCraft</span>
    </div>
  );
}

function Stat({ label, value, valueClass = "text-white" }) {
  return (
    <div className="flex-1 rounded-xl bg-white/[0.07] px-4 py-3.5">
      <div className="text-xs text-[#B7C4E0]">{label}</div>
      <div className={`mt-1 text-2xl font-bold ${valueClass}`}>{value}</div>
    </div>
  );
}

/** Split layout on desktop (brand panel + card), navy header + white sheet on mobile. */
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen bg-[#F4F7FC] font-sans lg:grid-cols-[640px_1fr]">
      {/* Brand panel — desktop only */}
      <aside className="hidden flex-col justify-between bg-[#0A1A3A] p-14 lg:flex">
        <Logo />
        <div className="space-y-8">
          <div className="space-y-4">
            <h2 className="text-[40px] font-bold leading-[1.15] text-white">
              Move freight smarter, from dock to doorstep.
            </h2>
            <p className="max-w-[460px] text-base leading-relaxed text-[#B7C4E0]">
              Track shipments, manage your fleet and dispatch drivers from one logistics dashboard.
            </p>
          </div>
          <div className="max-w-[480px] space-y-3.5 rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="flex gap-3">
              <Stat label="Total Vehicles" value="128" />
              <Stat label="Deliveries" value="246" />
              <Stat label="On-Time Rate" value="94.8%" valueClass="text-green-400" />
            </div>
            <div className="flex items-center justify-between rounded-xl bg-white/[0.07] px-4 py-3.5">
              <div>
                <div className="text-sm font-semibold text-white">LG-1001 · Mumbai → Delhi</div>
                <div className="mt-0.5 text-xs text-[#B7C4E0]">Live tracking · TRK-001</div>
              </div>
              <span className="rounded-full bg-[#7FB0FF] px-2.5 py-1 text-xs font-semibold text-[#0A1A3A]">
                In Transit
              </span>
            </div>
          </div>
        </div>
        <div />
      </aside>

      {/* Form side */}
      <main className="flex min-h-screen flex-col bg-[#0A1A3A] lg:bg-transparent">
        <header className="space-y-5 px-6 pb-8 pt-11 lg:hidden">
          <Logo />
          <div>
            <h1 className="text-[28px] font-bold text-white">{title}</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#B7C4E0]">{subtitle}</p>
          </div>
        </header>

        <div className="flex flex-1 flex-col rounded-t-3xl bg-white px-6 pb-8 pt-7 lg:items-center lg:justify-center lg:rounded-none lg:bg-transparent lg:p-10">
          <div className="w-full lg:max-w-[440px] lg:rounded-2xl lg:border lg:border-[#E6ECF5] lg:bg-white lg:p-10 lg:shadow-sm">
            <div className="mb-5 hidden lg:block">
              <h1 className="text-[26px] font-bold text-[#0F1B3D]">{title}</h1>
              <p className="mt-1.5 text-sm text-[#5B6B8A]">{subtitle}</p>
            </div>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
