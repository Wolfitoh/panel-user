"use client";

import { useEffect, useState, type FormEvent } from "react";

import type { ErrorResponse, VideosResponse } from "../types";
import { FieldError } from "./field-error";
import { CheckBadgeIcon, PanelIcon, PlayIcon } from "./icons";

type VideosSectionProps = {
  apiBaseUrl: string;
  listingId: number;
  directoryTypeId: number;
};

type VideoFormValues = {
  title: string;
  code: string;
};

const EMPTY_VIDEO_FORM: VideoFormValues = {
  title: "",
  code: ""
};

export function VideosSection({
  apiBaseUrl,
  listingId,
  directoryTypeId
}: VideosSectionProps) {
  const [data, setData] = useState<VideosResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState(0);
  const [formValues, setFormValues] = useState<VideoFormValues>(EMPTY_VIDEO_FORM);

  useEffect(() => {
    const controller = new AbortController();

    async function loadVideos() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${apiBaseUrl}/userpanel/api/listing-videos?id=${listingId}&dir=${directoryTypeId}`,
          {
            credentials: "include",
            signal: controller.signal
          }
        );

        const json = (await response.json()) as VideosResponse | ErrorResponse;
        if (!response.ok || json.status === "error") {
          setData(null);
          setError("message" in json ? json.message : "No se pudieron cargar los videos.");
          return;
        }

        setData(json);
      } catch {
        if (!controller.signal.aborted) {
          setData(null);
          setError("No se pudo cargar el modulo de videos.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadVideos();
    return () => controller.abort();
  }, [apiBaseUrl, directoryTypeId, listingId]);

  function resetForm() {
    setEditingId(0);
    setFormValues(EMPTY_VIDEO_FORM);
    setFormErrors({});
  }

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
      formData.append("video_id", String(editingId));
      formData.append("title", formValues.title);
      formData.append("code", formValues.code);

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-videos`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as VideosResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo guardar el video.");
        setFormErrors("errors" in json && json.errors ? json.errors : {});
        return;
      }

      setData(json);
      setMessage(json.message);
      resetForm();
    } catch {
      setError("No se pudo guardar el video en este momento.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(idVideo: number) {
    if (!window.confirm("Se eliminara este video. Deseas continuar?")) {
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
      formData.append("video_id", String(idVideo));

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-videos`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as VideosResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo eliminar el video.");
        return;
      }

      setData(json);
      setMessage(json.message);
      if (editingId === idVideo) {
        resetForm();
      }
    } catch {
      setError("No se pudo eliminar el video en este momento.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
          Videos
        </p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]">
            <PlayIcon />
          </span>
          Refuerza tu anuncio con contenido audiovisual.
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Integra videos de YouTube para mostrar mejor tu propuesta, tus espacios o tu
          producto en funcionamiento.
        </p>
      </div>

      <section className="rounded-[1.25rem] border border-slate-200 bg-slate-50/80 px-4 py-4 shadow-none">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Buenas practicas</p>
        <ul className="mt-3 grid gap-2 text-sm leading-6 text-slate-600 md:grid-cols-3">
          <li className="flex items-start gap-2">
            <span className="mt-1 text-emerald-600">
              <CheckBadgeIcon />
            </span>
            <span>Elige titulos concretos para que el usuario sepa que va a ver.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 text-emerald-600">
              <CheckBadgeIcon />
            </span>
            <span>Prioriza videos cortos y enfocados en beneficios reales.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 text-emerald-600">
              <CheckBadgeIcon />
            </span>
            <span>Usa miniaturas claras para que la grilla se vea mas profesional.</span>
          </li>
        </ul>
      </section>

      <form
        className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm"
        onSubmit={handleSubmit}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {editingId > 0 ? "Editar video" : "Nuevo video"}
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Usa enlaces de YouTube para que la vista previa funcione correctamente.
            </p>
          </div>
          {data ? (
            <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">
              {data.videos.count} / {data.videos.limit || "sin limite"}
            </span>
          ) : null}
        </div>

        <div className="mt-5 grid gap-4">
          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="video_title">
              Titulo
            </label>
            <input
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="video_title"
              onChange={(event) => setFormValues((current) => ({ ...current, title: event.target.value }))}
              placeholder="Ejemplo: Recorrido rapido de nuestras instalaciones"
              type="text"
              value={formValues.title}
            />
            <FieldError message={formErrors.title} />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="video_code">
              Enlace de YouTube
            </label>
            <textarea
              className="mt-2 min-h-[140px] w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="video_code"
              onChange={(event) => setFormValues((current) => ({ ...current, code: event.target.value }))}
              placeholder="https://www.youtube.com/watch?v=..."
              value={formValues.code}
            />
            <FieldError message={formErrors.code} />
          </div>
        </div>

        {message ? (
          <p className="mt-4 rounded-[1rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            {message}
          </p>
        ) : null}
        {error ? (
          <p className="mt-4 rounded-[1rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {error}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.22)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={saving || (!editingId && !data?.videos.can_add_more)}
            type="submit"
          >
            {saving ? "Guardando..." : editingId > 0 ? "Actualizar video" : "Agregar video"}
          </button>
          {editingId > 0 ? (
            <button
              className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              onClick={resetForm}
              type="button"
            >
              Cancelar
            </button>
          ) : null}
        </div>
      </form>

      {loading ? (
        <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="animate-pulse space-y-4">
            <div className="h-40 rounded-[1.4rem] bg-slate-100" />
            <div className="h-40 rounded-[1.4rem] bg-slate-100" />
          </div>
        </div>
      ) : data?.videos.items.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {data.videos.items.map((item) => (
            <article
              className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm"
              key={item.id_video}
            >
              <div className="overflow-hidden rounded-[1.2rem] border border-slate-200 bg-slate-50">
                {item.embed_url ? (
                  <iframe
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="aspect-video w-full"
                    src={item.embed_url}
                    title={item.title}
                  />
                ) : (
                  <div className="flex aspect-video items-center justify-center text-slate-400">
                    <PlayIcon />
                  </div>
                )}
              </div>

              <h4 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h4>
              <p className="mt-2 truncate text-sm text-slate-500">{item.code}</p>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.18)] transition hover:-translate-y-0.5"
                  onClick={() => {
                    setEditingId(item.id_video);
                    setFormValues({ title: item.title, code: item.code });
                    setFormErrors({});
                    setMessage("");
                    setError("");
                  }}
                  type="button"
                >
                  Editar
                </button>
                <button
                  className="rounded-full border border-rose-200 px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
                  onClick={() => handleDelete(item.id_video)}
                  type="button"
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#173f96]/10 text-[#173f96]">
            <PanelIcon />
          </div>
          <p className="mt-4 text-lg font-semibold text-slate-900">
            Aun no has agregado videos.
          </p>
          <p className="mt-2 text-sm leading-7 text-slate-500">
            Un video bien elegido ayuda a explicar mejor tu propuesta y da mas confianza.
          </p>
        </div>
      )}
    </section>
  );
}
