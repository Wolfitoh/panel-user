"use client";

import type { FormEvent, SyntheticEvent } from "react";

import type { GalleryResponse } from "../types";
import { ImageIcon, PanelIcon } from "./icons";

type GalleryDraft = {
  name: string;
  feature: boolean;
};

type GallerySectionProps = {
  galleryData: GalleryResponse | null;
  galleryLoading: boolean;
  gallerySaving: boolean;
  galleryMessage: string;
  galleryError: string;
  galleryName: string;
  galleryFile: File | null;
  galleryDrafts: Record<number, GalleryDraft>;
  onGalleryNameChange: (value: string) => void;
  onGalleryFileChange: (file: File | null) => void;
  onGalleryDraftChange: (idGallery: number, draft: GalleryDraft) => void;
  onGalleryItemFileChange: (idGallery: number, file: File | null) => void;
  onAddGalleryItem: (event: FormEvent<HTMLFormElement>) => void;
  onUpdateGalleryItem: (idGallery: number) => void;
  onDeleteGalleryItem: (idGallery: number) => void;
};

function handleGalleryImageError(event: SyntheticEvent<HTMLImageElement>, fallbackUrl: string) {
  const currentTarget = event.currentTarget;
  if (!fallbackUrl || currentTarget.dataset.fallbackApplied === "true") {
    return;
  }

  currentTarget.dataset.fallbackApplied = "true";
  currentTarget.src = fallbackUrl;
}

export function GallerySection({
  galleryData,
  galleryLoading,
  gallerySaving,
  galleryMessage,
  galleryError,
  galleryName,
  galleryFile,
  galleryDrafts,
  onGalleryNameChange,
  onGalleryFileChange,
  onGalleryDraftChange,
  onGalleryItemFileChange,
  onAddGalleryItem,
  onUpdateGalleryItem,
  onDeleteGalleryItem
}: GallerySectionProps) {
  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
          Galeria
        </p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]">
            <ImageIcon />
          </span>
          Construye una galeria visual ordenada y atractiva.
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Sube nuevas imagenes, elige la destacada y mantén cada pieza visual alineada
          con la presentacion de tu anuncio.
        </p>
      </div>

      <form
        className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm"
        onSubmit={onAddGalleryItem}
      >
        <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="gallery_name">
              Nombre de la imagen
            </label>
            <input
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="gallery_name"
              onChange={(event) => onGalleryNameChange(event.target.value)}
              placeholder="Ejemplo: Fachada principal"
              type="text"
              value={galleryName}
            />
          </div>

          <div>
            <span className="text-sm font-semibold text-slate-900">Nueva imagen</span>
            <label className="mt-2 flex min-h-[116px] cursor-pointer flex-col items-center justify-center rounded-[1.2rem] border border-dashed border-[#2563eb]/35 bg-[#f8fbff] px-4 py-5 text-center transition hover:border-[#2563eb] hover:bg-[#eff6ff]">
              <span className="text-sm font-semibold text-slate-700">
                {galleryFile ? galleryFile.name : "Elegir imagen"}
              </span>
              <span className="mt-2 text-xs text-slate-500">JPG, PNG o GIF</span>
              <input
                accept=".jpg,.jpeg,.png,.gif,image/jpeg,image/png,image/gif"
                className="hidden"
                onChange={(event) => onGalleryFileChange(event.target.files?.[0] ?? null)}
                type="file"
              />
            </label>
          </div>
        </div>

        {galleryMessage ? (
          <p className="mt-4 rounded-[1rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            {galleryMessage}
          </p>
        ) : null}
        {galleryError ? (
          <p className="mt-4 rounded-[1rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {galleryError}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.22)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={gallerySaving || !galleryData?.gallery.can_add_more}
            type="submit"
          >
            {gallerySaving ? "Guardando..." : "Agregar imagen"}
          </button>
          {galleryData ? (
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600">
              {galleryData.gallery.count} / {galleryData.gallery.limit || "sin limite"}
            </span>
          ) : null}
        </div>
      </form>

      <section className="grid items-start gap-5 md:grid-cols-2">
        {galleryLoading ? (
          <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-6 shadow-sm md:col-span-2">
            <div className="animate-pulse space-y-4">
              <div className="h-40 rounded-[1.4rem] bg-slate-100" />
              <div className="h-40 rounded-[1.4rem] bg-slate-100" />
            </div>
          </div>
        ) : galleryData?.gallery.items.length ? (
          galleryData.gallery.items.map((item) => {
            const draft = galleryDrafts[item.id_gallery] ?? { name: item.name, feature: item.feature };

            return (
              <article
                className="self-start rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm"
                key={item.id_gallery}
              >
                <div className="grid items-start gap-5 lg:grid-cols-[160px_1fr]">
                  <div className="aspect-[3/3] overflow-hidden rounded-[1.2rem] border border-slate-200 bg-slate-50">
                    <img
                      alt={item.name || `Imagen ${item.number}`}
                      className="h-full w-full object-cover"
                      onError={(event) => handleGalleryImageError(event, item.url)}
                      src={item.thumbnail_url || item.url}
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {item.feature ? (
                        <span className="rounded-full bg-[#173f96] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-white">
                          Destacada
                        </span>
                      ) : null}
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                        Imagen {item.number}
                      </span>
                    </div>

                    <label className="mt-4 block text-sm font-semibold text-slate-900">
                      Nombre
                    </label>
                    <input
                      className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
                      onChange={(event) =>
                        onGalleryDraftChange(item.id_gallery, {
                          name: event.target.value,
                          feature: draft.feature
                        })
                      }
                      type="text"
                      value={draft.name}
                    />

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">
                        <input
                          checked={draft.feature}
                          className="h-4 w-4 accent-[#2563eb]"
                          onChange={(event) =>
                            onGalleryDraftChange(item.id_gallery, {
                              name: draft.name,
                              feature: event.target.checked
                            })
                          }
                          type="checkbox"
                        />
                        Usar como destacada
                      </label>

                      <label className="inline-flex cursor-pointer items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                        Reemplazar archivo
                        <input
                          accept=".jpg,.jpeg,.png,.gif,image/jpeg,image/png,image/gif"
                          className="hidden"
                          onChange={(event) =>
                            onGalleryItemFileChange(item.id_gallery, event.target.files?.[0] ?? null)
                          }
                          type="file"
                        />
                      </label>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.18)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
                        disabled={gallerySaving}
                        onClick={() => onUpdateGalleryItem(item.id_gallery)}
                        type="button"
                      >
                        Guardar cambios
                      </button>
                      <button
                        className="rounded-full border border-rose-200 px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-70"
                        disabled={gallerySaving}
                        onClick={() => onDeleteGalleryItem(item.id_gallery)}
                        type="button"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        ) : (
          <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-8 text-center shadow-sm md:col-span-2">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#173f96]/10 text-[#173f96]">
              <PanelIcon />
            </div>
            <p className="mt-4 text-lg font-semibold text-slate-900">
              Aun no tienes imagenes en la galeria.
            </p>
            <p className="mt-2 text-sm leading-7 text-slate-500">
              Empieza subiendo una imagen principal para darle mas contexto visual a tu anuncio.
            </p>
          </div>
        )}
      </section>
    </section>
  );
}
