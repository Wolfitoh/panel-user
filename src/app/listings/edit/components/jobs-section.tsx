"use client";

import { useEffect, useState, type FormEvent } from "react";

import type { ErrorResponse, JobsResponse } from "../types";
import { FieldError } from "./field-error";
import { BriefcaseIcon, PanelIcon } from "./icons";

type JobsSectionProps = {
  apiBaseUrl: string;
  listingId: number;
  directoryTypeId: number;
};

type JobFormValues = {
  title: string;
  description: string;
  location: string;
  term: string;
  experiencia: string;
  modalidad: string;
  disponibilidad: string;
  email_contact: string;
  payrate: string;
  end_date: string;
  status: string;
};

const EMPTY_JOB_FORM: JobFormValues = {
  title: "",
  description: "",
  location: "",
  term: "",
  experiencia: "",
  modalidad: "",
  disponibilidad: "",
  email_contact: "",
  payrate: "",
  end_date: "",
  status: "A"
};

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function ensureOption(options: Array<{ value: string; label: string }>, value: string) {
  if (!value || options.some((option) => option.value === value)) {
    return options;
  }

  return [...options, { value, label: value }];
}

export function JobsSection({
  apiBaseUrl,
  listingId,
  directoryTypeId
}: JobsSectionProps) {
  const [data, setData] = useState<JobsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState(0);
  const [formValues, setFormValues] = useState<JobFormValues>(EMPTY_JOB_FORM);
  const termOptions = ensureOption(data?.jobs.options.terms ?? [], formValues.term);
  const modalidadOptions = ensureOption(data?.jobs.options.modalidad ?? [], formValues.modalidad);
  const experienciaOptions = ensureOption(data?.jobs.options.experiencia ?? [], formValues.experiencia);
  const disponibilidadOptions = ensureOption(data?.jobs.options.disponibilidad ?? [], formValues.disponibilidad);
  const statusOptions = ensureOption(data?.jobs.options.status ?? [], formValues.status);

  useEffect(() => {
    const controller = new AbortController();

    async function loadJobs() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${apiBaseUrl}/userpanel/api/listing-jobs?id=${listingId}&dir=${directoryTypeId}`,
          {
            credentials: "include",
            signal: controller.signal
          }
        );

        const json = (await response.json()) as JobsResponse | ErrorResponse;
        if (!response.ok || json.status === "error") {
          setData(null);
          setError("message" in json ? json.message : "No se pudieron cargar los empleos.");
          return;
        }

        setData(json);
        setFormValues((current) => ({
          ...current,
          location: json.jobs.defaults.location || current.location,
          status: current.status || "A"
        }));
      } catch {
        if (!controller.signal.aborted) {
          setData(null);
          setError("No se pudo cargar el modulo de empleos.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadJobs();
    return () => controller.abort();
  }, [apiBaseUrl, directoryTypeId, listingId]);

  function resetForm() {
    setEditingId(0);
    setFormValues({
      ...EMPTY_JOB_FORM,
      location: data?.jobs.defaults.location ?? "",
      status: "A"
    });
    setFormErrors({});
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
      formData.append("job_id", String(editingId));
      Object.entries(formValues).forEach(([key, value]) => {
        formData.append(key, value);
      });

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-jobs`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as JobsResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo guardar el empleo.");
        setFormErrors("errors" in json && json.errors ? json.errors : {});
        return;
      }

      setData(json);
      setMessage(json.message);
      resetForm();
    } catch {
      setError("No se pudo guardar el empleo en este momento.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(idJob: number) {
    if (!window.confirm("Se eliminara este empleo. Deseas continuar?")) {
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
      formData.append("job_id", String(idJob));

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-jobs`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as JobsResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo eliminar el empleo.");
        return;
      }

      setData(json);
      setMessage(json.message);
      if (editingId === idJob) {
        resetForm();
      }
    } catch {
      setError("No se pudo eliminar el empleo en este momento.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
          Empleos
        </p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]">
            <BriefcaseIcon />
          </span>
          Publica vacantes claras y ordenadas.
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Comparte oportunidades laborales con la informacion justa para atraer postulaciones
          mejor filtradas desde el inicio.
        </p>
      </div>

      <form
        className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm"
        onSubmit={handleSubmit}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {editingId > 0 ? "Editar vacante" : "Nueva vacante"}
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Mantén cada vacante concreta para que sea mas facil postular.
            </p>
          </div>
          {data ? (
            <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">
              {data.jobs.count} / {data.jobs.limit || "sin limite"}
            </span>
          ) : null}
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <label className="text-sm font-semibold text-slate-900" htmlFor="job_title">
              Titulo
            </label>
            <input
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="job_title"
              onChange={(event) => setFormValues((current) => ({ ...current, title: event.target.value }))}
              placeholder="Ejemplo: Asesor comercial senior"
              type="text"
              value={formValues.title}
            />
            <FieldError message={formErrors.title} />
          </div>

          <div className="lg:col-span-2">
            <label className="text-sm font-semibold text-slate-900" htmlFor="job_description">
              Descripcion del puesto
            </label>
            <textarea
              className="mt-2 min-h-[160px] w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="job_description"
              onChange={(event) => setFormValues((current) => ({ ...current, description: event.target.value }))}
              placeholder="Describe responsabilidades, objetivos y perfil esperado."
              value={formValues.description}
            />
            <FieldError message={formErrors.description} />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="job_location">
              Ubicacion
            </label>
            <input
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="job_location"
              onChange={(event) => setFormValues((current) => ({ ...current, location: event.target.value }))}
              placeholder="Ciudad o zona"
              type="text"
              value={formValues.location}
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="job_email_contact">
              Correo de contacto
            </label>
            <input
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="job_email_contact"
              onChange={(event) => setFormValues((current) => ({ ...current, email_contact: event.target.value }))}
              placeholder="correo@empresa.com"
              type="email"
              value={formValues.email_contact}
            />
            <FieldError message={formErrors.email_contact} />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="job_term">
              Tipo de contrato
            </label>
            <select
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="job_term"
              onChange={(event) => setFormValues((current) => ({ ...current, term: event.target.value }))}
              value={formValues.term}
            >
              <option value="">Selecciona una opcion</option>
              {termOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FieldError message={formErrors.term} />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="job_modalidad">
              Modalidad
            </label>
            <select
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="job_modalidad"
              onChange={(event) => setFormValues((current) => ({ ...current, modalidad: event.target.value }))}
              value={formValues.modalidad}
            >
              <option value="">Selecciona una opcion</option>
              {modalidadOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FieldError message={formErrors.modalidad} />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="job_experiencia">
              Experiencia
            </label>
            <select
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="job_experiencia"
              onChange={(event) => setFormValues((current) => ({ ...current, experiencia: event.target.value }))}
              value={formValues.experiencia}
            >
              <option value="">Selecciona una opcion</option>
              {experienciaOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FieldError message={formErrors.experiencia} />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="job_disponibilidad">
              Disponibilidad
            </label>
            <select
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="job_disponibilidad"
              onChange={(event) => setFormValues((current) => ({ ...current, disponibilidad: event.target.value }))}
              value={formValues.disponibilidad}
            >
              <option value="">Selecciona una opcion</option>
              {disponibilidadOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FieldError message={formErrors.disponibilidad} />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="job_payrate">
              Rango salarial
            </label>
            <input
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="job_payrate"
              onChange={(event) => setFormValues((current) => ({ ...current, payrate: event.target.value }))}
              placeholder="Opcional"
              type="text"
              value={formValues.payrate}
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="job_end_date">
              Fecha limite
            </label>
            <input
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="job_end_date"
              min={getTodayDate()}
              onChange={(event) => setFormValues((current) => ({ ...current, end_date: event.target.value }))}
              type="date"
              value={formValues.end_date}
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="job_status">
              Estado
            </label>
            <select
              className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]"
              id="job_status"
              onChange={(event) => setFormValues((current) => ({ ...current, status: event.target.value }))}
              value={formValues.status}
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FieldError message={formErrors.status} />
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
            disabled={saving || (!editingId && !data?.jobs.can_add_more)}
            type="submit"
          >
            {saving ? "Guardando..." : editingId > 0 ? "Actualizar vacante" : "Publicar vacante"}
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
      ) : data?.jobs.items.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {data.jobs.items.map((item) => (
            <article
              className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm"
              key={item.id_job}
            >
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-[#173f96] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-white">
                  {item.status_label}
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  {item.term_label}
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  {item.modalidad_label}
                </span>
              </div>

              <h4 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h4>
              <p className="mt-2 text-sm leading-7 text-slate-600">{item.description}</p>

              <dl className="mt-4 grid gap-3 text-sm text-slate-600">
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-semibold text-slate-900">Ubicacion</dt>
                  <dd>{item.location || "Sin definir"}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-semibold text-slate-900">Experiencia</dt>
                  <dd>{item.experiencia_label || "Sin definir"}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-semibold text-slate-900">Disponibilidad</dt>
                  <dd>{item.disponibilidad || "Sin definir"}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="font-semibold text-slate-900">Cierre</dt>
                  <dd>{item.end_date || "Sin fecha"}</dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.18)] transition hover:-translate-y-0.5"
                  onClick={() => {
                    setEditingId(item.id_job);
                    setFormValues({
                      title: item.title,
                      description: item.description,
                      location: item.location,
                      term: item.term,
                      experiencia: item.experiencia,
                      modalidad: item.modalidad,
                      disponibilidad: item.disponibilidad,
                      email_contact: item.email_contact,
                      payrate: item.payrate,
                      end_date: item.end_date,
                      status: item.status
                    });
                    setFormErrors({});
                    setMessage("");
                    setError("");
                  }}
                  type="button"
                >
                  Editar
                </button>
                <button
                  className="rounded-full border border-rose-200 px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
                  onClick={() => handleDelete(item.id_job)}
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
            Aun no has publicado vacantes.
          </p>
          <p className="mt-2 text-sm leading-7 text-slate-500">
            Publica una primera oportunidad para sumar talento a tu empresa desde el panel.
          </p>
        </div>
      )}
    </section>
  );
}
