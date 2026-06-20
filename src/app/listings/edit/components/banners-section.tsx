"use client";

import { useEffect, useState, type FormEvent } from "react";

import type { BannerItem, BannersResponse, ErrorResponse } from "../types";
import { FieldError } from "./field-error";
import { CheckBadgeIcon, MegaphoneIcon, PanelIcon } from "./icons";

type BannersSectionProps = {
  apiBaseUrl: string;
  listingId: number;
  directoryTypeId: number;
};

type BannerFormValues = {
  title: string;
  url_external: string;
  expire_date: string;
  types_banner: string;
};

const EMPTY_FORM: BannerFormValues = {
  title: "",
  url_external: "",
  expire_date: "",
  types_banner: "1"
};

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

export function BannersSection({
  apiBaseUrl,
  listingId,
  directoryTypeId
}: BannersSectionProps) {
  const [data, setData] = useState<BannersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState(0);
  const [formValues, setFormValues] = useState<BannerFormValues>(EMPTY_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBanners() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${apiBaseUrl}/userpanel/api/listing-banners?id=${listingId}&dir=${directoryTypeId}`,
          { credentials: "include", signal: controller.signal }
        );

        const json = (await response.json()) as BannersResponse | ErrorResponse;
        if (!response.ok || json.status === "error") {
          setData(null);
          setError("message" in json ? json.message : "No se pudieron cargar los banners.");
          return;
        }

        setData(json);
        if (json.banners.type_options[0]) {
          setFormValues((current) => ({
            ...current,
            types_banner: current.types_banner || json.banners.type_options[0].value
          }));
        }
      } catch {
        if (!controller.signal.aborted) {
          setData(null);
          setError("No se pudo cargar el modulo de banners.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBanners();
    return () => controller.abort();
  }, [apiBaseUrl, directoryTypeId, listingId]);

  function resetForm() {
    setEditingId(0);
    setFormValues({
      ...EMPTY_FORM,
      types_banner: data?.banners.type_options[0]?.value ?? "1"
    });
    setImageFile(null);
    setFormErrors({});
  }

  function startEdit(item: BannerItem) {
    setEditingId(item.id_banner);
    setFormValues({
      title: item.title,
      url_external: item.url_external,
      expire_date: item.expire_date,
      types_banner: item.types_banner
    });
    setImageFile(null);
    setFormErrors({});
    setMessage("");
    setError("");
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
      formData.append("banner_id", String(editingId));
      formData.append("title", formValues.title);
      formData.append("url_external", formValues.url_external);
      formData.append("expire_date", formValues.expire_date);
      formData.append("types_banner", formValues.types_banner);
      if (imageFile) {
        formData.append("image", imageFile);
      }

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-banners`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as BannersResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo guardar el banner.");
        setFormErrors("errors" in json && json.errors ? json.errors : {});
        return;
      }

      setData(json);
      setMessage(json.message);
      resetForm();
    } catch {
      setError("No se pudo guardar el banner en este momento.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(idBanner: number) {
    if (!window.confirm("Se eliminara este banner. Deseas continuar?")) {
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
      formData.append("banner_id", String(idBanner));

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-banners`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as BannersResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo eliminar el banner.");
        return;
      }

      setData(json);
      setMessage(json.message);
      if (editingId === idBanner) {
        resetForm();
      }
    } catch {
      setError("No se pudo eliminar el banner en este momento.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(idBanner: number) {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const formData = new FormData();
      formData.append("id", String(listingId));
      formData.append("dir", String(directoryTypeId));
      formData.append("action", "toggle_active");
      formData.append("banner_id", String(idBanner));

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-banners`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as BannersResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo actualizar el banner.");
        return;
      }

      setData(json);
      setMessage(json.message);
    } catch {
      setError("No se pudo actualizar el banner en este momento.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Banners</p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]"><MegaphoneIcon /></span>
          Destaca espacios promocionales dentro de tu anuncio.
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Sube banners para columna, cabecera o popup según lo que tu plan tenga disponible y
          haz seguimiento básico de vistas y clics.
        </p>
      </div>

      <section className="rounded-[1.25rem] border border-slate-200 bg-slate-50/80 px-4 py-4 shadow-none">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Disponibilidad</p>
        <ul className="mt-3 grid gap-2 text-sm leading-6 text-slate-600 md:grid-cols-3">
          {(data?.banners.type_options ?? []).map((option) => (
            <li className="flex items-start gap-2" key={option.value}>
              <span className="mt-1 text-emerald-600"><CheckBadgeIcon /></span>
              <span>{option.label}: {option.available} disponible(s) de {option.limit}</span>
            </li>
          ))}
        </ul>
      </section>

      <form className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">{editingId > 0 ? "Editar banner" : "Nuevo banner"}</p>
            <p className="mt-1 text-sm leading-6 text-slate-500">Define la pieza visual, su destino y su vigencia.</p>
          </div>
          {data ? <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">{data.banners.count} registrados</span> : null}
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <label className="text-sm font-semibold text-slate-900" htmlFor="banner_title">Titulo</label>
            <input id="banner_title" className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]" onChange={(event) => setFormValues((current) => ({ ...current, title: event.target.value }))} placeholder="Ejemplo: Campaña de temporada abril" type="text" value={formValues.title} />
            <FieldError message={formErrors.title} />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="banner_url_external">URL de destino</label>
            <input id="banner_url_external" className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]" onChange={(event) => setFormValues((current) => ({ ...current, url_external: event.target.value }))} placeholder="https://..." type="text" value={formValues.url_external} />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="banner_expire_date">Vigente hasta</label>
            <input id="banner_expire_date" className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]" min={getTodayDate()} onChange={(event) => setFormValues((current) => ({ ...current, expire_date: event.target.value }))} type="date" value={formValues.expire_date} />
            <FieldError message={formErrors.expire_date} />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="banner_type">Tipo de banner</label>
            <select id="banner_type" className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]" onChange={(event) => setFormValues((current) => ({ ...current, types_banner: event.target.value }))} value={formValues.types_banner}>
              {(data?.banners.type_options ?? []).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label} ({option.available} disponible)
                </option>
              ))}
            </select>
            <FieldError message={formErrors.types_banner} />
          </div>

          <div>
            <span className="text-sm font-semibold text-slate-900">Imagen</span>
            <label className="mt-2 flex min-h-[118px] cursor-pointer flex-col items-center justify-center rounded-[1.2rem] border border-dashed border-[#2563eb]/35 bg-[#f8fbff] px-4 py-5 text-center transition hover:border-[#2563eb] hover:bg-[#eff6ff]">
              <span className="text-sm font-semibold text-slate-700">{imageFile ? imageFile.name : editingId > 0 ? "Reemplazar banner" : "Elegir imagen"}</span>
              <span className="mt-2 text-xs text-slate-500">JPG, PNG o GIF</span>
              <input accept=".jpg,.jpeg,.png,.gif,image/jpeg,image/png,image/gif" className="hidden" onChange={(event) => setImageFile(event.target.files?.[0] ?? null)} type="file" />
            </label>
            <FieldError message={formErrors.image} />
          </div>
        </div>

        {message ? <p className="mt-4 rounded-[1rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{message}</p> : null}
        {error ? <p className="mt-4 rounded-[1rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p> : null}

        <div className="mt-5 flex flex-wrap gap-3">
          <button className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.22)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70" disabled={saving} type="submit">
            {saving ? "Guardando..." : editingId > 0 ? "Actualizar banner" : "Agregar banner"}
          </button>
          {editingId > 0 ? <button className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50" onClick={resetForm} type="button">Cancelar</button> : null}
        </div>
      </form>

      {loading ? (
        <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-6 shadow-sm"><div className="animate-pulse space-y-4"><div className="h-40 rounded-[1.4rem] bg-slate-100" /></div></div>
      ) : data?.banners.items.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {data.banners.items.map((item) => (
            <article className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm" key={item.id_banner}>
              <div className="overflow-hidden rounded-[1.2rem] border border-slate-200 bg-slate-50">
                <img alt={item.title} className="aspect-[16/10] w-full object-cover" src={item.thumbnail_url || item.url} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#173f96] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-white">{item.type_label}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${item.active === "Y" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>{item.active === "Y" ? "Activo" : "Pausado"}</span>
              </div>
              <h4 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h4>
              <dl className="mt-4 grid gap-3 text-sm text-slate-600">
                <div className="flex items-center justify-between gap-3"><dt className="font-semibold text-slate-900">Vigencia</dt><dd>{item.expire_date || "Sin fecha"}</dd></div>
                <div className="flex items-center justify-between gap-3"><dt className="font-semibold text-slate-900">Vistas</dt><dd>{item.count_views}</dd></div>
                <div className="flex items-center justify-between gap-3"><dt className="font-semibold text-slate-900">Clicks</dt><dd>{item.count_clicks}</dd></div>
              </dl>
              {item.max_views > 0 && item.count_views >= item.max_views ? (
                <p className="mt-4 rounded-[1rem] border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">Este banner ya alcanzo el maximo de vistas permitido para su tipo.</p>
              ) : null}
              <div className="mt-5 flex flex-wrap gap-3">
                <button className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.18)] transition hover:-translate-y-0.5" onClick={() => startEdit(item)} type="button">Editar</button>
                <button className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50" onClick={() => handleToggleActive(item.id_banner)} type="button">{item.active === "Y" ? "Pausar" : "Activar"}</button>
                <button className="rounded-full border border-rose-200 px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50" onClick={() => handleDelete(item.id_banner)} type="button">Eliminar</button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#173f96]/10 text-[#173f96]"><PanelIcon /></div>
          <p className="mt-4 text-lg font-semibold text-slate-900">Aun no has creado banners.</p>
          <p className="mt-2 text-sm leading-7 text-slate-500">Sube la primera pieza para aprovechar espacios promocionales dentro del anuncio.</p>
        </div>
      )}
    </section>
  );
}
