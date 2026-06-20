"use client";

import { useEffect, useState, type FormEvent } from "react";

import type { ErrorResponse, ProductItem, ProductsResponse } from "../types";
import { FieldError } from "./field-error";
import { CheckBadgeIcon, PackageIcon, PanelIcon } from "./icons";

type ProductsSectionProps = {
  apiBaseUrl: string;
  listingId: number;
  directoryTypeId: number;
};

type ProductFormValues = {
  title: string;
  description: string;
  price: string;
  expire_date: string;
};

const EMPTY_FORM: ProductFormValues = {
  title: "",
  description: "",
  price: "",
  expire_date: ""
};

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

export function ProductsSection({
  apiBaseUrl,
  listingId,
  directoryTypeId
}: ProductsSectionProps) {
  const [data, setData] = useState<ProductsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState(0);
  const [formValues, setFormValues] = useState<ProductFormValues>(EMPTY_FORM);
  const [pictureFile, setPictureFile] = useState<File | null>(null);
  const [removeCurrentPicture, setRemoveCurrentPicture] = useState(false);

  const editingItem = data?.products.items.find((item) => item.id_product === editingId) ?? null;

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${apiBaseUrl}/userpanel/api/listing-products?id=${listingId}&dir=${directoryTypeId}`,
          { credentials: "include", signal: controller.signal }
        );

        const json = (await response.json()) as ProductsResponse | ErrorResponse;
        if (!response.ok || json.status === "error") {
          setData(null);
          setError("message" in json ? json.message : "No se pudieron cargar los productos.");
          return;
        }

        setData(json);
      } catch {
        if (!controller.signal.aborted) {
          setData(null);
          setError("No se pudo cargar el modulo de productos.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProducts();
    return () => controller.abort();
  }, [apiBaseUrl, directoryTypeId, listingId]);

  function resetForm() {
    setEditingId(0);
    setFormValues(EMPTY_FORM);
    setPictureFile(null);
    setRemoveCurrentPicture(false);
    setFormErrors({});
  }

  function startEdit(item: ProductItem) {
    setEditingId(item.id_product);
    setFormValues({
      title: item.title,
      description: item.description,
      price: item.price,
      expire_date: item.expire_date
    });
    setPictureFile(null);
    setRemoveCurrentPicture(false);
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
      formData.append("product_id", String(editingId));
      formData.append("title", formValues.title);
      formData.append("description", formValues.description);
      formData.append("price", formValues.price);
      formData.append("expire_date", formValues.expire_date);
      if (removeCurrentPicture) {
        formData.append("delete_picture", "1");
      }
      if (pictureFile) {
        formData.append("picture", pictureFile);
      }

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-products`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as ProductsResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo guardar el producto.");
        setFormErrors("errors" in json && json.errors ? json.errors : {});
        return;
      }

      setData(json);
      setMessage(json.message);
      resetForm();
    } catch {
      setError("No se pudo guardar el producto en este momento.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(idProduct: number) {
    if (!window.confirm("Se eliminara este producto. Deseas continuar?")) {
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
      formData.append("product_id", String(idProduct));

      const response = await fetch(`${apiBaseUrl}/userpanel/api/listing-products`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as ProductsResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setError("message" in json ? json.message : "No se pudo eliminar el producto.");
        return;
      }

      setData(json);
      setMessage(json.message);
      if (editingId === idProduct) {
        resetForm();
      }
    } catch {
      setError("No se pudo eliminar el producto en este momento.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Productos</p>
        <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
          <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]"><PackageIcon /></span>
          Organiza tu oferta con productos claros y bien presentados.
        </h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
          Muestra piezas concretas de tu catálogo con precio, vigencia e imagen para que tu
          anuncio también funcione como una vitrina comercial.
        </p>
      </div>

      <section className="rounded-[1.25rem] border border-slate-200 bg-slate-50/80 px-4 py-4 shadow-none">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Recomendaciones</p>
        <ul className="mt-3 grid gap-2 text-sm leading-6 text-slate-600 md:grid-cols-3">
          <li className="flex items-start gap-2"><span className="mt-1 text-emerald-600"><CheckBadgeIcon /></span><span>Usa titulos cortos para que cada producto se entienda rapido.</span></li>
          <li className="flex items-start gap-2"><span className="mt-1 text-emerald-600"><CheckBadgeIcon /></span><span>Incluye una imagen cuando el producto necesite mas contexto visual.</span></li>
          <li className="flex items-start gap-2"><span className="mt-1 text-emerald-600"><CheckBadgeIcon /></span><span>Marca una fecha de vigencia real para mantener tu catálogo actualizado.</span></li>
        </ul>
      </section>

      <form className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">{editingId > 0 ? "Editar producto" : "Nuevo producto"}</p>
            <p className="mt-1 text-sm leading-6 text-slate-500">Agrega los datos esenciales para que la ficha sea clara y atractiva.</p>
          </div>
          {data ? (
            <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">
              {data.products.count} / {data.products.limit || "sin limite"}
            </span>
          ) : null}
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <label className="text-sm font-semibold text-slate-900" htmlFor="product_title">Titulo</label>
            <input id="product_title" className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]" onChange={(event) => setFormValues((current) => ({ ...current, title: event.target.value }))} placeholder="Ejemplo: Laptop empresarial 14 pulgadas" type="text" value={formValues.title} />
            <FieldError message={formErrors.title} />
          </div>

          <div className="lg:col-span-2">
            <label className="text-sm font-semibold text-slate-900" htmlFor="product_description">Descripcion</label>
            <textarea id="product_description" className="mt-2 min-h-[140px] w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]" onChange={(event) => setFormValues((current) => ({ ...current, description: event.target.value }))} placeholder="Resume beneficios, usos y detalles importantes." value={formValues.description} />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="product_price">Precio</label>
            <input id="product_price" className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]" onChange={(event) => setFormValues((current) => ({ ...current, price: event.target.value }))} placeholder="Ejemplo: 199.90" type="text" value={formValues.price} />
            <FieldError message={formErrors.price} />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-900" htmlFor="product_expire_date">Vigente hasta</label>
            <input id="product_expire_date" className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2563eb]" min={getTodayDate()} onChange={(event) => setFormValues((current) => ({ ...current, expire_date: event.target.value }))} type="date" value={formValues.expire_date} />
            <FieldError message={formErrors.expire_date} />
          </div>

          <div className="lg:col-span-2">
            <span className="text-sm font-semibold text-slate-900">Imagen opcional</span>
            <label className="mt-2 flex min-h-[118px] cursor-pointer flex-col items-center justify-center rounded-[1.2rem] border border-dashed border-[#2563eb]/35 bg-[#f8fbff] px-4 py-5 text-center transition hover:border-[#2563eb] hover:bg-[#eff6ff]">
              <span className="text-sm font-semibold text-slate-700">{pictureFile ? pictureFile.name : editingItem?.picture ? "Reemplazar imagen" : "Elegir imagen"}</span>
              <span className="mt-2 text-xs text-slate-500">JPG, PNG o GIF</span>
              <input accept=".jpg,.jpeg,.png,.gif,image/jpeg,image/png,image/gif" className="hidden" onChange={(event) => { setPictureFile(event.target.files?.[0] ?? null); setRemoveCurrentPicture(false); }} type="file" />
            </label>
            {editingItem?.picture ? (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="text-xs text-slate-500">Este producto ya tiene una imagen guardada.</span>
                <button className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${removeCurrentPicture ? "border-rose-200 bg-rose-50 text-rose-700" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"}`} onClick={() => setRemoveCurrentPicture((current) => !current)} type="button">
                  {removeCurrentPicture ? "Se quitara al guardar" : "Quitar imagen actual"}
                </button>
              </div>
            ) : null}
            <FieldError message={formErrors.picture} />
          </div>
        </div>

        {message ? <p className="mt-4 rounded-[1rem] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{message}</p> : null}
        {error ? <p className="mt-4 rounded-[1rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p> : null}

        <div className="mt-5 flex flex-wrap gap-3">
          <button className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.22)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70" disabled={saving || (!editingId && !data?.products.can_add_more)} type="submit">
            {saving ? "Guardando..." : editingId > 0 ? "Actualizar producto" : "Agregar producto"}
          </button>
          {editingId > 0 ? <button className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50" onClick={resetForm} type="button">Cancelar</button> : null}
        </div>
      </form>

      {loading ? (
        <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-6 shadow-sm"><div className="animate-pulse space-y-4"><div className="h-40 rounded-[1.4rem] bg-slate-100" /></div></div>
      ) : data?.products.items.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {data.products.items.map((item) => (
            <article className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm" key={item.id_product}>
              {item.thumbnail_url ? <div className="overflow-hidden rounded-[1.2rem] border border-slate-200 bg-slate-50"><img alt={item.title} className="aspect-[16/10] w-full object-cover" src={item.thumbnail_url || item.picture_url} /></div> : null}
              <h4 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h4>
              <p className="mt-2 text-sm leading-7 text-slate-600">{item.description || "Sin descripcion adicional."}</p>
              <dl className="mt-4 grid gap-3 text-sm text-slate-600">
                <div className="flex items-center justify-between gap-3"><dt className="font-semibold text-slate-900">Precio</dt><dd>{item.price || "0.00"}</dd></div>
                <div className="flex items-center justify-between gap-3"><dt className="font-semibold text-slate-900">Vigencia</dt><dd>{item.expire_date || "Sin fecha"}</dd></div>
              </dl>
              <div className="mt-5 flex flex-wrap gap-3">
                <button className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.18)] transition hover:-translate-y-0.5" onClick={() => startEdit(item)} type="button">Editar</button>
                <button className="rounded-full border border-rose-200 px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50" onClick={() => handleDelete(item.id_product)} type="button">Eliminar</button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-[1.6rem] border border-slate-200/80 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#173f96]/10 text-[#173f96]"><PanelIcon /></div>
          <p className="mt-4 text-lg font-semibold text-slate-900">Aun no has agregado productos.</p>
          <p className="mt-2 text-sm leading-7 text-slate-500">Crea tus primeras fichas para convertir el anuncio en una vitrina mas completa.</p>
        </div>
      )}
    </section>
  );
}
