"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

function HomeIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
      <path
        d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1v-9.5Z"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
      <path
        d="M14 7V5.5A1.5 1.5 0 0 0 12.5 4h-6A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20h6a1.5 1.5 0 0 0 1.5-1.5V17M10 12h10m0 0-3-3m3 3-3 3"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function getSiteBaseUrl() {
  if (typeof window === "undefined") {
    return "";
  }

  const envBase = process.env.NEXT_PUBLIC_PANEL_API_BASE?.trim();
  if (envBase) {
    return envBase.replace(/\/$/, "");
  }

  const { protocol, hostname, port, origin, pathname } = window.location;

  if (pathname.startsWith("/anuncia/")) {
    return `${origin}/anuncia`;
  }

  if (port && port !== "80" && port !== "443") {
    return `${protocol}//${hostname}/anuncia`;
  }

  return origin;
}

const pageTitles: Record<string, string> = {
  "/": "Mis empresas",
  "/account": "Ver / editar cuenta",
  "/change-password": "Cambiar contraseña",
  "/reviews": "Revision",
  "/listings/edit": "Editar publicacion"
};

const navItems = [
  { href: "/", label: "Mis empresas" },
  { href: "/account", label: "Ver / editar cuenta" },
  { href: "/change-password", label: "Cambiar contraseña" },
  { href: "/reviews", label: "Revision" }
];

export function PanelShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [siteLinks, setSiteLinks] = useState({
    home: "#",
    logout: "#"
  });

  useEffect(() => {
    const siteBase = getSiteBaseUrl();
    setSiteLinks({
      home: siteBase ? `${siteBase}/` : "#",
      logout: siteBase ? `${siteBase}/advertisers/logout` : "#"
    });
  }, []);

  const normalizedPathname =
    pathname !== "/" && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

  const pageTitle = pageTitles[normalizedPathname] || "Panel de usuario";

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-[#173f96] text-white shadow-[0_10px_40px_rgba(16,42,102,0.18)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white/70">
              Panel de usuario
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
              {pageTitle}
            </h1>
          </div>

          <nav className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <a
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-white transition hover:bg-white/10"
              href={siteLinks.home}
            >
              <HomeIcon />
              Inicio
            </a>
            <a
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-white transition hover:bg-white/10"
              href={siteLinks.logout}
            >
              <LogoutIcon />
              Salir
            </a>
          </nav>
        </div>
      </header>

      <div className="border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="flex w-full gap-6 overflow-x-auto py-3 text-sm font-semibold">
            {navItems.map((item) => {
              const active =
                normalizedPathname === item.href ||
                (item.href === "/" && normalizedPathname.startsWith("/listings/edit"));
              return (
                <Link
                  key={item.href}
                  className={`min-w-max border-b-2 px-1 pb-3 transition ${active
                      ? "border-[#1d4ed8] text-[#173f96]"
                      : "border-transparent text-slate-500 hover:text-slate-700"
                    }`}
                  href={item.href}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {children}
    </>
  );
}
