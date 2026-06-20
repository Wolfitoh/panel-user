"use client";

import { FormEvent, useEffect, useState } from "react";
import { CheckBadgeIcon, PanelIcon } from "./icons";

type ListingReviewItem = {
  review_id: number;
  id_listing: number;
  review_title: string;
  review_body: string;
  rating: number;
  status: string;
  status_label: string;
  names: string;
  email: string;
  time_stamp: string;
};

type ListingReviewsResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    title: string;
    type_name: string;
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
  status_options: Array<{ value: string; label: string }>;
  order_options: Array<{ value: string; label: string }>;
  reviews: ListingReviewItem[];
};

type ListingReviewsErrorResponse = {
  status: "error";
  message: string;
  login_url?: string;
};

type ListingReviewsSectionProps = {
  apiBaseUrl: string;
  directoryTypeId: number;
  listingId: number;
};

type FiltersState = {
  search: string;
  status: string;
  order: string;
};

function statusBadgeClass(status: string) {
  if (status === "A") {
    return "bg-emerald-100 text-emerald-700";
  }
  if (status === "D") {
    return "bg-rose-100 text-rose-700";
  }
  return "bg-amber-100 text-amber-700";
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${rating} de 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          aria-hidden="true"
          className={`h-4 w-4 ${star <= rating ? "text-amber-400" : "text-slate-300"}`}
          viewBox="0 0 20 20"
        >
          <path
            d="m10 2 2.25 5.05 5.5.58-4.1 3.7 1.15 5.42L10 14 5.2 16.75l1.15-5.42-4.1-3.7 5.5-.58L10 2Z"
            fill="currentColor"
          />
        </svg>
      ))}
    </div>
  );
}

export function ListingReviewsSection({ apiBaseUrl, directoryTypeId, listingId }: ListingReviewsSectionProps) {
  const [data, setData] = useState<ListingReviewsResponse | null>(null);
  const [filters, setFilters] = useState<FiltersState>({
    search: "",
    status: "",
    order: "time_stamp"
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  async function loadReviews(nextFilters?: FiltersState) {
    const activeFilters = nextFilters ?? filters;
    const params = new URLSearchParams({
      id: String(listingId),
      dir: String(directoryTypeId)
    });

    if (activeFilters.search.trim() !== "") {
      params.set("search", activeFilters.search.trim());
    }
    if (activeFilters.status !== "") {
      params.set("status", activeFilters.status);
    }
    if (activeFilters.order !== "") {
      params.set("order", activeFilters.order);
    }

    const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-reviews?${params.toString()}`, {
      credentials: "include"
    });
    const json = (await response.json()) as ListingReviewsResponse | ListingReviewsErrorResponse;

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
      if (listingId <= 0 || directoryTypeId <= 0) {
        return;
      }

      setLoading(true);
      setError("");
      setMessage("");

      try {
        await loadReviews({
          search: "",
          status: "",
          order: "time_stamp"
        });
      } catch (requestError) {
        if (!cancelled) {
          const payload = requestError as ListingReviewsErrorResponse;
          setError(payload?.message || "No se pudieron cargar las opiniones.");
        }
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
  }, [apiBaseUrl, directoryTypeId, listingId]);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await loadReviews(filters);
    } catch (requestError) {
      const payload = requestError as ListingReviewsErrorResponse;
      setError(payload?.message || "No se pudo actualizar la lista.");
    } finally {
      setLoading(false);
    }
  }

  async function handleStateChange(reviewId: number, state: "A" | "D") {
    setUpdatingId(reviewId);
    setError("");
    setMessage("");

    const params = new URLSearchParams({
      id: String(listingId),
      dir: String(directoryTypeId)
    });

    try {
      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-reviews?${params.toString()}`, {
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
      const json = (await response.json()) as ListingReviewsResponse | ListingReviewsErrorResponse;

      if (!response.ok || json.status === "error") {
        const payload = json as ListingReviewsErrorResponse;
        setError(payload.message || "No se pudo actualizar la opinion.");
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
      setError("No se pudo actualizar la opinion.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
          Confianza y reputacion
        </p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]">
            <PanelIcon />
          </span>
          Opiniones del anuncio
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Revisa los comentarios recibidos y decide cuales se muestran publicamente en el detalle del anuncio.
        </p>
      </div>

      {loading ? (
        <section className="rounded-[1.6rem] border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="animate-pulse space-y-4">
            <div className="h-10 w-64 rounded-full bg-slate-200" />
            <div className="grid gap-4 md:grid-cols-3">
              <div className="h-24 rounded-[1.4rem] bg-slate-200" />
              <div className="h-24 rounded-[1.4rem] bg-slate-200" />
              <div className="h-24 rounded-[1.4rem] bg-slate-200" />
            </div>
            <div className="h-72 rounded-[1.4rem] bg-slate-200" />
          </div>
        </section>
      ) : null}

      {!loading && error ? (
        <div className="rounded-[1.25rem] border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700">
          {error}
        </div>
      ) : null}

      {!loading && data ? (
        <section className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-[1.25rem] border border-slate-200 bg-slate-50/70 px-5 py-4">
              <p className="text-sm font-medium text-slate-500">Total visible</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">{data.summary.total}</p>
            </div>
            <div className="rounded-[1.25rem] border border-amber-100 bg-amber-50 px-5 py-4">
              <p className="text-sm font-medium text-amber-700">Pendientes</p>
              <p className="mt-2 text-3xl font-bold text-amber-600">{data.summary.pending}</p>
            </div>
            <div className="rounded-[1.25rem] border border-emerald-100 bg-emerald-50 px-5 py-4">
              <p className="text-sm font-medium text-emerald-700">Aprobadas</p>
              <p className="mt-2 text-3xl font-bold text-emerald-600">{data.summary.approved}</p>
            </div>
            <div className="rounded-[1.25rem] border border-rose-100 bg-rose-50 px-5 py-4">
              <p className="text-sm font-medium text-rose-700">Desaprobadas</p>
              <p className="mt-2 text-3xl font-bold text-rose-600">{data.summary.denied}</p>
            </div>
          </div>

          <form className="mt-6 grid gap-4 xl:grid-cols-[1.4fr_0.7fr_0.8fr_auto]" onSubmit={handleSearch}>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Buscar opinion</label>
              <input
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#173f96] focus:ring-4 focus:ring-[#173f96]/10"
                onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
                placeholder="Autor, correo o titulo"
                value={filters.search}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Estado</label>
              <select
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#173f96] focus:ring-4 focus:ring-[#173f96]/10"
                onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}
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
                onChange={(event) => setFilters((current) => ({ ...current, order: event.target.value }))}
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
            <div className="mt-5 rounded-[1.1rem] border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-semibold text-emerald-700">
              {message}
            </div>
          ) : null}

          <div className="mt-6 space-y-4">
            {data.reviews.length > 0 ? (
              data.reviews.map((review) => (
                <article
                  key={review.review_id}
                  className="rounded-[1.4rem] border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#173f96]/30 hover:shadow-[0_18px_45px_rgba(15,23,42,0.08)]"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <RatingStars rating={review.rating} />
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusBadgeClass(review.status)}`}>
                          {review.status_label}
                        </span>
                      </div>
                      <h4 className="mt-3 text-lg font-semibold text-slate-900">{review.review_title || "Opinion sin titulo"}</h4>
                      <p className="mt-2 text-sm leading-7 text-slate-600">{review.review_body}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                        <span>{review.names || "Autor no visible"}</span>
                        {review.email ? <span>{review.email}</span> : null}
                        <span>{review.time_stamp}</span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      {(review.status === "P" || review.status === "D") ? (
                        <button
                          className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                          disabled={updatingId === review.review_id}
                          onClick={() => handleStateChange(review.review_id, "A")}
                          type="button"
                        >
                          <CheckBadgeIcon />
                          Aprobar
                        </button>
                      ) : null}
                      {(review.status === "P" || review.status === "A") ? (
                        <button
                          className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                          disabled={updatingId === review.review_id}
                          onClick={() => handleStateChange(review.review_id, "D")}
                          type="button"
                        >
                          Desaprobar
                        </button>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-[1.4rem] border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
                <p className="text-base font-semibold text-slate-900">Aun no hay opiniones para mostrar.</p>
                <p className="mt-2 text-sm text-slate-500">
                  Cuando tus visitantes dejen comentarios, apareceran aqui para su revision.
                </p>
              </div>
            )}
          </div>
        </section>
      ) : null}
    </section>
  );
}
