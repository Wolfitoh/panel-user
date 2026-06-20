"use client";

import { ImageIcon, MegaphoneIcon, PanelIcon } from "./icons";

export function LogoWithBannerCard() {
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
          Combina identidad visual y pieza promocional en un mismo bloque.
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Este espacio corresponde al formato que mezcla tu logo principal con un banner para lograr
          una cabecera mas llamativa dentro del anuncio.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
        <section className="rounded-[1.6rem] border border-slate-200/80 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-900">Como funciona este formato</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <article className="rounded-[1.2rem] border border-slate-200 bg-slate-50 px-4 py-4">
              <div className="flex items-center gap-3 text-slate-900">
                <span className="rounded-full bg-white p-2 text-[#173f96] shadow-sm">
                  <ImageIcon />
                </span>
                <p className="font-semibold">Logo</p>
              </div>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Refuerza la marca y mantiene reconocimiento visual en la cabecera del anuncio.
              </p>
            </article>

            <article className="rounded-[1.2rem] border border-slate-200 bg-slate-50 px-4 py-4">
              <div className="flex items-center gap-3 text-slate-900">
                <span className="rounded-full bg-white p-2 text-[#173f96] shadow-sm">
                  <MegaphoneIcon />
                </span>
                <p className="font-semibold">Banner</p>
              </div>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Acompana el logo con una pieza promocional que ayude a destacar una campana o mensaje.
              </p>
            </article>
          </div>
        </section>

        <section className="rounded-[1.6rem] border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#173f96]/10 text-[#173f96]">
            <PanelIcon />
          </div>
          <p className="mt-4 text-center text-lg font-semibold text-slate-900">
            Este modulo ya esta identificado correctamente.
          </p>
          <p className="mt-3 text-center text-sm leading-7 text-slate-500">
            Revise el legacy de este proyecto y aqui no existe todavia un flujo propio de carga o guardado para este modulo.
          </p>
          <p className="mt-3 text-center text-sm leading-7 text-slate-500">
            Por ahora puedes seguir gestionando los elementos visuales desde las pestanas de
            <span className="font-semibold text-slate-700"> Logo </span>
            y
            <span className="font-semibold text-slate-700"> Banners</span>,
            mientras construimos la experiencia combinada real para este formato.
          </p>
        </section>
      </div>
    </section>
  );
}
