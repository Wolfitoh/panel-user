"use client";

import { useEffect, useState, type FormEvent } from "react";

import type { ErrorResponse, HtmlPlayerResponse } from "../types";
import { FieldError } from "./field-error";
import { CheckBadgeIcon, CodeIcon, PanelIcon } from "./icons";

type HtmlPlayerSectionProps = {
  apiBaseUrl: string;
  listingId: number;
  directoryTypeId: number;
};

export function HtmlPlayerSection({
  apiBaseUrl,
  listingId,
  directoryTypeId
}: HtmlPlayerSectionProps) {
  const [data, setData] = useState<HtmlPlayerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [code, setCode] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadHtmlPlayer() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${apiBaseUrl}/userpanel/api/listing-html-player?id=${listingId}&dir=${directoryTypeId}`,
          {
            credentials: "include",
            signal: controller.signal
          }
        );

        const json = (await response.json()) as HtmlPlayerResponse | ErrorResponse;
        if (!response.ok || json.status === "error") {
          setData(null);
          setError("message" in json ? json.message : "No se pudo cargar el reproductor HTML.");
          return;
        }

        setData(json);
        setCode(json.html_player.code);
      } catch {
        if (!controller.signal.aborted) {
          setData(null);
          setError("No se pudo cargar el modulo HTML.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadHtmlPlayer();
    return () => controller.abort();
  }, [apiBaseUrl, directoryTypeId, listingId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    setFormErrors({});

    try {
      const formData = new FormData();
      formData.append("id", String(listingId));
      formData.append("dir", String(directoryTypeId));
      formData.append("code", code);

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-html-player`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as HtmlPlayerResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo guardar el bloque HTML.");
        setFormErrors("errors" in json && json.errors ? json.errors : {});
        return;
      }

      setData(json);
      setCode(json.html_player.code);
      setMessage(json.message);
    } catch {
      setError("No se pudo guardar el bloque HTML en este momento.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Se eliminara este bloque HTML. Deseas continuar?")) {
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const formData = new FormData();
      formData.append("id", String(listingId));
      formData.append("dir", String(directoryTypeId));
      formData.append("action", "delete");

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-html-player`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as HtmlPlayerResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo eliminar el bloque HTML.");
        return;
      }

      setData(json);
      setCode("");
      setMessage(json.message);
    } catch {
      setError("No se pudo eliminar el bloque HTML en este momento.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
          Reproductor HTML
        </p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]">
            <CodeIcon />
          </span>
          Inserta una pieza HTML personalizada dentro del anuncio.
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Este bloque sirve para embebidos o contenido especial cuando tu plan lo permite.
        </p>
      </div>

      <section className="rounded-[1.25rem] border border-slate-200 bg-slate-50/80 px-4 py-4 shadow-none">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Recomendaciones</p>
        <ul className="mt-3 grid gap-2 text-sm leading-6 text-slate-600 md:grid-cols-3">
          <li className="flex items-start gap-2">
            <span className="mt-1 text-emerald-600"><CheckBadgeIcon /></span>
            <span>Mantén el bloque compacto para que cargue rápido.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 text-emerald-600"><CheckBadgeIcon /></span>
            <span>No excedas los {data?.html_player.max_length ?? 3000} caracteres.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 text-emerald-600"><CheckBadgeIcon /></span>
            <span>Verifica la vista previa para evitar cortes o scroll innecesario.</span>
          </li>
        </ul>
      </section>

      <form className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">Codigo HTML</p>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Archivo generado: {data?.html_player.file_name ?? `${listingId}.html`}
            </p>
          </div>
          <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">
            {Math.max((data?.html_player.max_length ?? 3000) - code.length, 0)} caracteres disponibles
          </span>
        </div>

        <div className="mt-5">
          <textarea
            className="min-h-[260px] w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 font-mono text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
            onChange={(event) => setCode(event.target.value)}
            placeholder="<div>Tu bloque HTML aqui</div>"
            value={code}
          />
          <FieldError message={formErrors.code} />
        </div>

        {message ? <p className="mt-4 rounded-[1rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{message}</p> : null}
        {error ? <p className="mt-4 rounded-[1rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p> : null}

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.22)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={saving}
            type="submit"
          >
            {saving ? "Guardando..." : "Guardar bloque"}
          </button>
          {data?.html_player.available ? (
            <button
              className="rounded-full border border-rose-200 px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
              onClick={handleDelete}
              type="button"
            >
              Eliminar
            </button>
          ) : null}
        </div>
      </form>

      {loading ? (
        <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="animate-pulse space-y-4">
            <div className="h-40 rounded-[1.4rem] bg-slate-100" />
          </div>
        </div>
      ) : data?.html_player.available && data.html_player.url ? (
        <section className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-slate-900">Vista previa</p>
          <div className="mt-4 overflow-hidden rounded-[1.2rem] border border-slate-200 bg-slate-50">
            <iframe className="min-h-[220px] w-full" src={data.html_player.url} title="Vista previa HTML" />
          </div>
        </section>
      ) : (
        <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#173f96]/10 text-[#173f96]">
            <PanelIcon />
          </div>
          <p className="mt-4 text-lg font-semibold text-slate-900">Aun no hay un bloque HTML creado.</p>
          <p className="mt-2 text-sm leading-7 text-slate-500">Guarda contenido para activar la vista previa en esta seccion.</p>
        </div>
      )}
    </section>
  );
}
