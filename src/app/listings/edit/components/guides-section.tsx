"use client";

import { useEffect, useState } from "react";

import type { ErrorResponse, GuidesResponse } from "../types";
import { CheckBadgeIcon, PanelIcon, TruckIcon } from "./icons";

type GuidesSectionProps = {
  apiBaseUrl: string;
  listingId: number;
  directoryTypeId: number;
  moduleKey: string;
  title: string;
};

export function GuidesSection({
  apiBaseUrl,
  listingId,
  directoryTypeId,
  moduleKey,
  title
}: GuidesSectionProps) {
  const [data, setData] = useState<GuidesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadGuides() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${apiBaseUrl}/userpanel/api/listing-guides?id=${listingId}&dir=${directoryTypeId}&module=${encodeURIComponent(moduleKey)}`,
          { credentials: "include", signal: controller.signal }
        );

        const json = (await response.json()) as GuidesResponse | ErrorResponse;
        if (!response.ok || json.status === "error") {
          setData(null);
          setError("message" in json ? json.message : "No se pudo cargar la integracion de guias.");
          return;
        }

        setData(json);
      } catch {
        if (!controller.signal.aborted) {
          setData(null);
          setError("No se pudo conectar con la integracion de guias.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadGuides();
    return () => controller.abort();
  }, [apiBaseUrl, directoryTypeId, listingId, moduleKey]);

  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">{title}</p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]"><TruckIcon /></span>
          Gestiona tus guias de remision desde una integracion dedicada.
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Accede a la plataforma externa con la informacion de tu anuncio ya validada para continuar
          con el flujo de traslado y control documentario.
        </p>
      </div>

      <section className="rounded-[1.25rem] border border-slate-200 bg-slate-50/80 px-4 py-4 shadow-none">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Antes de continuar</p>
        <ul className="mt-3 grid gap-2 text-sm leading-6 text-slate-600 md:grid-cols-3">
          <li className="flex items-start gap-2"><span className="mt-1 text-emerald-600"><CheckBadgeIcon /></span><span>Verifica que tu RUC esté correcto y vigente.</span></li>
          <li className="flex items-start gap-2"><span className="mt-1 text-emerald-600"><CheckBadgeIcon /></span><span>Usa un correo activo para recibir avisos y confirmaciones.</span></li>
          <li className="flex items-start gap-2"><span className="mt-1 text-emerald-600"><CheckBadgeIcon /></span><span>Abre la gestion en una pestaña nueva para no perder avances en tu panel.</span></li>
        </ul>
      </section>

      {loading ? (
        <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="animate-pulse space-y-4">
            <div className="h-40 rounded-[1.4rem] bg-slate-100" />
          </div>
        </div>
      ) : error ? (
        <div className="rounded-[1.6rem] border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-700 shadow-sm">
          {error}
        </div>
      ) : data?.guides.available ? (
        <div className="grid gap-5 lg:grid-cols-[1fr_0.75fr]">
          <section className="rounded-[1.6rem] border border-slate-200/80 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-900">Acceso listo</p>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Tu anuncio ya tiene la informacion minima necesaria para entrar al sistema de guias.
            </p>

            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.1rem] border border-slate-200 bg-slate-50 px-4 py-4">
                <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">RUC</dt>
                <dd className="mt-2 text-base font-semibold text-slate-900">{data.guides.ruc}</dd>
              </div>
              <div className="rounded-[1.1rem] border border-slate-200 bg-slate-50 px-4 py-4">
                <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Correo</dt>
                <dd className="mt-2 text-base font-semibold text-slate-900 break-all">{data.guides.email}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.22)] transition hover:-translate-y-0.5"
                href={data.guides.launch_url}
                rel="noreferrer"
                target="_blank"
              >
                Ir a gestion de guias
              </a>
            </div>
          </section>

          <section className="rounded-[1.6rem] border border-slate-200/80 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-900">Lo que sigue</p>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              Desde la plataforma externa podras completar datos de traslado, transportista y soporte documentario.
            </p>
            <div className="mt-5 rounded-[1.2rem] border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-7 text-slate-600">
              {data.guides.message}
            </div>
          </section>
        </div>
      ) : (
        <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#173f96]/10 text-[#173f96]"><PanelIcon /></div>
          <p className="mt-4 text-lg font-semibold text-slate-900">Aun no se puede abrir esta integracion.</p>
          <p className="mt-2 text-sm leading-7 text-slate-500">{data?.guides.message ?? "Faltan datos para continuar."}</p>
        </div>
      )}
    </section>
  );
}
