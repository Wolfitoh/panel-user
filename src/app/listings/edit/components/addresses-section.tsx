"use client";

import type { FormEvent } from "react";

import type {
  AddressItem,
  AddressesResponse,
  LocationSearchResponse
} from "../types";
import { FieldError } from "./field-error";
import { MapPinIcon, PanelIcon, PencilIcon } from "./icons";

type AddressesSectionProps = {
  addressesData: AddressesResponse | null;
  addressesLoading: boolean;
  addressesSaving: boolean;
  addressesMessage: string;
  addressesError: string;
  locationQuery: string;
  locationResults: LocationSearchResponse["results"];
  locationSearchLoading: boolean;
  editingLocationId: number;
  editingAddressId: number;
  addressFormValues: Record<string, string>;
  addressFormErrors: Record<string, string>;
  onLocationQueryChange: (value: string) => void;
  onLocationResultSelect: (idLocationPool: number, label: string) => void;
  onAddLocation: () => void;
  onRemoveLocation: (idLocation: number) => void;
  onStartAddressEditor: (idLocation: number, address?: AddressItem) => void;
  onAddressFieldChange: (key: string, value: string) => void;
  onSaveAddress: (event: FormEvent<HTMLFormElement>) => void;
  onDeleteAddress: (idAddress: number) => void;
};

export function AddressesSection({
  addressesData,
  addressesLoading,
  addressesSaving,
  addressesMessage,
  addressesError,
  locationQuery,
  locationResults,
  locationSearchLoading,
  editingLocationId,
  editingAddressId,
  addressFormValues,
  addressFormErrors,
  onLocationQueryChange,
  onLocationResultSelect,
  onAddLocation,
  onRemoveLocation,
  onStartAddressEditor,
  onAddressFieldChange,
  onSaveAddress,
  onDeleteAddress
}: AddressesSectionProps) {
  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
          Direcciones
        </p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]">
            <MapPinIcon />
          </span>
          Organiza tus ubicaciones y muestra direcciones claras para cada punto.
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Primero eliges una ubicacion y despues administras las direcciones que veran
          tus clientes dentro de esa zona.
        </p>
      </div>

      <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-sm font-semibold text-slate-900">Agregar ubicacion</p>
        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_auto]">
          <div className="relative">
            <input
              className="w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              onChange={(event) => onLocationQueryChange(event.target.value)}
              placeholder="Escribe una ubicacion"
              type="text"
              value={locationQuery}
            />
            {locationQuery.trim().length >= 2 ? (
              <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-20 overflow-hidden rounded-[1rem] border border-slate-200 bg-white shadow-[0_20px_45px_rgba(15,23,42,0.12)]">
                {locationSearchLoading ? (
                  <div className="px-4 py-3 text-sm text-slate-500">Buscando ubicaciones...</div>
                ) : locationResults.length > 0 ? (
                  locationResults.map((result) => (
                    <button
                      className="block w-full border-b border-slate-100 px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                      key={result.id_location_pool}
                      onClick={() => onLocationResultSelect(result.id_location_pool, result.long_location)}
                      type="button"
                    >
                      {result.long_location}
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-3 text-sm text-slate-500">No se encontraron coincidencias.</div>
                )}
              </div>
            ) : null}
          </div>

          <button
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.22)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={addressesSaving || !addressesData?.addresses.can_add_more}
            onClick={onAddLocation}
            type="button"
          >
            Agregar ubicacion
          </button>
        </div>

        {addressesMessage ? (
          <p className="mt-4 rounded-[1rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            {addressesMessage}
          </p>
        ) : null}
        {addressesError ? (
          <p className="mt-4 rounded-[1rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {addressesError}
          </p>
        ) : null}
      </div>

      {addressesLoading ? (
        <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="animate-pulse space-y-4">
            <div className="h-20 rounded-[1.4rem] bg-slate-100" />
            <div className="h-56 rounded-[1.4rem] bg-slate-100" />
          </div>
        </div>
      ) : addressesData?.addresses.locations.length ? (
        <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <section className="space-y-4">
            {addressesData.addresses.locations.map((location) => (
              <article
                className={`rounded-[1.6rem] border p-5 shadow-sm transition ${
                  editingLocationId === location.id_location
                    ? "border-[#173f96]/30 bg-[#f8fbff]"
                    : "border-slate-200/80 bg-white"
                }`}
                key={location.id_location}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{location.title}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-500">{location.path}</p>
                  </div>
                  <button
                    className="rounded-full border border-rose-200 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-rose-700 transition hover:bg-rose-50"
                    onClick={() => onRemoveLocation(location.id_location)}
                    type="button"
                  >
                    Quitar
                  </button>
                </div>

                <div className="mt-4 space-y-3">
                  {location.addresses.map((address) => (
                    <div
                      className={`w-full cursor-pointer rounded-[1.1rem] border px-4 py-3 text-left transition ${
                        editingAddressId === address.id_address
                          ? "border-[#173f96]/30 bg-white shadow-sm"
                          : "border-slate-200 bg-slate-50 hover:bg-white"
                      }`}
                      key={address.id_address}
                      onClick={() => onStartAddressEditor(location.id_location, address)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {address.summary || "Direccion sin titulo"}
                          </p>
                          {address.full_address ? (
                            <p className="mt-1 text-sm leading-6 text-slate-500">
                              {address.full_address}
                            </p>
                          ) : null}
                        </div>
                        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                          <PencilIcon />
                          Editar
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4">
                  <button
                    className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white"
                    onClick={() => onStartAddressEditor(location.id_location)}
                    type="button"
                  >
                    Nueva direccion
                  </button>
                </div>
              </article>
            ))}
          </section>

          <form
            className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm"
            onSubmit={onSaveAddress}
          >
            <p className="text-sm font-semibold text-slate-900">
              {editingAddressId > 0 ? "Editar direccion" : "Nueva direccion"}
            </p>
            <p className="mt-2 text-sm leading-7 text-slate-500">
              Completa los datos visibles para esta ubicacion. Puedes actualizar una
              direccion existente o crear una nueva.
            </p>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {addressesData.addresses.editable_fields.map((field) => (
                <div className="md:col-span-1" key={field.key}>
                  <label className="text-sm font-semibold text-slate-900" htmlFor={`address_${field.key}`}>
                    {field.label}
                    {field.required ? <span className="ml-2 text-rose-500">*</span> : null}
                  </label>
                  <input
                    className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
                    id={`address_${field.key}`}
                    onChange={(event) => onAddressFieldChange(field.key, event.target.value)}
                    type="text"
                    value={addressFormValues[field.key] ?? ""}
                  />
                  <FieldError message={addressFormErrors[field.key]} />
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.22)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
                disabled={addressesSaving || editingLocationId <= 0}
                type="submit"
              >
                {addressesSaving ? "Guardando..." : "Guardar direccion"}
              </button>
              {editingAddressId > 0 ? (
                <button
                  className="rounded-full border border-rose-200 px-6 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-70"
                  disabled={addressesSaving}
                  onClick={() => onDeleteAddress(editingAddressId)}
                  type="button"
                >
                  Eliminar direccion
                </button>
              ) : null}
            </div>
          </form>
        </div>
      ) : (
        <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#173f96]/10 text-[#173f96]">
            <PanelIcon />
          </div>
          <p className="mt-4 text-lg font-semibold text-slate-900">
            Aun no has agregado ubicaciones.
          </p>
          <p className="mt-2 text-sm leading-7 text-slate-500">
            Busca una ubicacion y agregala para empezar a administrar las direcciones de este anuncio.
          </p>
        </div>
      )}
    </section>
  );
}
