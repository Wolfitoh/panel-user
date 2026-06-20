"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

type ReviewsResponse = {
  status: "success";
  message: string;
  user: {
    id_user: number;
    display_name: string;
    initials: string;
  };
  filters: {
    search: string;
    status: string;
    order: string;
  };
  summary: {
    total: number;
    pending: number;
    approved: number;
    denied: number;
  };
  status_options: Array<{
    value: string;
    label: string;
  }>;
  order_options: Array<{
    value: string;
    label: string;
  }>;
  reviews: Array<{
    review_id: number;
    id_listing: number;
    name_listing: string;
    review_title: string;
    review_body: string;
    rating: number;
    status: string;
    status_label: string;
    names: string;
    email: string;
    time_stamp: string;
  }>;
  links: {
    home: string;
    dashboard: string;
    account: string;
    change_password: string;
    reviews_legacy: string;
    logout: string;
  };
};

type ReviewsErrorResponse = {
  status: "error";
  message: string;
  login_url?: string;
};

type FiltersState = {
  search: string;
  status: string;
  order: string;
};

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

function ReviewIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
      <path
        d="M7 8h10M7 12h7m-7 4h4M6 4h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2Z"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={star <= rating ? "text-amber-400" : "text-slate-300"}
        >
          ★
        </span>
      ))}
    </div>
  );
}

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

function statusBadgeClass(status: string) {
  if (status === "A") {
    return "bg-emerald-100 text-emerald-700";
  }
  if (status === "D") {
    return "bg-rose-100 text-rose-700";
  }
  return "bg-amber-100 text-amber-700";
}

export default function ReviewsPage() {
  const [data, setData] = useState<ReviewsResponse | null>(null);
  const [filters, setFilters] = useState<FiltersState>({
    search: "",
    status: "",
    order: "time_stamp"
  });
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [fatalError, setFatalError] = useState<ReviewsErrorResponse | null>(null);

  async function loadReviews(nextFilters?: FiltersState) {
    const activeFilters = nextFilters ?? filters;
    const params = new URLSearchParams();
    if (activeFilters.search.trim() !== "") {
      params.set("search", activeFilters.search.trim());
    }
    if (activeFilters.status !== "") {
      params.set("status", activeFilters.status);
    }
    if (activeFilters.order !== "") {
      params.set("order", activeFilters.order);
    }

    const response = await fetch(
      `${getApiBaseUrl()}/userpanel/api/reviews${params.toString() ? `?${params.toString()}` : ""}`,
      {
        credentials: "include"
      }
    );

    const json = (await response.json()) as ReviewsResponse | ReviewsErrorResponse;

    if (!response.ok || json.status === "error") {
      throw json;
    }

    setData(json);
    setFilters({
      search: json.filters.search,
      status: json.filters.status,
      order: json.filters.order
    });
    setMessage(json.message || "");
  }

  useEffect(() => {
    let cancelled = false;

    async function init() {
      setLoading(true);
      setFatalError(null);

      try {
        if (!cancelled) {
          await loadReviews({
            search: "",
            status: "",
            order: "time_stamp"
          });
        }
      } catch (error) {
        if (cancelled) {
          return;
        }

        const payload = error as ReviewsErrorResponse;
        setFatalError({
          status: "error",
          message: payload?.message || "No fue posible cargar la pantalla de revisiones.",
          login_url: payload?.login_url
        });
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    init();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      await loadReviews(filters);
    } catch (error) {
      const payload = error as ReviewsErrorResponse;
      setFatalError({
        status: "error",
        message: payload?.message || "No se pudo actualizar la lista."
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleStateChange(reviewId: number, state: "A" | "D") {
    setUpdatingId(reviewId);
    setMessage("");

    try {
      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/reviews`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          review_id: reviewId,
          state
        })
      });

      const json = (await response.json()) as ReviewsResponse | ReviewsErrorResponse;
      if (!response.ok || json.status === "error") {
        const payload = json as ReviewsErrorResponse;
        setMessage(payload.message || "No se pudo actualizar el estado.");
        return;
      }

      setData(json);
      setFilters({
        search: json.filters.search,
        status: json.filters.status,
        order: json.filters.order
      });
      setMessage(json.message || "");
    } catch {
      setMessage("No se pudo actualizar el estado de la revisión.");
    } finally {
      setUpdatingId(null);
    }
  }

  const links = data?.links ?? {
    home: "#",
    dashboard: "#",
    account: "#",
    change_password: "#",
    reviews_legacy: "#",
    logout: "#"
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(96,165,250,0.18),transparent_30%),linear-gradient(180deg,#eef4ff_0%,#f7f9fc_45%,#eef2f8_100%)] text-slate-900">
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 lg:px-8 lg:py-8">
        {loading ? (
          <section className="rounded-[2rem] border border-white/70 bg-white/90 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
            <div className="space-y-4 animate-pulse">
              <div className="h-6 w-40 rounded-full bg-slate-200" />
              <div className="h-12 w-2/5 rounded-3xl bg-slate-200" />
              <div className="h-96 rounded-[1.5rem] bg-slate-200" />
            </div>
          </section>
        ) : null}

        {!loading && fatalError ? (
          <section className="rounded-[2rem] border border-rose-200 bg-white/90 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
            <h2 className="font-[family-name:var(--font-display)] text-3xl text-slate-900">
              No pudimos cargar las revisiones.
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">{fatalError.message}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {fatalError.login_url ? (
                <a
                  className="inline-flex items-center rounded-full bg-[#173f96] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#123579]"
                  href={fatalError.login_url}
                >
                  Iniciar sesion
                </a>
              ) : null}
              <a className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100" href={links.home}>
                Ir al inicio
              </a>
            </div>
          </section>
        ) : null}

        {!loading && data ? (
          <>
            <section className="rounded-[2rem] border border-white/70 bg-white/90 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
              <div className="flex flex-col gap-8 p-6 lg:p-8">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="max-w-3xl">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#1d4ed8]/20 bg-[#1d4ed8]/5 px-4 py-2 text-sm font-semibold text-[#173f96]">
                      <ReviewIcon />
                      Gestion de revisiones
                    </span>
                    <h2 className="mt-4 font-[family-name:var(--font-display)] text-4xl leading-tight text-slate-900">
                      Administra los comentarios de tus empresas con una vista mas clara
                    </h2>
                    <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
                      Puedes filtrar por empresa, estado o criterio de orden, y aprobar o
                      desaprobar sin salir del panel nuevo.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-4">
                  <div className="rounded-[1.75rem] border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
                    <div className="text-sm font-medium text-slate-500">Total visible</div>
                    <div className="mt-3 text-3xl font-bold text-slate-900">{data.summary.total}</div>
                  </div>
                  <div className="rounded-[1.75rem] border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
                    <div className="text-sm font-medium text-slate-500">Pendientes</div>
                    <div className="mt-3 text-3xl font-bold text-amber-600">{data.summary.pending}</div>
                  </div>
                  <div className="rounded-[1.75rem] border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
                    <div className="text-sm font-medium text-slate-500">Aprobadas</div>
                    <div className="mt-3 text-3xl font-bold text-emerald-600">{data.summary.approved}</div>
                  </div>
                  <div className="rounded-[1.75rem] border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
                    <div className="text-sm font-medium text-slate-500">Desaprobadas</div>
                    <div className="mt-3 text-3xl font-bold text-rose-600">{data.summary.denied}</div>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-[2rem] border border-white/70 bg-white/90 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
              <div className="flex flex-col gap-6 p-6 lg:p-8">
                <form className="grid gap-4 xl:grid-cols-[1.4fr_0.7fr_0.8fr_auto]" onSubmit={handleSearch}>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Nombre de compania
                    </label>
                    <input
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#173f96] focus:ring-4 focus:ring-[#173f96]/10"
                      onChange={(event) =>
                        setFilters((current) => ({ ...current, search: event.target.value }))
                      }
                      value={filters.search}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">Estado</label>
                    <select
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#173f96] focus:ring-4 focus:ring-[#173f96]/10"
                      onChange={(event) =>
                        setFilters((current) => ({ ...current, status: event.target.value }))
                      }
                      value={filters.status}
                    >
                      {data.status_options.map((option) => (
                        <option key={option.value || "all"} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">Ordenar por</label>
                    <select
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#173f96] focus:ring-4 focus:ring-[#173f96]/10"
                      onChange={(event) =>
                        setFilters((current) => ({ ...current, order: event.target.value }))
                      }
                      value={filters.order}
                    >
                      {data.order_options.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      className="w-full rounded-full bg-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(23,63,150,0.18)] transition hover:bg-[#123579]"
                      type="submit"
                    >
                      Buscar
                    </button>
                  </div>
                </form>

                {message ? (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-800">
                    {message}
                  </div>
                ) : null}

                <div className="overflow-hidden rounded-[1.9rem] border border-slate-200/80 bg-white">
                  <div className="border-b border-slate-200 bg-[linear-gradient(135deg,#eff6ff_0%,#ffffff_40%,#eef4ff_100%)] px-6 py-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex rounded-full bg-[#173f96] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                        {data.reviews.length} revisiones
                      </span>
                      <span className="text-sm text-slate-500">
                        Puedes aprobar o desaprobar desde esta misma tabla.
                      </span>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse">
                      <thead className="bg-slate-50 text-[0.78rem] uppercase tracking-[0.18em] text-slate-500">
                        <tr>
                          <th className="px-6 py-4 text-left">Empresa</th>
                          <th className="px-6 py-4 text-left">Ranking</th>
                          <th className="px-6 py-4 text-left">Revisión</th>
                          <th className="px-6 py-4 text-left">Fecha</th>
                          <th className="px-6 py-4 text-left">Estado</th>
                          <th className="px-6 py-4 text-right">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.reviews.length > 0 ? (
                          data.reviews.map((review) => (
                            <tr
                              key={review.review_id}
                              className="border-t border-slate-200/80 align-top transition hover:bg-[#f8fbff]"
                            >
                              <td className="px-6 py-5">
                                <div className="space-y-1">
                                  <div className="font-semibold text-slate-900">{review.name_listing}</div>
                                  <div className="text-sm text-slate-500">
                                    {review.names || review.email || "Sin autor visible"}
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-5">
                                <StarRow rating={review.rating} />
                              </td>
                              <td className="px-6 py-5">
                                <div className="space-y-1">
                                  <div className="font-semibold text-slate-900">{review.review_title}</div>
                                  <div className="max-w-md text-sm leading-6 text-slate-500">
                                    {review.review_body}
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-5 text-sm text-slate-600">{review.time_stamp}</td>
                              <td className="px-6 py-5">
                                <span
                                  className={`inline-flex rounded-full px-3 py-1.5 text-sm font-semibold ${statusBadgeClass(
                                    review.status
                                  )}`}
                                >
                                  {review.status_label}
                                </span>
                              </td>
                              <td className="px-6 py-5 text-right">
                                <div className="flex justify-end gap-2">
                                  {(review.status === "P" || review.status === "D") && (
                                    <button
                                      className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                                      disabled={updatingId === review.review_id}
                                      onClick={() => handleStateChange(review.review_id, "A")}
                                      type="button"
                                    >
                                      Aprobar
                                    </button>
                                  )}
                                  {(review.status === "P" || review.status === "A") && (
                                    <button
                                      className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                                      disabled={updatingId === review.review_id}
                                      onClick={() => handleStateChange(review.review_id, "D")}
                                      type="button"
                                    >
                                      Desaprobar
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td className="px-6 py-10 text-center text-sm text-slate-500" colSpan={6}>
                              No se encontraron revisiones con los filtros actuales.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}
