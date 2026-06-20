"use client";

import { useEffect, useMemo, useState } from "react";

import type { ErrorResponse, ListingStatisticsResponse } from "../types";
import { ChartIcon, PanelIcon } from "./icons";

type StatisticsSectionProps = {
  apiBaseUrl: string;
  listingId: number;
  directoryTypeId: number;
};

export function StatisticsSection({
  apiBaseUrl,
  listingId,
  directoryTypeId
}: StatisticsSectionProps) {
  const [data, setData] = useState<ListingStatisticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadStatistics() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${apiBaseUrl}/userpanel/api/listing-statistics?id=${listingId}&dir=${directoryTypeId}`,
          { credentials: "include", signal: controller.signal }
        );

        const json = (await response.json()) as ListingStatisticsResponse | ErrorResponse;
        if (!response.ok || json.status === "error") {
          setData(null);
          setError("message" in json ? json.message : "No se pudieron cargar las estadisticas.");
          return;
        }

        setData(json);
      } catch {
        if (!controller.signal.aborted) {
          setData(null);
          setError("No se pudo cargar la pestaña de estadisticas.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadStatistics();
    return () => controller.abort();
  }, [apiBaseUrl, directoryTypeId, listingId]);

  const totals = useMemo(() => {
    if (!data) {
      return { current: 0, prior: 0, year: 0, lifetime: 0 };
    }

    return data.statistics.items.reduce(
      (accumulator, item) => ({
        current: accumulator.current + item.current_month,
        prior: accumulator.prior + item.prior_month,
        year: accumulator.year + item.year_to_date,
        lifetime: accumulator.lifetime + item.lifetime
      }),
      { current: 0, prior: 0, year: 0, lifetime: 0 }
    );
  }, [data]);

  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Estadisticas</p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]"><ChartIcon /></span>
          Sigue el rendimiento de tu anuncio con una vista mas clara.
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Revisa actividad reciente, comparacion mensual y acumulados para entender mejor como se esta moviendo tu publicacion.
        </p>
      </div>

      {loading ? (
        <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="animate-pulse space-y-4">
            <div className="h-24 rounded-[1.4rem] bg-slate-100" />
            <div className="h-56 rounded-[1.4rem] bg-slate-100" />
          </div>
        </div>
      ) : error ? (
        <div className="rounded-[1.6rem] border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-700 shadow-sm">
          {error}
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <article className="rounded-[1.4rem] border border-slate-200/80 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Mes actual</p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">{totals.current}</p>
              <p className="mt-2 text-sm text-slate-500">{data?.statistics.current_month.label}</p>
            </article>
            <article className="rounded-[1.4rem] border border-slate-200/80 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Mes anterior</p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">{totals.prior}</p>
              <p className="mt-2 text-sm text-slate-500">{data?.statistics.prior_month.label}</p>
            </article>
            <article className="rounded-[1.4rem] border border-slate-200/80 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Acumulado anual</p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">{totals.year}</p>
              <p className="mt-2 text-sm text-slate-500">Año {data?.statistics.year_to_date}</p>
            </article>
            <article className="rounded-[1.4rem] border border-slate-200/80 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Historico</p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">{totals.lifetime}</p>
              <p className="mt-2 text-sm text-slate-500">Desde la publicacion</p>
            </article>
          </div>

          {data?.statistics.items.length ? (
            <section className="overflow-hidden rounded-[1.6rem] border border-slate-200/80 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-5 py-4 text-left font-semibold text-slate-700">Actividad</th>
                      <th className="px-5 py-4 text-right font-semibold text-slate-700">Mes actual</th>
                      <th className="px-5 py-4 text-right font-semibold text-slate-700">Mes anterior</th>
                      <th className="px-5 py-4 text-right font-semibold text-slate-700">Año actual</th>
                      <th className="px-5 py-4 text-right font-semibold text-slate-700">Historico</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.statistics.items.map((item) => (
                      <tr key={item.id_activity} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4 font-medium text-slate-900">{item.name}</td>
                        <td className="px-5 py-4 text-right text-slate-700">{item.current_month}</td>
                        <td className="px-5 py-4 text-right text-slate-700">{item.prior_month}</td>
                        <td className="px-5 py-4 text-right text-slate-700">{item.year_to_date}</td>
                        <td className="px-5 py-4 text-right font-semibold text-slate-900">{item.lifetime}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : (
            <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#173f96]/10 text-[#173f96]"><PanelIcon /></div>
              <p className="mt-4 text-lg font-semibold text-slate-900">Todavia no hay actividad suficiente para mostrar aqui.</p>
              <p className="mt-2 text-sm leading-7 text-slate-500">Cuando tu anuncio reciba interacciones, esta pestaña empezara a reflejar el movimiento real.</p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
