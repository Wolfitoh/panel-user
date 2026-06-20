"use client";

import type { FormEvent, ReactNode } from "react";

import type { LogoResponse } from "../types";
import { CheckBadgeIcon, ImageIcon, PanelIcon } from "./icons";

type LogoSectionProps = {
  logoData: LogoResponse | null;
  logoLoading: boolean;
  logoSaving: boolean;
  logoFile: File | null;
  logoMessage: string;
  logoError: string;
  onLogoFileChange: (file: File | null) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onDelete: () => void;
  eyebrow: string;
  title: string;
  description: string;
  previewHint: string;
  emptyTitle: string;
  emptyDescription: string;
  formTitle?: string;
  formDescription?: string;
  children?: ReactNode;
};

export function LogoSection({
  logoData,
  logoLoading,
  logoSaving,
  logoFile,
  logoMessage,
  logoError,
  onLogoFileChange,
  onSubmit,
  onDelete,
  eyebrow,
  title,
  description,
  previewHint,
  emptyTitle,
  emptyDescription,
  formTitle = "Actualizar logo",
  formDescription = "Selecciona una imagen en formato JPG, PNG o GIF.",
  children
}: LogoSectionProps) {
  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">{eyebrow}</p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]">
            <ImageIcon />
          </span>
          {title}
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">{description}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">Vista previa</p>
              <p className="mt-1 text-sm text-slate-500">{previewHint}</p>
            </div>
          </div>

          {logoLoading ? (
            <div className="flex min-h-[280px] animate-pulse items-center justify-center rounded-[1.4rem] border border-dashed border-slate-200 bg-slate-50">
              <div className="h-36 w-36 rounded-3xl bg-slate-200" />
            </div>
          ) : logoData?.logo.available ? (
            <div className="flex min-h-[280px] items-center justify-center rounded-[1.4rem] border border-dashed border-slate-200 bg-[radial-gradient(circle_at_top,rgba(96,165,250,0.12),transparent_35%),#f8fbff] p-8">
              <img
                alt={`Logo de ${logoData.listing.title}`}
                className="max-h-[220px] max-w-full rounded-2xl object-contain shadow-[0_20px_50px_rgba(15,23,42,0.12)]"
                src={logoData.logo.url}
              />
            </div>
          ) : (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-[1.4rem] border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
              <div className="rounded-full bg-[#173f96]/10 p-4 text-[#173f96]">
                <PanelIcon />
              </div>
              <p className="mt-4 text-base font-semibold text-slate-900">{emptyTitle}</p>
              <p className="mt-2 max-w-md text-sm leading-7 text-slate-500">{emptyDescription}</p>
            </div>
          )}
        </section>

        <section className="space-y-5">
          <form
            className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm"
            onSubmit={onSubmit}
          >
            <p className="text-sm font-semibold text-slate-900">{formTitle}</p>
            <p className="mt-2 text-sm leading-7 text-slate-500">{formDescription}</p>

            <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-[1.4rem] border border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center transition hover:border-[#2563eb] hover:bg-[#eff6ff]">
              <span className="text-sm font-semibold text-slate-700">
                {logoFile ? logoFile.name : "Elegir imagen"}
              </span>
              <span className="mt-2 text-xs text-slate-500">Haz clic para seleccionar un archivo</span>
              <input
                accept=".jpg,.jpeg,.png,.gif,image/jpeg,image/png,image/gif"
                className="hidden"
                onChange={(event) => onLogoFileChange(event.target.files?.[0] ?? null)}
                type="file"
              />
            </label>

            {logoMessage ? (
              <p className="mt-4 rounded-[1rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                {logoMessage}
              </p>
            ) : null}
            {logoError ? (
              <p className="mt-4 rounded-[1rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                {logoError}
              </p>
            ) : null}

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.22)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
                disabled={logoSaving}
                type="submit"
              >
                {logoSaving ? "Subiendo..." : "Guardar logo"}
              </button>
              {logoData?.logo.available ? (
                <button
                  className="rounded-full border border-rose-200 px-6 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-70"
                  disabled={logoSaving}
                  onClick={onDelete}
                  type="button"
                >
                  Eliminar
                </button>
              ) : null}
            </div>
          </form>

          <section className="rounded-[1.25rem] border border-slate-200 bg-slate-50/80 px-4 py-4 shadow-none">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Recomendaciones
            </p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
              <li className="flex items-start gap-2">
                <span className="mt-1 text-emerald-600">
                  <CheckBadgeIcon />
                </span>
                <span>Usa una imagen limpia, bien recortada y con buen contraste.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 text-emerald-600">
                  <CheckBadgeIcon />
                </span>
                <span>Evita texto demasiado pequeño para que se vea bien en móviles.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 text-emerald-600">
                  <CheckBadgeIcon />
                </span>
                <span>
                  Máximo: {logoData?.logo.rules.max_width ?? 0}px x {logoData?.logo.rules.max_height ?? 0}px y{" "}
                  {logoData?.logo.rules.max_size_kb ?? 0} KB.
                </span>
              </li>
            </ul>
          </section>
        </section>
      </div>

      {children}
    </section>
  );
}
