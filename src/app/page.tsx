"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type ListingsPayload = {
  status: "success" | "error";
  message?: string;
  login_url?: string;
  module: {
    title: string;
    subtitle: string;
  };
  search: string;
  items: Array<{
    id_listing: number;
    title: string;
    type: string;
    section_key: string;
    section_label: string;
    id_directory_type: number;
    legacy_edit_url: string;
  }>;
  pagination: {
    page: number;
    per_page: number;
    total_items: number;
    total_pages: number;
    has_prev: boolean;
    has_next: boolean;
  };
  links: {
    add_listing: string;
  };
};

function getApiBaseUrl() {
  const envBase = process.env.NEXT_PUBLIC_PANEL_API_BASE?.trim();
  if (envBase) {
    return envBase.replace(/\/$/, "");
  }

  if (typeof window === "undefined") {
    return "";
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

function parsePositiveInt(raw: string | null, fallback: number) {
  const parsed = raw ? parseInt(raw, 10) : fallback;
  return Number.isNaN(parsed) || parsed <= 0 ? fallback : parsed;
}

function buildPageButtons(currentPage: number, totalPages: number) {
  if (totalPages <= 1) {
    return [] as number[];
  }

  const start = Math.max(1, currentPage - 1);
  const end = Math.min(totalPages, currentPage + 1);
  const pages: number[] = [];
  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  if (!pages.includes(1)) {
    pages.unshift(1);
  }
  if (!pages.includes(totalPages)) {
    pages.push(totalPages);
  }

  return [...new Set(pages)];
}

function LoadingPanel() {
  return (
    <section className="rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-[0_30px_80px_rgba(15,23,42,0.08)] sm:p-7">
      <div className="space-y-4 animate-pulse">
        <div className="h-6 w-40 rounded-full bg-slate-200" />
        <div className="h-11 w-2/3 rounded-3xl bg-slate-200" />
        <div className="h-5 w-1/2 rounded-full bg-slate-200" />
        <div className="h-14 w-full rounded-3xl bg-slate-200" />
        <div className="h-72 rounded-[1.5rem] bg-slate-200" />
      </div>
    </section>
  );
}

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("q") || "";
  const initialPage = parsePositiveInt(searchParams.get("page"), 1);

  const [data, setData] = useState<ListingsPayload | null>(null);
  const [search, setSearch] = useState(initialSearch);
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function syncRoute(nextSearch = "", nextPage = 1) {
    const params = new URLSearchParams();
    if (nextSearch.trim() !== "") {
      params.set("q", nextSearch.trim());
    }
    if (nextPage > 1) {
      params.set("page", String(nextPage));
    }

    const query = params.toString();
    router.replace(query ? `/?${query}` : "/", { scroll: false });
  }

  async function loadListings(nextSearch = "", nextPage = 1) {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      params.set("page", String(nextPage));
      if (nextSearch.trim() !== "") {
        params.set("q", nextSearch.trim());
      }

      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/listings?${params.toString()}`, {
        credentials: "include"
      });

      const json = (await response.json()) as ListingsPayload;
      if (response.status === 401) {
        window.location.href = json.login_url || `${getApiBaseUrl()}/advertisers/login`;
        return;
      }

      if (!response.ok || json.status === "error") {
        setError(json.message || "No se pudo cargar la lista de empresas.");
        setData(null);
        return;
      }

      setData(json);
      setSearch(json.search || nextSearch);
      setPage(json.pagination?.page || nextPage);
      syncRoute(json.search || nextSearch, json.pagination?.page || nextPage);
    } catch {
      setError("No fue posible conectar el panel con tu backend.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadListings(initialSearch, initialPage);
  }, []);

  const pageButtons = useMemo(
    () => buildPageButtons(data?.pagination.page || 1, data?.pagination.total_pages || 1),
    [data?.pagination.page, data?.pagination.total_pages]
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(96,165,250,0.18),transparent_30%),linear-gradient(180deg,#eef4ff_0%,#f7f9fc_45%,#eef2f8_100%)] text-slate-900">
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 lg:px-8 lg:py-8">
        {loading ? <LoadingPanel /> : null}

        {!loading && error ? (
          <section className="rounded-[2rem] border border-rose-200 bg-white/90 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
            <span className="inline-flex rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700">
              Conexion pendiente
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl text-slate-900">
              No pudimos cargar tus empresas.
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">{error}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                onClick={() => loadListings(search, page)}
                type="button"
              >
                Reintentar
              </button>
            </div>
          </section>
        ) : null}

        {!loading && data ? (
          <section>
            <article className="rounded-[2rem] border border-white/70 bg-white/90 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
              <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-7">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <span className="inline-flex rounded-full bg-[#173f96]/10 px-4 py-2 text-sm font-semibold text-[#173f96]">
                      {data.module.title}
                    </span>
                    <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl text-slate-900">
                      Lista de empresas
                    </h2>
                    <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">{data.module.subtitle}</p>
                  </div>

                  <a
                    className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.28)] transition hover:-translate-y-0.5"
                    href={data.links.add_listing}
                  >
                    Agregar nueva empresa
                  </a>
                </div>

                <form
                  className="flex flex-col gap-3 sm:flex-row"
                  onSubmit={(event) => {
                    event.preventDefault();
                    loadListings(search, 1);
                  }}
                >
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Buscar por titulo, tipo o seccion"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-2xl bg-[#173f96] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(23,63,150,0.28)] transition hover:bg-[#143884]"
                  >
                    Buscar
                  </button>
                </form>

                <div className="overflow-hidden rounded-[1.9rem] border border-slate-200/80 bg-white">
                  <div className="border-b border-slate-200 bg-[linear-gradient(135deg,#eff6ff_0%,#ffffff_40%,#eef4ff_100%)] px-6 py-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex rounded-full bg-[#173f96] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                        {data.pagination.total_items} registros
                      </span>
                      <span className="text-sm text-slate-500">Pagina {data.pagination.page} de {data.pagination.total_pages}</span>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse">
                      <thead className="bg-slate-50 text-[0.78rem] uppercase tracking-[0.18em] text-slate-500">
                        <tr>
                          <th className="px-6 py-4 text-left">Seccion</th>
                          <th className="px-6 py-4 text-left">Publicacion</th>
                          <th className="px-6 py-4 text-left">Tipo</th>
                          <th className="px-6 py-4 text-right">Accion</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.items.length > 0 ? (
                          data.items.map((listing, index) => (
                            <tr
                              key={`${listing.id_directory_type}-${listing.id_listing}`}
                              className="border-t border-slate-200/80 transition hover:bg-[#f8fbff]"
                            >
                              <td className="px-6 py-5">
                                <div className="flex items-center gap-3">
                                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#173f96]/10 text-sm font-bold text-[#173f96]">
                                    {(data.pagination.page - 1) * data.pagination.per_page + index + 1}
                                  </span>
                                  <div>
                                    <div className="font-semibold text-slate-900">{listing.section_label}</div>
                                    <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Seccion</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-5">
                                <div className="space-y-1">
                                  <div className="text-base font-semibold text-slate-900">{listing.title}</div>
                                  <div className="text-sm text-slate-500">ID #{listing.id_listing}</div>
                                </div>
                              </td>
                              <td className="px-6 py-5">
                                <span className="inline-flex rounded-full border border-[#173f96]/15 bg-[#173f96]/5 px-3.5 py-2 text-sm font-semibold text-[#173f96]">
                                  {listing.type}
                                </span>
                              </td>
                              <td className="px-6 py-5 text-right">
                                <Link
                                  className="inline-flex items-center rounded-full bg-[#173f96] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(23,63,150,0.18)] transition hover:bg-[#123579]"
                                  href={`/listings/edit?id=${listing.id_listing}&dir=${listing.id_directory_type}`}
                                >
                                  Editar
                                </Link>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td className="px-6 py-10 text-center text-sm text-slate-500" colSpan={4}>
                              No encontramos empresas con ese filtro.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {data.pagination.total_pages > 1 ? (
                    <div className="flex flex-col gap-3 border-t border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                        Pagina {data.pagination.page} de {data.pagination.total_pages}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={!data.pagination.has_prev}
                          onClick={() => loadListings(search, data.pagination.page - 1)}
                          className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-sky-300 hover:text-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Anterior
                        </button>
                        {pageButtons.map((pageNumber) => {
                          const active = pageNumber === data.pagination.page;
                          return (
                            <button
                              key={pageNumber}
                              type="button"
                              onClick={() => loadListings(search, pageNumber)}
                              className={`rounded-full px-3 py-2 text-xs font-semibold transition ${
                                active
                                  ? "bg-[#173f96] text-white shadow-[0_12px_24px_rgba(23,63,150,0.22)]"
                                  : "border border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:text-sky-700"
                              }`}
                            >
                              {pageNumber}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          disabled={!data.pagination.has_next}
                          onClick={() => loadListings(search, data.pagination.page + 1)}
                          className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-sky-300 hover:text-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Siguiente
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </article>
          </section>
        ) : null}
      </main>
    </div>
  );
}
