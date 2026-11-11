import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Labelled input with a leading Lucide icon; type="password" gets a show/hide toggle. */
export default function FormField({ id, label, icon: Icon, type = "text", ...props }) {
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-[13px] font-semibold text-[#0F1B3D]">
        {label}
      </Label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3.5 top-3.5 h-[18px] w-[18px] text-[#6B7A94]" aria-hidden="true" />
        <Input
          id={id}
          name={id}
          type={isPassword && shown ? "text" : type}
          className={`h-[46px] rounded-[10px] border-[#D6DEEB] pl-[42px] ${isPassword ? "pr-11" : ""}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? "Hide password" : "Show password"}
            className="absolute right-1.5 top-1.5 flex h-[34px] w-[34px] items-center justify-center rounded-lg text-[#6B7A94] hover:bg-slate-100"
          >
            {shown ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
          </button>
        )}
      </div>
    </div>
  );
}
