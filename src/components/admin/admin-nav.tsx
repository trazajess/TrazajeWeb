"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Resumen" },
  { href: "/admin/products", label: "Productos" },
  { href: "/admin/categories", label: "Categorias" },
  { href: "/admin/collections", label: "Colecciones" },
  { href: "/admin/whatsapp-intents", label: "WhatsApp intents" },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-2">
      {ADMIN_NAV_ITEMS.map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-2xl px-4 py-3 text-sm font-medium transition ${
              isActive
                ? "bg-stone-900 text-white"
                : "bg-stone-100 text-stone-700 hover:bg-stone-200"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
