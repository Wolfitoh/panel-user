"use client";

import { useEffect, useState, type FormEvent } from "react";

import type { EditorImagesResponse, ErrorResponse, EditorImageItem } from "../types";
import { FieldError } from "./field-error";
import { CheckBadgeIcon, ImageIcon, PanelIcon } from "./icons";

type EditorImagesSectionProps = {
  apiBaseUrl: string;
  listingId: number;
  directoryTypeId: number;
};

export function EditorImagesSection({
  apiBaseUrl,
  listingId,
  directoryTypeId
}: EditorImagesSectionProps) {
  const [data, setData] = useState<EditorImagesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState(0);
  const [name, setName] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadImages() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${apiBaseUrl}/userpanel/api/listing-editor-images?id=${listingId}&dir=${directoryTypeId}`,
          { credentials: "include", signal: controller.signal }
        );

        const json = (await response.json()) as EditorImagesResponse | ErrorResponse;
        if (!response.ok || json.status === "error") {
          setData(null);
          setError("message" in json ? json.message : "No se pudieron cargar las imagenes.");
          return;
        }

        setData(json);
      } catch {
        if (!controller.signal.aborted) {
          setData(null);
          setError("No se pudo cargar la biblioteca de imagenes.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadImages();
    return () => controller.abort();
  }, [apiBaseUrl, directoryTypeId, listingId]);

  function resetForm() {
    setEditingId(0);
    setName("");
    setImageFile(null);
    setFormErrors({});
  }

  function startEdit(item: EditorImageItem) {
    setEditingId(item.id_picture);
    setName(item.name);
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
      formData.append("image_id", String(editingId));
      formData.append("name", name);
      if (imageFile) {
        formData.append("image", imageFile);
      }

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-editor-images`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as EditorImagesResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo guardar la imagen.");
        setFormErrors("errors" in json && json.errors ? json.errors : {});
        return;
      }

      setData(json);
      setMessage(json.message);
      resetForm();
    } catch {
      setError("No se pudo guardar la imagen en este momento.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(idPicture: number) {
    if (!window.confirm("Se eliminara esta imagen. Deseas continuar?")) {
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
      formData.append("image_id", String(idPicture));

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-editor-images`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as EditorImagesResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo eliminar la imagen.");
        return;
      }

      setData(json);
      setMessage(json.message);
      if (editingId === idPicture) {
        resetForm();
      }
    } catch {
      setError("No se pudo eliminar la imagen en este momento.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
          Imagenes para editor HTML
        </p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]">
            <ImageIcon />
          </span>
          Ten a la mano tus imagenes para enriquecer contenido HTML.
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Esta biblioteca te ayuda a ordenar recursos visuales del anuncio y reutilizarlos cuando
          armes contenido mas personalizado.
        </p>
      </div>

      <section className="rounded-[1.25rem] border border-slate-200 bg-slate-50/80 px-4 py-4 shadow-none">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Recomendaciones</p>
        <ul className="mt-3 grid gap-2 text-sm leading-6 text-slate-600 md:grid-cols-3">
          <li className="flex items-start gap-2"><span className="mt-1 text-emerald-600"><CheckBadgeIcon /></span><span>Usa nombres claros para encontrarlas rapido.</span></li>
          <li className="flex items-start gap-2"><span className="mt-1 text-emerald-600"><CheckBadgeIcon /></span><span>Mantén pesos livianos para que el contenido cargue mejor.</span></li>
          <li className="flex items-start gap-2"><span className="mt-1 text-emerald-600"><CheckBadgeIcon /></span><span>Formato sugerido: JPG o PNG en buena calidad.</span></li>
        </ul>
      </section>

      <form className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">{editingId > 0 ? "Editar imagen" : "Nueva imagen"}</p>
            <p className="mt-1 text-sm leading-6 text-slate-500">Sube una imagen y dejala lista para reutilizarla dentro del anuncio.</p>
          </div>
          {data ? (
            <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">
              {data.images.count} / {data.images.limit}
            </span>
          ) : null}
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="editor_image_name">Nombre</label>
            <input
              id="editor_image_name"
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              onChange={(event) => setName(event.target.value)}
              placeholder="Ejemplo: Banner lateral azul"
              type="text"
              value={name}
            />
            <FieldError message={formErrors.name} />
          </div>

          <div>
            <span className="text-sm font-semibold text-slate-900">Archivo</span>
            <label className="mt-2 flex min-h-[118px] cursor-pointer flex-col items-center justify-center rounded-[1.2rem] border border-dashed border-[#2563eb]/35 bg-[#f8fbff] px-4 py-5 text-center transition hover:border-[#2563eb] hover:bg-[#eff6ff]">
              <span className="text-sm font-semibold text-slate-700">{imageFile ? imageFile.name : editingId > 0 ? "Reemplazar imagen" : "Elegir imagen"}</span>
              <span className="mt-2 text-xs text-slate-500">JPG, PNG o GIF</span>
              <input
                accept=".jpg,.jpeg,.png,.gif,image/jpeg,image/png,image/gif"
                className="hidden"
                onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
                type="file"
              />
            </label>
            <FieldError message={formErrors.image} />
          </div>
        </div>

        {message ? <p className="mt-4 rounded-[1rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{message}</p> : null}
        {error ? <p className="mt-4 rounded-[1rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p> : null}

        <div className="mt-5 flex flex-wrap gap-3">
          <button className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.22)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70" disabled={saving || (!editingId && !data?.images.can_add_more)} type="submit">
            {saving ? "Guardando..." : editingId > 0 ? "Actualizar imagen" : "Agregar imagen"}
          </button>
          {editingId > 0 ? (
            <button className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50" onClick={resetForm} type="button">
              Cancelar
            </button>
          ) : null}
        </div>
      </form>

      {loading ? (
        <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-6 shadow-sm"><div className="animate-pulse space-y-4"><div className="h-40 rounded-[1.4rem] bg-slate-100" /></div></div>
      ) : data?.images.items.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {data.images.items.map((item) => (
            <article className="min-w-0 overflow-hidden rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm" key={item.id_picture}>
              <div className="overflow-hidden rounded-[1.2rem] border border-slate-200 bg-slate-50">
                <img
                  alt={item.name}
                  className="block aspect-[16/10] h-full w-full max-w-full object-cover"
                  src={item.thumbnail_url || item.url}
                />
              </div>
              <h4 className="mt-4 min-w-0 text-lg font-semibold text-slate-900">{item.name}</h4>
              <p className="mt-2 truncate text-sm text-slate-500">{item.url}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.18)] transition hover:-translate-y-0.5" onClick={() => startEdit(item)} type="button">Editar</button>
                <a className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50" href={item.url} rel="noreferrer" target="_blank">Abrir</a>
                <button className="rounded-full border border-rose-200 px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50" onClick={() => handleDelete(item.id_picture)} type="button">Eliminar</button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#173f96]/10 text-[#173f96]"><PanelIcon /></div>
          <p className="mt-4 text-lg font-semibold text-slate-900">Aun no tienes imagenes guardadas.</p>
          <p className="mt-2 text-sm leading-7 text-slate-500">Agrega las primeras piezas visuales que luego quieras reutilizar dentro del contenido HTML.</p>
        </div>
      )}
    </section>
  );
}
