"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

type AccountResponse = {
  status: "success";
  message: string;
  account: {
    id_user: number;
    id_user_address: number;
    email: string;
    first_name: string;
    last_name: string;
    organization: string;
    fax: string;
    phone: string;
    screen_name: string;
    display_name: string;
    initials: string;
    profile_completion: number;
    address_summary: string;
    address_fields: Array<{
      key: string;
      meta_id: number;
      label: string;
      required: boolean;
      value: string;
    }>;
  };
  links: {
    home: string;
    dashboard: string;
    account_legacy: string;
    change_password: string;
    reviews: string;
    logout: string;
  };
};

type AccountErrorResponse = {
  status: "error";
  message: string;
  login_url?: string;
  errors?: Record<string, string>;
  account?: AccountResponse["account"];
  links?: AccountResponse["links"];
};

type FormState = {
  id_user_address: number;
  first_name: string;
  last_name: string;
  organization: string;
  fax: string;
  phone: string;
  screen_name: string;
  addresses: Record<string, string>;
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

function ProfileIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
      <path
        d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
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
    id_user_address: 0,
    first_name: "",
    last_name: "",
    organization: "",
    fax: "",
    phone: "",
    screen_name: "",
    addresses: {}
  };
}

function mapAccountToForm(account: AccountResponse["account"]): FormState {
  const addresses: Record<string, string> = {};

  account.address_fields.forEach((field) => {
    addresses[field.key] = field.value;
  });

  return {
    id_user_address: account.id_user_address,
    first_name: account.first_name,
    last_name: account.last_name,
    organization: account.organization,
    fax: account.fax,
    phone: account.phone,
    screen_name: account.screen_name,
    addresses
  };
}

export default function AccountPage() {
  const [data, setData] = useState<AccountResponse | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [fatalError, setFatalError] = useState<AccountErrorResponse | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadAccount() {
      setLoading(true);
      setFatalError(null);

      try {
        const response = await fetch(`${getApiBaseUrl()}/userpanel/api/account`, {
          credentials: "include",
          signal: controller.signal
        });

        const json = (await response.json()) as AccountResponse | AccountErrorResponse;

        if (!response.ok || json.status === "error") {
          setFatalError({
            status: "error",
            message: "message" in json ? json.message : "No se pudo cargar la cuenta.",
            login_url: "login_url" in json ? json.login_url : undefined
          });
          return;
        }

        setData(json);
        setForm(mapAccountToForm(json.account));
        setMessage(json.message || "");
        setFormErrors({});
      } catch {
        if (controller.signal.aborted) {
          return;
        }

        setFatalError({
          status: "error",
          message: "No fue posible conectar la pantalla de cuenta con tu backend."
        });
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadAccount();

    return () => controller.abort();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setFormErrors({});

    try {
      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/account`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const json = (await response.json()) as AccountResponse | AccountErrorResponse;

      if (!response.ok || json.status === "error") {
        setFormErrors("errors" in json && json.errors ? json.errors : {});
        setMessage("message" in json ? json.message : "No se pudo guardar la cuenta.");

        if ("account" in json && json.account) {
          setForm(mapAccountToForm(json.account));
        }

        return;
      }

      setData(json);
      setForm(mapAccountToForm(json.account));
      setMessage(json.message || "Los datos fueron actualizados.");
      setFormErrors({});
    } catch {
      setMessage("No se pudo guardar los cambios en este momento.");
    } finally {
      setSaving(false);
    }
  }

  function updateField(field: keyof Omit<FormState, "addresses">, value: string | number) {
    setForm((current) => ({
      ...current,
      [field]: value
    }));
  }

  function updateAddress(key: string, value: string) {
    setForm((current) => ({
      ...current,
      addresses: {
        ...current.addresses,
        [key]: value
      }
    }));
  }

  const links = data?.links ?? {
    home: "#",
    dashboard: "#",
    account_legacy: "#",
    change_password: "#",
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
              <div className="h-96 rounded-[1.5rem] bg-slate-200" />
            </div>
          </section>
        ) : null}

        {!loading && fatalError ? (
          <section className="rounded-[2rem] border border-rose-200 bg-white/90 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
            <h2 className="font-[family-name:var(--font-display)] text-3xl text-slate-900">
              No pudimos cargar tu cuenta.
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
          <>
            <section className="rounded-[2rem] border border-white/70 bg-white/90 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
              <div className="flex flex-col gap-6 p-6 lg:p-8">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="max-w-3xl">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#1d4ed8]/20 bg-[#1d4ed8]/5 px-4 py-2 text-sm font-semibold text-[#173f96]">
                      <ProfileIcon />
                      Cuenta real del sistema
                    </span>
                    <h2 className="mt-4 font-[family-name:var(--font-display)] text-4xl leading-tight text-slate-900">
                      {data.account.display_name}
                    </h2>
                    <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
                      Estamos usando los mismos campos reales de tu panel actual, pero con una
                      interfaz mas clara y ordenada.
                    </p>
                  </div>

                  <div className="rounded-[1.75rem] border border-[#173f96]/10 bg-[#173f96]/5 px-5 py-4">
                    <div className="text-sm font-semibold text-[#173f96]">Perfil completado</div>
                    <div className="mt-2 text-3xl font-bold text-slate-900">
                      {data.account.profile_completion}%
                    </div>
                    <div className="mt-2 h-2.5 w-48 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96]"
                        style={{ width: `${data.account.profile_completion}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
                  <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 font-semibold text-slate-700">
                    {data.account.email}
                  </span>
                  {data.account.address_summary ? (
                    <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 font-semibold text-slate-700">
                      {data.account.address_summary}
                    </span>
                  ) : null}
                </div>
              </div>
            </section>

            <section className="rounded-[2rem] border border-white/70 bg-white/90 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
              <form className="flex flex-col gap-8 p-6 lg:p-8" onSubmit={handleSubmit}>
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="font-[family-name:var(--font-display)] text-3xl text-slate-900">
                      Editar datos de cuenta
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-slate-500">
                      Los cambios se guardan en tu misma base actual, pero desde el nuevo panel.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <a
                      className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#173f96]/20 hover:bg-slate-50"
                      href={links.home}
                    >
                      Ir al inicio
                    </a>
                    <button
                      className="rounded-full bg-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(23,63,150,0.18)] transition hover:bg-[#123579] disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={saving}
                      type="submit"
                    >
                      {saving ? "Guardando..." : "Guardar cambios"}
                    </button>
                  </div>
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

                <div className="grid gap-5 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">Correo</label>
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700">
                      {data.account.email}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Nombre <span className="text-rose-500">*</span>
                    </label>
                    <input
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#173f96] focus:ring-4 focus:ring-[#173f96]/10"
                      name="first_name"
                      onChange={(event) => updateField("first_name", event.target.value)}
                      value={form.first_name}
                    />
                    {formErrors.first_name ? (
                      <p className="mt-2 text-sm text-rose-600">{formErrors.first_name}</p>
                    ) : null}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Apellido <span className="text-rose-500">*</span>
                    </label>
                    <input
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#173f96] focus:ring-4 focus:ring-[#173f96]/10"
                      name="last_name"
                      onChange={(event) => updateField("last_name", event.target.value)}
                      value={form.last_name}
                    />
                    {formErrors.last_name ? (
                      <p className="mt-2 text-sm text-rose-600">{formErrors.last_name}</p>
                    ) : null}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">Organizacion</label>
                    <input
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#173f96] focus:ring-4 focus:ring-[#173f96]/10"
                      name="organization"
                      onChange={(event) => updateField("organization", event.target.value)}
                      value={form.organization}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">Fax</label>
                    <input
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#173f96] focus:ring-4 focus:ring-[#173f96]/10"
                      name="fax"
                      onChange={(event) => updateField("fax", event.target.value)}
                      value={form.fax}
                    />
                    {formErrors.fax ? <p className="mt-2 text-sm text-rose-600">{formErrors.fax}</p> : null}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">Telefono</label>
                    <input
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#173f96] focus:ring-4 focus:ring-[#173f96]/10"
                      name="phone"
                      onChange={(event) => updateField("phone", event.target.value)}
                      value={form.phone}
                    />
                    {formErrors.phone ? <p className="mt-2 text-sm text-rose-600">{formErrors.phone}</p> : null}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">Screen name</label>
                    <input
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#173f96] focus:ring-4 focus:ring-[#173f96]/10"
                      name="screen_name"
                      onChange={(event) => updateField("screen_name", event.target.value)}
                      value={form.screen_name}
                    />
                    <p className="mt-2 text-sm text-slate-500">
                      Este dato se usa cuando el usuario necesita dejar comentarios o reviews.
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-8">
                  <div className="mb-5">
                    <h4 className="font-[family-name:var(--font-display)] text-2xl text-slate-900">
                      Direccion y datos complementarios
                    </h4>
                    <p className="mt-2 text-sm leading-7 text-slate-500">
                      Estos campos se generan desde tu configuracion actual de `metaaddress`.
                    </p>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    {data.account.address_fields.map((field) => (
                      <div key={field.key}>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          {field.label}{" "}
                          {field.required ? <span className="text-rose-500">*</span> : null}
                        </label>
                        <input
                          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#173f96] focus:ring-4 focus:ring-[#173f96]/10"
                          name={field.key}
                          onChange={(event) => updateAddress(field.key, event.target.value)}
                          value={form.addresses[field.key] ?? ""}
                        />
                        {formErrors[`addresses.${field.key}`] ? (
                          <p className="mt-2 text-sm text-rose-600">
                            {formErrors[`addresses.${field.key}`]}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              </form>
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}
