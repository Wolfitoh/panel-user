"use client";

import type { ReactNode } from "react";
import { useMemo } from "react";

import type { SelectionItem, SelectionModuleResponse } from "../types";
import { PanelIcon } from "./icons";

type SelectionModuleSectionProps = {
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptyDescription: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  data: SelectionModuleResponse | null;
  loading: boolean;
  saving: boolean;
  message: string;
  error: string;
  icon?: ReactNode;
  draftSelectedIds: number[];
  onToggleItem: (id: number) => void;
  onRemoveSelected: (id: number) => void;
  onSave: () => void;
};

function SelectedChip({
  item,
  onRemove
}: {
  item: SelectionItem;
  onRemove: (id: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[1rem] border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-slate-900">{item.title}</p>
        <p className="mt-1 truncate text-xs text-slate-500">{item.path}</p>
      </div>
      <button
        className="rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-rose-700 transition hover:bg-rose-50"
        onClick={() => onRemove(item.id)}
        type="button"
      >
        Quitar
      </button>
    </div>
  );
}

export function SelectionModuleSection({
  title,
  subtitle,
  emptyTitle,
  emptyDescription,
  searchValue,
  onSearchChange,
  data,
  loading,
  saving,
  message,
  error,
  icon,
  draftSelectedIds,
  onToggleItem,
  onRemoveSelected,
  onSave
}: SelectionModuleSectionProps) {
  const normalizedSearch = searchValue.trim().toLowerCase();

  const visibleItems = useMemo(() => {
    if (!data) {
      return [];
    }

    if (!normalizedSearch) {
      return data.selection.items;
    }

    return data.selection.items.filter((item) => {
      const haystack = `${item.title} ${item.path}`.toLowerCase();
      return haystack.includes(normalizedSearch);
    });
  }, [data, normalizedSearch]);

  const selectedItems = useMemo(() => {
    if (!data) {
      return [];
    }

    const selectedLookup = new Set(draftSelectedIds);
    return data.selection.items.filter((item) => selectedLookup.has(item.id));
  }, [data, draftSelectedIds]);

  const limit = data?.selection.limit ?? 0;
  const canSelectMore = limit <= 0 || draftSelectedIds.length < limit;

  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
          {title}
        </p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          {icon ? (
            <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]">
              {icon}
            </span>
          ) : null}
          {subtitle}
        </h3>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 font-semibold text-slate-700">
            {draftSelectedIds.length} seleccionados
          </span>
          <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 font-semibold text-slate-700">
            Limite: {limit > 0 ? limit : "sin limite"}
          </span>
        </div>
      </div>

      <div className="grid gap-5 2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <section className="min-w-0 rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">Explorar opciones</p>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                Selecciona solo elementos finales. Los grupos sirven para organizar mejor el listado.
              </p>
            </div>
            <input
              className="w-full max-w-sm rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#2563eb] focus:bg-white"
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Buscar por nombre"
              type="text"
              value={searchValue}
            />
          </div>

          {loading ? (
            <div className="mt-5 animate-pulse space-y-3">
              <div className="h-14 rounded-[1rem] bg-slate-100" />
              <div className="h-14 rounded-[1rem] bg-slate-100" />
              <div className="h-14 rounded-[1rem] bg-slate-100" />
            </div>
          ) : visibleItems.length ? (
            <div className="mt-5 max-h-[34rem] space-y-2 overflow-y-auto pr-1">
              {visibleItems.map((item) => {
                const isSelected = draftSelectedIds.includes(item.id);
                const disableSelection = !isSelected && !canSelectMore;

                return (
                  <div
                    className={`rounded-[1rem] border px-4 py-3 transition ${
                      isSelected
                        ? "border-[#173f96]/25 bg-[#f8fbff]"
                        : "border-slate-200 bg-slate-50 hover:bg-white"
                    }`}
                    key={item.id}
                    style={{ paddingLeft: `${16 + item.level * 18}px` }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {item.title}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-500">{item.path}</p>
                      </div>

                      {item.selectable ? (
                        <button
                          className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                            isSelected
                              ? "bg-[#173f96] text-white"
                              : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                          }`}
                          disabled={disableSelection}
                          onClick={() => onToggleItem(item.id)}
                          type="button"
                        >
                          {isSelected ? "Activo" : "Seleccionar"}
                        </button>
                      ) : (
                        <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                          Grupo
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-5 rounded-[1.2rem] border border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
              No encontramos resultados con ese criterio.
            </div>
          )}
        </section>

        <section className="min-w-0 rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-slate-900">Seleccion actual</p>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Guarda cuando termines para actualizar este modulo en tu anuncio.
          </p>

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

          {selectedItems.length ? (
            <div className="mt-5 space-y-3">
              {selectedItems.map((item) => (
                <SelectedChip item={item} key={item.id} onRemove={onRemoveSelected} />
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-[1.2rem] border border-slate-200 bg-slate-50 px-5 py-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#173f96]/10 text-[#173f96]">
                <PanelIcon />
              </div>
              <p className="mt-4 text-lg font-semibold text-slate-900">{emptyTitle}</p>
              <p className="mt-2 text-sm leading-7 text-slate-500">{emptyDescription}</p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.22)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={saving}
              onClick={onSave}
              type="button"
            >
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </section>
      </div>
    </section>
  );
}
