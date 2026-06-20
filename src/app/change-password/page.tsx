"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

type PasswordResponse = {
  status: "success";
  message: string;
  user: {
    id_user: number;
    email: string;
    display_name: string;
    initials: string;
  };
  links: {
    home: string;
    dashboard: string;
    account_legacy: string;
    change_password_legacy: string;
    reviews: string;
    logout: string;
  };
};

type PasswordErrorResponse = {
  status: "error";
  message: string;
  login_url?: string;
  errors?: Record<string, string>;
};

type FormState = {
  password: string;
  password_new: string;
  conf_password: string;
};

function HomeIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
      <path
        d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1v-9.5Z"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
      <path
        d="M14 7V5.5A1.5 1.5 0 0 0 12.5 4h-6A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20h6a1.5 1.5 0 0 0 1.5-1.5V17M10 12h10m0 0-3-3m3 3-3 3"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
      <path
        d="M7 10V8a5 5 0 0 1 10 0v2m-9 0h8a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
      {open ? (
        <path
          d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Zm10 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      ) : (
        <path
          d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.1A11.5 11.5 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-3.1 3.9M6.4 6.5A15.7 15.7 0 0 0 2 12s3.5 7 10 7a10.7 10.7 0 0 0 4.1-.8"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      )}
    </svg>
  );
}

function getApiBaseUrl() {
  const envBase = process.env.NEXT_PUBLIC_PANEL_API_BASE?.trim();
  if (envBase) {
    return envBase.replace(/\/$/, "");
  }

  if (typeof window === "undefined") {
    return "";
  }

  const { protocol, hostname, port, origin, pathname } = window.location;

  if (pathname.startsWith("/anuncia/")) {
    return `${origin}/anuncia`;
  }

  if (port && port !== "80" && port !== "443") {
    return `${protocol}//${hostname}/anuncia`;
  }

  return origin;
}

function emptyForm(): FormState {
  return {
    password: "",
    password_new: "",
    conf_password: ""
  };
}

export default function ChangePasswordPage() {
  const [data, setData] = useState<PasswordResponse | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [fatalError, setFatalError] = useState<PasswordErrorResponse | null>(null);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPasswordData() {
      setLoading(true);
      setFatalError(null);

      try {
        const response = await fetch(`${getApiBaseUrl()}/userpanel/api/password`, {
          credentials: "include",
          signal: controller.signal
        });

        const json = (await response.json()) as PasswordResponse | PasswordErrorResponse;

        if (!response.ok || json.status === "error") {
          setFatalError({
            status: "error",
            message: "message" in json ? json.message : "No se pudo cargar esta vista.",
            login_url: "login_url" in json ? json.login_url : undefined
          });
          return;
        }

        setData(json);
        setMessage(json.message || "");
      } catch {
        if (controller.signal.aborted) {
          return;
        }

        setFatalError({
          status: "error",
          message: "No fue posible conectar la pantalla de contrasena con tu backend."
        });
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPasswordData();

    return () => controller.abort();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setFormErrors({});

    try {
      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/password`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const json = (await response.json()) as PasswordResponse | PasswordErrorResponse;

      if (!response.ok || json.status === "error") {
        setFormErrors("errors" in json && json.errors ? json.errors : {});
        setMessage("message" in json ? json.message : "No se pudo actualizar la contrasena.");
        return;
      }

      setData(json);
      setForm(emptyForm());
      setMessage(json.message || "Tu contrasena fue actualizada.");
      setFormErrors({});
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
    } catch {
      setMessage("No se pudo guardar la nueva contrasena en este momento.");
    } finally {
      setSaving(false);
    }
  }

  function PasswordField({
    label,
    name,
    value,
    error,
    visible,
    onToggle,
    onChange
  }: {
    label: string;
    name: keyof FormState;
    value: string;
    error?: string;
    visible: boolean;
    onToggle: () => void;
    onChange: (value: string) => void;
  }) {
    return (
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">{label}</label>
        <div className="relative">
          <input
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 pr-12 outline-none transition focus:border-[#173f96] focus:ring-4 focus:ring-[#173f96]/10"
            name={name}
            onChange={(event) => onChange(event.target.value)}
            type={visible ? "text" : "password"}
            value={value}
          />
          <button
            className="absolute right-3 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
            onClick={onToggle}
            type="button"
          >
            <EyeIcon open={visible} />
          </button>
        </div>
        {error ? <p className="mt-2 text-sm text-rose-600">{error}</p> : null}
      </div>
    );
  }

  const links = data?.links ?? {
    home: "#",
    dashboard: "#",
    account_legacy: "#",
    change_password_legacy: "#",
    reviews: "#",
    logout: "#"
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(96,165,250,0.18),transparent_30%),linear-gradient(180deg,#eef4ff_0%,#f7f9fc_45%,#eef2f8_100%)] text-slate-900">
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 lg:px-8 lg:py-8">
        {loading ? (
          <section className="rounded-[2rem] border border-white/70 bg-white/90 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
            <div className="space-y-4 animate-pulse">
              <div className="h-6 w-40 rounded-full bg-slate-200" />
              <div className="h-12 w-2/5 rounded-3xl bg-slate-200" />
              <div className="h-80 rounded-[1.5rem] bg-slate-200" />
            </div>
          </section>
        ) : null}

        {!loading && fatalError ? (
          <section className="rounded-[2rem] border border-rose-200 bg-white/90 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
            <h2 className="font-[family-name:var(--font-display)] text-3xl text-slate-900">
              No pudimos cargar esta pantalla.
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">{fatalError.message}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {fatalError.login_url ? (
                <a
                  className="inline-flex items-center rounded-full bg-[#173f96] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#123579]"
                  href={fatalError.login_url}
                >
                  Iniciar sesion
                </a>
              ) : null}
              <a className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100" href={links.home}>
                Ir al inicio
              </a>
            </div>
          </section>
        ) : null}

        {!loading && data ? (
          <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <article className="rounded-[2rem] border border-white/70 bg-white/90 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
              <form className="flex flex-col gap-8 p-6 lg:p-8" onSubmit={handleSubmit}>
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#1d4ed8]/20 bg-[#1d4ed8]/5 px-4 py-2 text-sm font-semibold text-[#173f96]">
                    <LockIcon />
                    Seguridad de acceso
                  </span>
                  <h2 className="mt-4 font-[family-name:var(--font-display)] text-4xl leading-tight text-slate-900">
                    Actualiza tu contrasena desde el nuevo panel
                  </h2>
                  <p className="mt-3 text-base leading-7 text-slate-600">
                    El cambio se guarda en tu sistema actual, pero con una experiencia mas clara,
                    mas moderna y con validaciones visibles.
                  </p>
                </div>

                {message ? (
                  <div
                    className={`rounded-2xl px-5 py-4 text-sm font-medium ${Object.keys(formErrors).length > 0
                      ? "border border-amber-200 bg-amber-50 text-amber-800"
                      : "border border-emerald-200 bg-emerald-50 text-emerald-800"
                      }`}
                  >
                    {message}
                  </div>
                ) : null}

                <div className="grid gap-5">
                  <PasswordField
                    error={formErrors.password}
                    label="Contrasena actual"
                    name="password"
                    onChange={(value) => setForm((current) => ({ ...current, password: value }))}
                    onToggle={() => setShowCurrent((value) => !value)}
                    value={form.password}
                    visible={showCurrent}
                  />

                  <PasswordField
                    error={formErrors.password_new}
                    label="Nueva contrasena"
                    name="password_new"
                    onChange={(value) => setForm((current) => ({ ...current, password_new: value }))}
                    onToggle={() => setShowNew((value) => !value)}
                    value={form.password_new}
                    visible={showNew}
                  />

                  <PasswordField
                    error={formErrors.conf_password}
                    label="Confirmar nueva contrasena"
                    name="conf_password"
                    onChange={(value) => setForm((current) => ({ ...current, conf_password: value }))}
                    onToggle={() => setShowConfirm((value) => !value)}
                    value={form.conf_password}
                    visible={showConfirm}
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    className="rounded-full bg-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(23,63,150,0.18)] transition hover:bg-[#123579] disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={saving}
                    type="submit"
                  >
                    {saving ? "Guardando..." : "Guardar nueva contrasena"}
                  </button>
                </div>
              </form>
            </article>

            <aside className="grid gap-6">
              <article className="rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#173f96]/70">
                      Cuenta actual
                    </p>
                    <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl text-slate-900">
                      {data.user.display_name}
                    </h3>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#173f96] text-lg font-semibold text-white">
                    {data.user.initials}
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                  {data.user.email}
                </div>
              </article>

              <article className="overflow-hidden rounded-[2rem] border border-[#173f96]/10 bg-gradient-to-br from-[#173f96] via-[#2151c8] to-[#0b1e5c] p-6 text-white shadow-[0_30px_80px_rgba(15,23,42,0.16)]">
                <span className="inline-flex rounded-full bg-white/12 px-4 py-2 text-sm font-semibold text-white">
                  Recomendacion
                </span>
                <h3 className="mt-4 font-[family-name:var(--font-display)] text-3xl">
                  Usa una contrasena nueva que no hayas usado antes.
                </h3>
                <ul className="mt-4 space-y-2 text-sm leading-7 text-white/85">
                  <li>* Combina letras, numeros y simbolos.</li>
                  <li>* Evita datos obvios como nombre o telefono.</li>
                  <li>* Si la cambias, vuelve a iniciar sesion en otros equipos si hace falta.</li>
                </ul>
              </article>
            </aside>
          </section>
        ) : null}
      </main>
    </div>
  );
}
