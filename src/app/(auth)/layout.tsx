import type { ReactNode } from "react"
import { siteConfig } from "@/config/site"

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-muted/40 p-6">
      <div className="flex items-center gap-2 font-semibold">
        <span
          aria-hidden
          className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm text-primary-foreground"
        >
          {siteConfig.name.charAt(0)}
        </span>
        {siteConfig.name}
      </div>
      {children}
    </main>
  )
}
