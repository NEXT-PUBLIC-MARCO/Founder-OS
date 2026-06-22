import { NavLink } from "react-router-dom";
import { navItems } from "./nav";
import { cn } from "@/lib/cn";

/** Bottom tab bar — the primary mobile navigation, not a shrunken sidebar. */
export function MobileNav() {
  const primary = navItems.filter((i) =>
    ["/", "/pipeline", "/projects", "/invoices", "/tasks"].includes(i.to)
  );
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 flex items-stretch border-t border-line bg-canvas/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      aria-label="Primary"
    >
      {primary.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === "/"}
          className={({ isActive }) =>
            cn(
              "flex flex-1 flex-col items-center gap-1 py-2.5 text-2xs font-medium transition-colors",
              isActive ? "text-accent" : "text-ink-3"
            )
          }
        >
          <item.icon className="h-5 w-5" strokeWidth={1.9} />
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
