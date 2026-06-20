"use client";

import type { FormEvent } from "react";

import type { GalleryResponse, LogoResponse } from "../types";
import { CheckBadgeIcon, ImageIcon, PanelIcon } from "./icons";

type ListingHeroSectionProps = {
  galleryData: GalleryResponse | null;
  galleryError: string;
  galleryFile: File | null;
  galleryLoading: boolean;
  galleryMessage: string;
  galleryName: string;
  gallerySaving: boolean;
  logoData: LogoResponse | null;
  logoLoading: boolean;
  onAddGalleryItem: (event: FormEvent<HTMLFormElement>) => void;
  onGalleryFileChange: (file: File | null) => void;
  onGalleryNameChange: (value: string) => void;
  onGoToGallery: () => void;
  onGoToLogo: () => void;
};

export function ListingHeroSection({
  galleryData,
  galleryError,
  galleryFile,
  galleryLoading,
  galleryMessage,
  galleryName,
  gallerySaving,
  logoData,
  logoLoading,
  onAddGalleryItem,
  onGalleryFileChange,
  onGalleryNameChange,
  onGoToGallery,
  onGoToLogo
}: ListingHeroSectionProps) {
  const featuredImage =
    galleryData?.gallery.items.find((item) => item.feature) ?? galleryData?.gallery.items[0] ?? null;
  const listingTitle = galleryData?.listing.title || logoData?.listing.title || "Tu anuncio";
  const hasHeroPreview = Boolean(featuredImage?.url);

  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
          Logo con banner
        </p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]">
            <ImageIcon />
          </span>
          Esta cabecera se arma con tu logo y la imagen destacada de Galerías.
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Revisé la lógica real del detalle del listing: este módulo no usa la tabla de banners. Lo que hace es
          mostrar una portada con el logo encima de la imagen destacada de tu galería.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-4">
            <p className="text-sm font-semibold text-slate-900">Vista previa de la cabecera</p>
            <p className="mt-1 text-sm text-slate-500">
              Así se compone el bloque superior del detalle cuando este módulo está activo.
            </p>
          </div>

          {galleryLoading || logoLoading ? (
            <div className="flex min-h-[300px] animate-pulse items-center justify-center rounded-[1.4rem] border border-dashed border-slate-200 bg-slate-50">
              <div className="h-40 w-full rounded-[1.2rem] bg-slate-200" />
            </div>
          ) : hasHeroPreview ? (
            <div className="relative overflow-hidden rounded-[1.4rem] border border-slate-200 bg-slate-950">
              <img
                alt={featuredImage?.name || `Portada de ${listingTitle}`}
                className="h-[300px] w-full object-cover"
                src={featuredImage?.url}
              />
              <div className="absolute inset-0 bg-slate-950/45" />
              <div className="absolute inset-0 flex items-center gap-4 px-6 sm:px-8">
                {logoData?.logo.available ? (
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-white/95 p-3 shadow-[0_16px_40px_rgba(15,23,42,0.22)]">
                    <img
                      alt={`Logo de ${listingTitle}`}
                      className="max-h-full max-w-full object-contain"
                      src={logoData.logo.url}
                    />
                  </div>
                ) : (
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-white/90 text-slate-700 shadow-[0_16px_40px_rgba(15,23,42,0.22)]">
                    <PanelIcon />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/75">Cabecera del detalle</p>
                  <p className="mt-2 text-2xl font-semibold text-white sm:text-3xl">{listingTitle}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-[1.4rem] border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
              <div className="rounded-full bg-[#173f96]/10 p-4 text-[#173f96]">
                <PanelIcon />
              </div>
              <p className="mt-4 text-base font-semibold text-slate-900">Todavía no tienes una portada visible.</p>
              <p className="mt-2 max-w-md text-sm leading-7 text-slate-500">
                Para que aparezca este banner de fondo, necesitas al menos una imagen en Galerías. La imagen destacada
                será la que aparezca detrás del logo.
              </p>
            </div>
          )}

          {featuredImage ? (
            <div className="mt-4 rounded-[1.2rem] border border-slate-200 bg-slate-50 px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Imagen usada como fondo</p>
              <p className="mt-2 text-sm font-semibold text-slate-900">{featuredImage.name || "Imagen destacada"}</p>
              <p className="mt-1 text-sm text-slate-500">
                {featuredImage.feature
                  ? "Está marcada como destacada y por eso se usa en la cabecera."
                  : "Se está usando la primera imagen disponible de la galería."}
              </p>
            </div>
          ) : null}
        </section>

        <section className="space-y-5">
          <form
            className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm"
            onSubmit={onAddGalleryItem}
          >
            <p className="text-sm font-semibold text-slate-900">Subir imagen de fondo</p>
            <p className="mt-2 text-sm leading-7 text-slate-500">
              Esta imagen se guardará en Galerías. Luego podrás marcarla como destacada para usarla como portada.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-900" htmlFor="hero_gallery_name">
                  Nombre de la imagen
                </label>
                <input
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
                  id="hero_gallery_name"
                  onChange={(event) => onGalleryNameChange(event.target.value)}
                  placeholder="Ejemplo: Portada principal"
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
                {gallerySaving ? "Guardando..." : "Subir a Galerías"}
              </button>
              {galleryData ? (
                <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600">
                  {galleryData.gallery.count} / {galleryData.gallery.limit || "sin límite"}
                </span>
              ) : null}
            </div>
          </form>

          <section className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-900">Cómo funciona este módulo</p>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-600">
              <li className="flex items-start gap-3">
                <span className="mt-1 text-emerald-600">
                  <CheckBadgeIcon />
                </span>
                <span>El logo sigue saliendo del módulo <strong>Logo</strong>.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 text-emerald-600">
                  <CheckBadgeIcon />
                </span>
                <span>La imagen de fondo sale de <strong>Galerías</strong>, tomando primero la destacada.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 text-emerald-600">
                  <CheckBadgeIcon />
                </span>
                <span>No es el mismo flujo que la pestaña de <strong>Banners</strong>.</span>
              </li>
            </ul>
          </section>

          <section className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-900">Acciones recomendadas</p>
            <p className="mt-2 text-sm leading-7 text-slate-500">
              Si quieres cambiar esta cabecera, primero sube o marca la imagen correcta en Galerías. Si además quieres
              ajustar la marca que aparece encima, usa la pestaña Logo.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.22)] transition hover:-translate-y-0.5"
                onClick={onGoToGallery}
                type="button"
              >
                Ir a Galerías
              </button>
              <button
                className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                onClick={onGoToLogo}
                type="button"
              >
                Ir a Logo
              </button>
            </div>
          </section>
        </section>
      </div>
    </section>
  );
}
