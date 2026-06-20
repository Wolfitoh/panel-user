"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

import type { DocumentItem, DocumentsResponse, ErrorResponse } from "../types";
import { FieldError } from "./field-error";
import { CheckBadgeIcon, FileIcon, ImageIcon, PanelIcon } from "./icons";

type DocumentsSectionProps = {
  apiBaseUrl: string;
  listingId: number;
  directoryTypeId: number;
};

type DocumentFormValues = {
  title: string;
  keywords: string;
  type_docu: string;
};

const EMPTY_FORM: DocumentFormValues = {
  title: "",
  keywords: "",
  type_docu: "O"
};

function getFileNameFromPath(path: string) {
  const segments = path.split("/");
  return segments[segments.length - 1] ?? path;
}

function getFileExtension(path: string) {
  const fileName = getFileNameFromPath(path);
  const parts = fileName.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : "DOC";
}

export function DocumentsSection({
  apiBaseUrl,
  listingId,
  directoryTypeId
}: DocumentsSectionProps) {
  const [data, setData] = useState<DocumentsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState(0);
  const [formValues, setFormValues] = useState<DocumentFormValues>(EMPTY_FORM);
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [removeCurrentImage, setRemoveCurrentImage] = useState(false);

  const editingItem = useMemo(
    () => data?.documents.items.find((item) => item.id_document === editingId) ?? null,
    [data, editingId]
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadDocuments() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${apiBaseUrl}/userpanel/api/listing-documents?id=${listingId}&dir=${directoryTypeId}`,
          {
            credentials: "include",
            signal: controller.signal
          }
        );

        const json = (await response.json()) as DocumentsResponse | ErrorResponse;
        if (!response.ok || json.status === "error") {
          setData(null);
          setError("message" in json ? json.message : "No se pudieron cargar los documentos.");
          return;
        }

        setData(json);
      } catch {
        if (!controller.signal.aborted) {
          setData(null);
          setError("No se pudo cargar el modulo de documentos.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDocuments();
    return () => controller.abort();
  }, [apiBaseUrl, directoryTypeId, listingId]);

  function resetForm() {
    setEditingId(0);
    setFormValues(EMPTY_FORM);
    setDocumentFile(null);
    setImageFile(null);
    setRemoveCurrentImage(false);
    setFormErrors({});
  }

  function startEdit(item: DocumentItem) {
    setEditingId(item.id_document);
    setFormValues({
      title: item.title,
      keywords: item.keywords,
      type_docu: item.type_docu || "O"
    });
    setDocumentFile(null);
    setImageFile(null);
    setRemoveCurrentImage(false);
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
      formData.append("document_id", String(editingId));
      formData.append("title", formValues.title);
      formData.append("keywords", formValues.keywords);
      formData.append("type_docu", formValues.type_docu);
      if (removeCurrentImage) {
        formData.append("delete_image", "1");
      }
      if (documentFile) {
        formData.append("document", documentFile);
      }
      if (imageFile) {
        formData.append("image", imageFile);
      }

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-documents`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as DocumentsResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo guardar el documento.");
        setFormErrors("errors" in json && json.errors ? json.errors : {});
        return;
      }

      setData(json);
      setMessage(json.message);
      resetForm();
    } catch {
      setError("No se pudo guardar el documento en este momento.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(idDocument: number) {
    if (!window.confirm("Se eliminara este documento. Deseas continuar?")) {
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
      formData.append("document_id", String(idDocument));

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-documents`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as DocumentsResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo eliminar el documento.");
        return;
      }

      setData(json);
      setMessage(json.message);
      if (editingId === idDocument) {
        resetForm();
      }
    } catch {
      setError("No se pudo eliminar el documento en este momento.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
          Documentos
        </p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]">
            <FileIcon />
          </span>
          Comparte material descargable con una presentacion ordenada.
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Agrega brochures, menus, flyers u otros archivos para complementar la informacion
          de tu anuncio sin saturar la descripcion principal.
        </p>
      </div>

      <section className="rounded-[1.25rem] border border-slate-200 bg-slate-50/80 px-4 py-4 shadow-none">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
          Recomendaciones
        </p>
        <ul className="mt-3 grid gap-2 text-sm leading-6 text-slate-600 md:grid-cols-3">
          <li className="flex items-start gap-2">
            <span className="mt-1 text-emerald-600">
              <CheckBadgeIcon />
            </span>
            <span>Usa titulos descriptivos para que el archivo se entienda antes de abrirlo.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 text-emerald-600">
              <CheckBadgeIcon />
            </span>
            <span>Agrega una portada si quieres que la grilla se vea mas visual y cuidada.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 text-emerald-600">
              <CheckBadgeIcon />
            </span>
            <span>
              Portada sugerida: hasta {data?.documents.image_rules.max_width ?? 0}px x{" "}
              {data?.documents.image_rules.max_height ?? 0}px y{" "}
              {data?.documents.image_rules.max_size_kb ?? 0} KB.
            </span>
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
              {editingId > 0 ? "Editar documento" : "Nuevo documento"}
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Sube el archivo principal y, si quieres, una imagen para presentarlo mejor.
            </p>
          </div>
          {data ? (
            <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">
              {data.documents.count} / {data.documents.limit || "sin limite"}
            </span>
          ) : null}
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <label className="text-sm font-semibold text-slate-900" htmlFor="document_title">
              Titulo
            </label>
            <input
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="document_title"
              onChange={(event) =>
                setFormValues((current) => ({ ...current, title: event.target.value }))
              }
              placeholder="Ejemplo: Brochure corporativo 2026"
              type="text"
              value={formValues.title}
            />
            <FieldError message={formErrors.title} />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="document_type">
              Tipo de documento
            </label>
            <select
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="document_type"
              onChange={(event) =>
                setFormValues((current) => ({ ...current, type_docu: event.target.value }))
              }
              value={formValues.type_docu}
            >
              {(data?.documents.type_options ?? []).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="document_keywords">
              Palabras clave
            </label>
            <input
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="document_keywords"
              onChange={(event) =>
                setFormValues((current) => ({ ...current, keywords: event.target.value }))
              }
              placeholder="Ejemplo: catalogo, servicios, pdf"
              type="text"
              value={formValues.keywords}
            />
          </div>

          <div>
            <span className="text-sm font-semibold text-slate-900">Archivo principal</span>
            <label className="mt-2 flex min-h-[118px] cursor-pointer flex-col items-center justify-center rounded-[1.2rem] border border-dashed border-[#2563eb]/35 bg-[#f8fbff] px-4 py-5 text-center transition hover:border-[#2563eb] hover:bg-[#eff6ff]">
              <span className="text-sm font-semibold text-slate-700">
                {documentFile ? documentFile.name : editingItem?.path ? "Reemplazar archivo" : "Elegir archivo"}
              </span>
              <span className="mt-2 text-xs text-slate-500">
                PDF, Word, Excel, HTML o imagen
              </span>
              <input
                accept=".pdf,.html,.xls,.xlsx,.doc,.docx,.jpg,.jpeg,.gif,.png"
                className="hidden"
                onChange={(event) => setDocumentFile(event.target.files?.[0] ?? null)}
                type="file"
              />
            </label>
            {editingItem?.path ? (
              <p className="mt-2 text-xs leading-6 text-slate-500">
                Actual: {getFileNameFromPath(editingItem.path)}
              </p>
            ) : null}
            <FieldError message={formErrors.document} />
          </div>

          <div>
            <span className="text-sm font-semibold text-slate-900">Portada opcional</span>
            <label className="mt-2 flex min-h-[118px] cursor-pointer flex-col items-center justify-center rounded-[1.2rem] border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center transition hover:border-[#2563eb] hover:bg-[#eff6ff]">
              <span className="text-sm font-semibold text-slate-700">
                {imageFile ? imageFile.name : editingItem?.image_url ? "Reemplazar portada" : "Elegir portada"}
              </span>
              <span className="mt-2 text-xs text-slate-500">JPG, PNG o GIF</span>
              <input
                accept=".jpg,.jpeg,.png,.gif,image/jpeg,image/png,image/gif"
                className="hidden"
                onChange={(event) => {
                  setImageFile(event.target.files?.[0] ?? null);
                  setRemoveCurrentImage(false);
                }}
                type="file"
              />
            </label>
            {editingItem?.image_url ? (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="text-xs text-slate-500">
                  Ya tienes una portada guardada para este documento.
                </span>
                <button
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    removeCurrentImage
                      ? "border-rose-200 bg-rose-50 text-rose-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  }`}
                  onClick={() => setRemoveCurrentImage((current) => !current)}
                  type="button"
                >
                  {removeCurrentImage ? "Se quitara al guardar" : "Quitar portada actual"}
                </button>
              </div>
            ) : null}
            <FieldError message={formErrors.image} />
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
            disabled={saving || (!editingId && !data?.documents.can_add_more)}
            type="submit"
          >
            {saving ? "Guardando..." : editingId > 0 ? "Actualizar documento" : "Agregar documento"}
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
      ) : data?.documents.items.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {data.documents.items.map((item) => (
            <article
              className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm"
              key={item.id_document}
            >
              <div className="overflow-hidden rounded-[1.2rem] border border-slate-200 bg-slate-50">
                {item.image_url ? (
                  <img
                    alt={item.title}
                    className="aspect-[16/10] w-full object-cover"
                    src={item.image_url}
                  />
                ) : (
                  <div className="flex aspect-[16/10] flex-col items-center justify-center gap-3 text-slate-400">
                    <div className="rounded-full bg-slate-100 p-4 text-slate-500">
                      <ImageIcon />
                    </div>
                    <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Sin portada
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#173f96] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-white">
                  {item.type_label}
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  {getFileExtension(item.path)}
                </span>
              </div>

              <h4 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h4>
              {item.keywords ? (
                <p className="mt-2 text-sm leading-7 text-slate-600">{item.keywords}</p>
              ) : (
                <p className="mt-2 text-sm leading-7 text-slate-500">
                  Este documento no tiene palabras clave registradas todavia.
                </p>
              )}

              <div className="mt-4 rounded-[1rem] border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Archivo
                </p>
                <a
                  className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#173f96] hover:underline"
                  href={item.url}
                  rel="noreferrer"
                  target="_blank"
                >
                  <FileIcon />
                  {getFileNameFromPath(item.path)}
                </a>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.18)] transition hover:-translate-y-0.5"
                  onClick={() => startEdit(item)}
                  type="button"
                >
                  Editar
                </button>
                <a
                  className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  href={item.url}
                  rel="noreferrer"
                  target="_blank"
                >
                  Abrir
                </a>
                <button
                  className="rounded-full border border-rose-200 px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
                  onClick={() => handleDelete(item.id_document)}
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
            Aun no has agregado documentos.
          </p>
          <p className="mt-2 text-sm leading-7 text-slate-500">
            Sube material descargable para reforzar tu propuesta con archivos listos para consultar.
          </p>
        </div>
      )}
    </section>
  );
}
