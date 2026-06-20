"use client";

import { useEffect, useState, type FormEvent, type SyntheticEvent } from "react";

import type { ErrorResponse, PromotionItem, PromotionsResponse } from "../types";
import { FieldError } from "./field-error";
import { CheckBadgeIcon, PanelIcon, TagIcon } from "./icons";

type PromotionsSectionProps = {
  apiBaseUrl: string;
  listingId: number;
  directoryTypeId: number;
};

type PromotionFormValues = {
  name: string;
  description: string;
  conditions: string;
  end_date: string;
};

const EMPTY_FORM: PromotionFormValues = {
  name: "",
  description: "",
  conditions: "",
  end_date: ""
};

function handleImageError(event: SyntheticEvent<HTMLImageElement>, fallbackUrl: string) {
  const currentTarget = event.currentTarget;
  if (!fallbackUrl || currentTarget.dataset.fallbackApplied === "true") {
    return;
  }

  currentTarget.dataset.fallbackApplied = "true";
  currentTarget.src = fallbackUrl;
}

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

export function PromotionsSection({
  apiBaseUrl,
  listingId,
  directoryTypeId
}: PromotionsSectionProps) {
  const [data, setData] = useState<PromotionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState(0);
  const [formValues, setFormValues] = useState<PromotionFormValues>(EMPTY_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPromotions() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${apiBaseUrl}/userpanel/api/listing-promotions?id=${listingId}&dir=${directoryTypeId}`,
          {
            credentials: "include",
            signal: controller.signal
          }
        );

        const json = (await response.json()) as PromotionsResponse | ErrorResponse;
        if (!response.ok || json.status === "error") {
          setData(null);
          setError("message" in json ? json.message : "No se pudieron cargar las promociones.");
          return;
        }

        setData(json);
      } catch {
        if (!controller.signal.aborted) {
          setData(null);
          setError("No se pudo cargar el modulo de promociones.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPromotions();
    return () => controller.abort();
  }, [apiBaseUrl, directoryTypeId, listingId]);

  function resetForm() {
    setEditingId(0);
    setFormValues(EMPTY_FORM);
    setImageFile(null);
    setFormErrors({});
  }

  function startEdit(item: PromotionItem) {
    if (!item.editable) {
      return;
    }

    setEditingId(item.id_promo);
    setFormValues({
      name: item.name,
      description: item.description,
      conditions: item.conditions,
      end_date: item.end_date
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
      formData.append("promo_id", String(editingId));
      formData.append("name", formValues.name);
      formData.append("description", formValues.description);
      formData.append("conditions", formValues.conditions);
      formData.append("end_date", formValues.end_date);
      if (imageFile) {
        formData.append("image", imageFile);
      }

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-promotions`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as PromotionsResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo guardar la promocion.");
        setFormErrors("errors" in json && json.errors ? json.errors : {});
        return;
      }

      setData(json);
      setMessage(json.message);
      resetForm();
    } catch {
      setError("No se pudo guardar la promocion en este momento.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(idPromo: number) {
    if (!window.confirm("Se eliminara esta promocion. Deseas continuar?")) {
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
      formData.append("promo_id", String(idPromo));

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-promotions`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as PromotionsResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo eliminar la promocion.");
        return;
      }

      setData(json);
      setMessage(json.message);
      if (editingId === idPromo) {
        resetForm();
      }
    } catch {
      setError("No se pudo eliminar la promocion en este momento.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
          Promociones
        </p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]">
            <TagIcon />
          </span>
          Activa ofertas que ayuden a convertir mejor.
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Crea promociones simples con imagen, vigencia y condiciones claras para destacar
          oportunidades concretas dentro de tu anuncio.
        </p>
      </div>

      <section className="rounded-[1.25rem] border border-slate-200 bg-slate-50/80 px-4 py-4 shadow-none">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Recomendaciones</p>
        <ul className="mt-3 grid gap-2 text-sm leading-6 text-slate-600 md:grid-cols-3">
          <li className="flex items-start gap-2">
            <span className="mt-1 text-emerald-600">
              <CheckBadgeIcon />
            </span>
            <span>Usa un beneficio puntual y facil de entender.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 text-emerald-600">
              <CheckBadgeIcon />
            </span>
            <span>Indica una fecha de cierre clara para generar urgencia.</span>
          </li>
          <li>
            <div className="flex items-start gap-2">
              <span className="mt-1 text-emerald-600">
                <CheckBadgeIcon />
              </span>
              <span>
                Imagen sugerida: hasta {data?.promotions.rules.max_width ?? 0}px x{" "}
                {data?.promotions.rules.max_height ?? 0}px y {data?.promotions.rules.max_size_kb ?? 0} KB.
              </span>
            </div>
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
              {editingId > 0 ? "Editar promocion" : "Nueva promocion"}
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Por ahora esta vista trabaja con promociones simples.
            </p>
          </div>
          {data ? (
            <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">
              {data.promotions.count} / {data.promotions.limit || "sin limite"}
            </span>
          ) : null}
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <label className="text-sm font-semibold text-slate-900" htmlFor="promotion_name">
              Nombre
            </label>
            <input
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="promotion_name"
              onChange={(event) => setFormValues((current) => ({ ...current, name: event.target.value }))}
              placeholder="Ejemplo: 20% de descuento esta semana"
              type="text"
              value={formValues.name}
            />
            <FieldError message={formErrors.name} />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="promotion_end_date">
              Vigente hasta
            </label>
            <input
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="promotion_end_date"
              min={getTodayDate()}
              onChange={(event) => setFormValues((current) => ({ ...current, end_date: event.target.value }))}
              type="date"
              value={formValues.end_date}
            />
            <FieldError message={formErrors.end_date} />
          </div>

          <div>
            <span className="text-sm font-semibold text-slate-900">Imagen</span>
            <label className="mt-2 flex min-h-[112px] cursor-pointer flex-col items-center justify-center rounded-[1.2rem] border border-dashed border-[#2563eb]/35 bg-[#f8fbff] px-4 py-5 text-center transition hover:border-[#2563eb] hover:bg-[#eff6ff]">
              <span className="text-sm font-semibold text-slate-700">
                {imageFile ? imageFile.name : "Elegir imagen"}
              </span>
              <span className="mt-2 text-xs text-slate-500">
                JPG, PNG o GIF
              </span>
              <input
                accept=".jpg,.jpeg,.png,.gif,image/jpeg,image/png,image/gif"
                className="hidden"
                onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
                type="file"
              />
            </label>
          </div>

          <div className="lg:col-span-2">
            <label className="text-sm font-semibold text-slate-900" htmlFor="promotion_description">
              Descripcion breve
            </label>
            <textarea
              className="mt-2 min-h-[120px] w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="promotion_description"
              onChange={(event) => setFormValues((current) => ({ ...current, description: event.target.value }))}
              placeholder="Resume el beneficio principal de la promocion."
              value={formValues.description}
            />
          </div>

          <div className="lg:col-span-2">
            <label className="text-sm font-semibold text-slate-900" htmlFor="promotion_conditions">
              Condiciones
            </label>
            <textarea
              className="mt-2 min-h-[110px] w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="promotion_conditions"
              onChange={(event) => setFormValues((current) => ({ ...current, conditions: event.target.value }))}
              placeholder="Ejemplo: valido solo para compras mayores a S/100."
              value={formValues.conditions}
            />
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
            disabled={saving || (!editingId && !data?.promotions.can_add_more)}
            type="submit"
          >
            {saving ? "Guardando..." : editingId > 0 ? "Actualizar promocion" : "Crear promocion"}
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
            <div className="h-32 rounded-[1.4rem] bg-slate-100" />
            <div className="h-32 rounded-[1.4rem] bg-slate-100" />
          </div>
        </div>
      ) : data?.promotions.items.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {data.promotions.items.map((item) => (
            <article
              className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm"
              key={item.id_promo}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-[#173f96] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-white">
                      {item.type_label}
                    </span>
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Hasta {item.end_date || "sin fecha"}
                    </span>
                  </div>
                  <h4 className="mt-4 text-lg font-semibold text-slate-900">{item.name}</h4>
                </div>
              </div>

              {item.thumbnail_url ? (
                <div className="mt-4 overflow-hidden rounded-[1.2rem] border border-slate-200 bg-slate-50">
                  <img
                    alt={item.name}
                    className="aspect-[16/10] h-full w-full object-cover"
                    onError={(event) => handleImageError(event, item.picture_url)}
                    src={item.thumbnail_url || item.picture_url}
                  />
                </div>
              ) : null}

              {item.description ? (
                <p className="mt-4 text-sm leading-7 text-slate-600">{item.description}</p>
              ) : null}
              {item.conditions ? (
                <div className="mt-4 rounded-[1rem] border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                    Condiciones
                  </p>
                  <p className="mt-2 text-sm leading-7 text-slate-600">{item.conditions}</p>
                </div>
              ) : null}

              {!item.editable ? (
                <p className="mt-4 rounded-[1rem] border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                  Este formato interactivo se mostrara aqui, pero su edicion se habilitara en una siguiente etapa.
                </p>
              ) : null}

              <div className="mt-5 flex flex-wrap gap-3">
                {item.editable ? (
                  <button
                    className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.18)] transition hover:-translate-y-0.5"
                    onClick={() => startEdit(item)}
                    type="button"
                  >
                    Editar
                  </button>
                ) : null}
                <button
                  className="rounded-full border border-rose-200 px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
                  onClick={() => handleDelete(item.id_promo)}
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
            Aun no tienes promociones activas.
          </p>
          <p className="mt-2 text-sm leading-7 text-slate-500">
            Crea tu primera promocion para destacar beneficios concretos y mover mas consultas.
          </p>
        </div>
      )}
    </section>
  );
}
