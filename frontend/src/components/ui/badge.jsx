import * as React from "react"
import { cn } from "@/lib/utils"
function Badge({ className, ...props }) {
  return <div className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold whitespace-nowrap", className)} {...props} />
}
export { Badge }
