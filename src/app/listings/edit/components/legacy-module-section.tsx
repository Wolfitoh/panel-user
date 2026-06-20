"use client";

import type { TabItem } from "../types";
import { PanelIcon } from "./icons";

type LegacyModuleSectionProps = {
  tab: TabItem;
  sectionLabel: string;
};

export function LegacyModuleSection({ tab, sectionLabel }: LegacyModuleSectionProps) {
  const isClassifiedReviews = tab.section_key === "classifieds" && tab.module_key === "module_8";

  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
          {sectionLabel}
        </p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]">
            <PanelIcon />
          </span>
          {tab.label}
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Esta seccion usa su propio flujo dentro del panel, separado de empresas, eventos y otros tipos de anuncio.
        </p>
      </div>

      <section className="rounded-[1.6rem] border border-slate-200/80 bg-white p-6 shadow-sm">
        {isClassifiedReviews ? (
          <>
            <p className="text-sm font-semibold text-slate-900">Opiniones del clasificado</p>
            <p className="mt-2 text-sm leading-7 text-slate-500">
              Aqui se administraran las opiniones asociadas a este clasificado. El modulo ya esta aislado por tipo de
              seccion para poder completar su busqueda, listado y acciones sin mezclarlo con el flujo de empresas.
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold text-slate-900">Seccion en preparacion</p>
            <p className="mt-2 text-sm leading-7 text-slate-500">
              Esta pantalla ya esta reconocida por el panel nuevo y quedara lista para activarse con su formulario
              correspondiente.
            </p>
          </>
        )}
      </section>
    </section>
  );
}
