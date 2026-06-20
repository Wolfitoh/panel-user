"use client";

import LinkExtension from "@tiptap/extension-link";
import StarterKit from "@tiptap/starter-kit";
import { EditorContent, useEditor } from "@tiptap/react";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AddressesSection } from "./components/addresses-section";
import { BannersSection } from "./components/banners-section";
import { DocumentsSection } from "./components/documents-section";
import { EditorImagesSection } from "./components/editor-images-section";
import { FieldError } from "./components/field-error";
import { GallerySection } from "./components/gallery-section";
import { GuidesSection } from "./components/guides-section";
import { HtmlPlayerSection } from "./components/html-player-section";
import { JobsSection } from "./components/jobs-section";
import { LegacyModuleSection } from "./components/legacy-module-section";
import { ListingHeroSection } from "./components/listing-hero-section";
import { ListingReviewsSection } from "./components/listing-reviews-section";
import { ProductsSection } from "./components/products-section";
import { StatisticsSection } from "./components/statistics-section";
import { CheckBadgeIcon, ClockIcon, ImageIcon, LayersIcon, PanelIcon, SparklesIcon } from "./components/icons";
import { PromotionsSection } from "./components/promotions-section";
import { SelectionModuleSection } from "./components/selection-module-section";
import { VideosSection } from "./components/videos-section";
import type {
  AddressItem,
  AddressesResponse,
  EditorField,
  ErrorResponse,
  GalleryResponse,
  ListingResponse,
  LocationSearchResponse,
  LogoResponse,
  SelectionModuleResponse
} from "./types";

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

function LoadingState() {
  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-44 rounded-full bg-slate-200" />
          <div className="h-12 w-3/5 rounded-3xl bg-slate-200" />
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="h-24 rounded-[1.5rem] bg-slate-200" />
            <div className="h-24 rounded-[1.5rem] bg-slate-200" />
            <div className="h-24 rounded-[1.5rem] bg-slate-200" />
          </div>
        </div>
      </div>
      <div className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
        <div className="animate-pulse space-y-4">
          <div className="h-5 w-52 rounded-full bg-slate-200" />
          <div className="h-16 rounded-[1.5rem] bg-slate-200" />
          <div className="h-56 rounded-[1.5rem] bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

const ALLOWED_RICH_TAGS = new Set(["P", "BR", "STRONG", "B", "EM", "I", "UL", "OL", "LI", "A"]);

function isSafeRichHref(href: string) {
  const value = href.trim();
  if (!value) {
    return false;
  }

  return /^(https?:|mailto:|tel:)/i.test(value) || value.startsWith("/");
}

function sanitizeRichTextHtml(html: string) {
  if (typeof window === "undefined") {
    return html;
  }

  const parser = new DOMParser();
  const documentNode = parser.parseFromString(`<div>${html}</div>`, "text/html");
  const root = documentNode.body.firstElementChild;

  if (!root) {
    return "";
  }

  const unwrap = (element: HTMLElement) => {
    const parent = element.parentNode;
    if (!parent) {
      return;
    }

    while (element.firstChild) {
      parent.insertBefore(element.firstChild, element);
    }

    parent.removeChild(element);
  };

  const walk = (node: Node) => {
    const children = Array.from(node.childNodes);

    children.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        return;
      }

      if (child.nodeType !== Node.ELEMENT_NODE) {
        node.removeChild(child);
        return;
      }

      const element = child as HTMLElement;
      walk(element);

      if (!ALLOWED_RICH_TAGS.has(element.tagName)) {
        unwrap(element);
        return;
      }

      Array.from(element.attributes).forEach((attribute) => {
        const attributeName = attribute.name.toLowerCase();
        if (element.tagName === "A" && attributeName === "href") {
          return;
        }

        element.removeAttribute(attribute.name);
      });

      if (element.tagName === "A") {
        const href = element.getAttribute("href") ?? "";
        if (!isSafeRichHref(href)) {
          unwrap(element);
          return;
        }

        element.setAttribute("href", href.trim());
        element.setAttribute("rel", "nofollow noopener noreferrer");
        element.setAttribute("target", "_blank");
      }
    });
  };

  walk(root);
  return root.innerHTML.trim();
}

function getHtmlTextLength(html: string) {
  if (typeof window === "undefined") {
    return html.length;
  }

  const parser = new DOMParser();
  const documentNode = parser.parseFromString(`<div>${html}</div>`, "text/html");
  return (documentNode.body.textContent ?? "").trim().length;
}

type RichTextEditorProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  helpText?: string;
  errorMessage?: string;
};

const RENDERED_MODULE_KEYS = new Set([
  "basic_information",
  "module_1",
  "module_2",
  "module_3",
  "module_4",
  "module_5",
  "module_6",
  "module_7",
  "module_8",
  "module_9",
  "module_10",
  "module_13",
  "module_14",
  "module_15",
  "module_16",
  "module_18",
  "module_19",
  "statistics"
]);

function RichTextEditor({
  id,
  value,
  onChange,
  maxLength,
  helpText,
  errorMessage
}: RichTextEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        blockquote: false,
        codeBlock: false,
        code: false,
        heading: false,
        horizontalRule: false
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "nofollow noopener noreferrer",
          target: "_blank"
        }
      })
    ],
    content: sanitizeRichTextHtml(value),
    editorProps: {
      attributes: {
        id,
        class:
          "min-h-[220px] px-4 py-3 text-sm leading-7 text-slate-900 outline-none [&_a]:text-[#173f96] [&_a]:underline [&_li]:ml-5 [&_ol]:list-decimal [&_p]:mb-3 [&_ul]:list-disc"
      },
      transformPastedText(text) {
        return text;
      }
    },
    onUpdate({ editor: currentEditor }) {
      onChange(sanitizeRichTextHtml(currentEditor.getHTML()));
    }
  });

  useEffect(() => {
    if (!editor) {
      return;
    }

    const sanitizedValue = sanitizeRichTextHtml(value);
    if (sanitizeRichTextHtml(editor.getHTML()) !== sanitizedValue) {
      editor.commands.setContent(sanitizedValue, { emitUpdate: false });
    }
  }, [editor, value]);

  function insertLink() {
    if (!editor) {
      return;
    }

    const href = window.prompt("Ingresa la URL del enlace");
    if (href === null) {
      return;
    }

    const sanitizedHref = href.trim();
    if (sanitizedHref === "") {
      editor.chain().focus().unsetLink().run();
      return;
    }

    if (!isSafeRichHref(sanitizedHref)) {
      window.alert("Solo se permiten enlaces http, https, mailto, tel o rutas internas.");
      return;
    }

    editor.chain().focus().setLink({ href: sanitizedHref }).run();
  }

  const plainTextLength = getHtmlTextLength(value);

  return (
    <>
      <div className="overflow-hidden rounded-[1.1rem] border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap gap-2 border-b border-slate-200 bg-slate-50 px-3 py-3">
          <button
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${editor?.isActive("bold")
              ? "border-[#173f96] bg-[#173f96] text-white"
              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            onClick={() => editor?.chain().focus().toggleBold().run()}
            type="button"
          >
            Negrita
          </button>
          <button
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${editor?.isActive("italic")
              ? "border-[#173f96] bg-[#173f96] text-white"
              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            type="button"
          >
            Cursiva
          </button>
          <button
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${editor?.isActive("bulletList")
              ? "border-[#173f96] bg-[#173f96] text-white"
              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
            type="button"
          >
            Lista
          </button>
          <button
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${editor?.isActive("orderedList")
              ? "border-[#173f96] bg-[#173f96] text-white"
              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
            type="button"
          >
            Numerada
          </button>
          <button
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${editor?.isActive("link")
              ? "border-[#173f96] bg-[#173f96] text-white"
              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            onClick={insertLink}
            type="button"
          >
            Enlace
          </button>
          <button
            className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
            onClick={() => editor?.chain().focus().unsetAllMarks().clearNodes().run()}
            type="button"
          >
            Limpiar formato
          </button>
        </div>
        <EditorContent editor={editor} />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
        <span>Formato seguro: negrita, cursiva, listas y enlaces.</span>
        {typeof maxLength === "number" && maxLength > 0 ? (
          <span>{Math.max(maxLength - plainTextLength, 0)} caracteres sugeridos disponibles</span>
        ) : null}
      </div>
      {helpText ? <p className="mt-2 text-xs leading-6 text-slate-500">{helpText}</p> : null}
      <FieldError message={errorMessage} />
    </>
  );
}

function EditListingPageContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";
  const dir = searchParams.get("dir") ?? "";

  const [data, setData] = useState<ListingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<ErrorResponse | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [showPersonalContact, setShowPersonalContact] = useState(false);
  const [flashMessage, setFlashMessage] = useState("");
  const [activeTab, setActiveTab] = useState("basic_information");
  const [logoData, setLogoData] = useState<LogoResponse | null>(null);
  const [logoLoading, setLogoLoading] = useState(false);
  const [logoSaving, setLogoSaving] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoMessage, setLogoMessage] = useState("");
  const [logoError, setLogoError] = useState("");
  const [galleryData, setGalleryData] = useState<GalleryResponse | null>(null);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [gallerySaving, setGallerySaving] = useState(false);
  const [galleryMessage, setGalleryMessage] = useState("");
  const [galleryError, setGalleryError] = useState("");
  const [galleryName, setGalleryName] = useState("");
  const [galleryFile, setGalleryFile] = useState<File | null>(null);
  const [galleryDrafts, setGalleryDrafts] = useState<Record<number, { name: string; feature: boolean }>>({});
  const [galleryFiles, setGalleryFiles] = useState<Record<number, File | null>>({});
  const [addressesData, setAddressesData] = useState<AddressesResponse | null>(null);
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [addressesSaving, setAddressesSaving] = useState(false);
  const [addressesMessage, setAddressesMessage] = useState("");
  const [addressesError, setAddressesError] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [locationResults, setLocationResults] = useState<Array<{ id_location_pool: number; long_location: string }>>([]);
  const [locationSearchLoading, setLocationSearchLoading] = useState(false);
  const [selectedLocationPool, setSelectedLocationPool] = useState<number>(0);
  const [editingLocationId, setEditingLocationId] = useState<number>(0);
  const [editingAddressId, setEditingAddressId] = useState<number>(0);
  const [addressFormValues, setAddressFormValues] = useState<Record<string, string>>({});
  const [addressFormErrors, setAddressFormErrors] = useState<Record<string, string>>({});
  const [categoriesData, setCategoriesData] = useState<SelectionModuleResponse | null>(null);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoriesSaving, setCategoriesSaving] = useState(false);
  const [categoriesMessage, setCategoriesMessage] = useState("");
  const [categoriesError, setCategoriesError] = useState("");
  const [categoriesSearch, setCategoriesSearch] = useState("");
  const [categoryDraftSelection, setCategoryDraftSelection] = useState<number[]>([]);
  const [featuresData, setFeaturesData] = useState<SelectionModuleResponse | null>(null);
  const [featuresLoading, setFeaturesLoading] = useState(false);
  const [featuresSaving, setFeaturesSaving] = useState(false);
  const [featuresMessage, setFeaturesMessage] = useState("");
  const [featuresError, setFeaturesError] = useState("");
  const [featuresSearch, setFeaturesSearch] = useState("");
  const [featureDraftSelection, setFeatureDraftSelection] = useState<number[]>([]);

  const queryReady = id !== "" && dir !== "";

  useEffect(() => {
    if (!queryReady) {
      setLoading(false);
      setError({
        status: "error",
        message: "Faltan el ID o la seccion del listing para cargar esta pantalla."
      });
      return;
    }

    const controller = new AbortController();

    async function loadListing() {
      setLoading(true);
      setError(null);
      setFlashMessage("");

      try {
        const response = await fetch(
          `${getApiBaseUrl()}/userpanel/api/listing?id=${encodeURIComponent(id)}&dir=${encodeURIComponent(dir)}`,
          {
            credentials: "include",
            signal: controller.signal
          }
        );

        const json = (await response.json()) as ListingResponse | ErrorResponse;

        if (!response.ok || json.status === "error") {
          setData(null);
          setError({
            status: "error",
            message: "message" in json ? json.message : "No se pudo cargar el listing.",
            login_url: "login_url" in json ? json.login_url : undefined,
            errors: "errors" in json ? json.errors : undefined
          });
          return;
        }

        setData(json);
        setFormValues(
          json.editor.fields.reduce<Record<string, string>>((accumulator, field) => {
            accumulator[field.key] = field.value ?? "";
            return accumulator;
          }, {})
        );
        setFormErrors({});
        setShowPersonalContact(json.editor.show_personal_contact.value);
        setActiveTab("basic_information");
      } catch {
        if (controller.signal.aborted) {
          return;
        }

        setData(null);
        setError({
          status: "error",
          message: "No fue posible conectar esta vista con el backend."
        });
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadListing();

    return () => controller.abort();
  }, [dir, id, queryReady]);

  const activeTabData = data?.editor.tabs.find((tab) => tab.key === activeTab || tab.module_key === activeTab) ?? null;
  const pendingTabs = data?.editor.tabs.filter((tab) => !tab.implemented) ?? [];
  const hasLogoTab = data?.editor.tabs.some((tab) => tab.key === "module_1" && tab.implemented) ?? false;
  const hasGalleryTab = data?.editor.tabs.some((tab) => tab.key === "module_2" && tab.implemented) ?? false;
  const hasAddressesTab = data?.editor.tabs.some((tab) => tab.key === "module_4" && tab.implemented) ?? false;
  const hasFeaturesTab = data?.editor.tabs.some((tab) => tab.key === "module_3" && tab.implemented) ?? false;
  const hasCategoriesTab = data?.editor.tabs.some((tab) => tab.key === "module_5" && tab.implemented) ?? false;
  const hasPromotionsTab = data?.editor.tabs.some((tab) => tab.key === "module_6" && tab.implemented) ?? false;
  const hasVideosTab = data?.editor.tabs.some((tab) => tab.key === "module_7" && tab.implemented) ?? false;
  const hasListingReviewsTab = data?.editor.tabs.some((tab) => tab.key === "module_8" && tab.implemented) ?? false;
  const hasJobsTab = data?.editor.tabs.some((tab) => tab.key === "module_9" && tab.implemented) ?? false;
  const hasBannersTab = data?.editor.tabs.some((tab) => tab.key === "module_10" && tab.implemented) ?? false;
  const hasHtmlPlayerTab = data?.editor.tabs.some((tab) => tab.key === "module_13" && tab.implemented) ?? false;
  const hasDocumentsTab = data?.editor.tabs.some((tab) => tab.key === "module_14" && tab.implemented) ?? false;
  const hasEditorImagesTab = data?.editor.tabs.some((tab) => tab.key === "module_15" && tab.implemented) ?? false;
  const hasProductsTab = data?.editor.tabs.some((tab) => tab.key === "module_16" && tab.implemented) ?? false;
  const hasLogoWithBannerTab = data?.editor.tabs.some((tab) => tab.key === "module_18" && tab.implemented) ?? false;
  const hasGuides19Tab = data?.editor.tabs.some((tab) => tab.key === "module_19" && tab.implemented) ?? false;
  const listingId = data?.listing.id_listing ?? 0;
  const directoryTypeId = data?.listing.id_directory_type ?? 0;
  const shouldRenderLegacyModule =
    activeTabData !== null &&
    activeTabData.implemented &&
    !RENDERED_MODULE_KEYS.has(activeTabData.module_key || activeTabData.key);

  useEffect(() => {
    setActiveTab("basic_information");
    setLogoData(null);
    setLogoFile(null);
    setLogoMessage("");
    setLogoError("");
    setGalleryData(null);
    setGalleryMessage("");
    setGalleryError("");
    setGalleryFile(null);
    setGalleryName("");
    setGalleryDrafts({});
    setGalleryFiles({});
    setAddressesData(null);
    setAddressesMessage("");
    setAddressesError("");
    setLocationQuery("");
    setLocationResults([]);
    setSelectedLocationPool(0);
    setEditingLocationId(0);
    setEditingAddressId(0);
    setAddressFormValues({});
    setAddressFormErrors({});
  }, [dir, id]);

  useEffect(() => {
    const logoTabActive = activeTab === "module_1" || activeTab === "module_18";
    const canUseLogoModule = hasLogoTab || hasLogoWithBannerTab;

    if (!data || listingId <= 0 || directoryTypeId <= 0 || !logoTabActive || !canUseLogoModule) {
      return;
    }

    const controller = new AbortController();

    async function loadLogo() {
      setLogoLoading(true);
      setLogoError("");

      try {
        const response = await fetch(
          `${getApiBaseUrl()}/userpanel/api/listing-logo?id=${listingId}&dir=${directoryTypeId}`,
          {
            credentials: "include",
            signal: controller.signal
          }
        );

        const json = (await response.json()) as LogoResponse | ErrorResponse;

        if (!response.ok || json.status === "error") {
          setLogoData(null);
          setLogoError("message" in json ? json.message : "No se pudo cargar el logo.");
          return;
        }

        setLogoData(json);
      } catch {
        if (!controller.signal.aborted) {
          setLogoData(null);
          setLogoError("No se pudo cargar el modulo de logo.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLogoLoading(false);
        }
      }
    }

    loadLogo();

    return () => controller.abort();
  }, [activeTab, data, directoryTypeId, hasLogoTab, hasLogoWithBannerTab, listingId]);

  useEffect(() => {
    const galleryTabActive = activeTab === "module_2" || activeTab === "module_18";
    if (!data || listingId <= 0 || directoryTypeId <= 0 || !galleryTabActive) {
      return;
    }

    if (activeTab === "module_2" && !hasGalleryTab) {
      return;
    }

    const controller = new AbortController();

    async function loadGallery() {
      setGalleryLoading(true);
      setGalleryError("");

      try {
        const response = await fetch(
          `${getApiBaseUrl()}/userpanel/api/listing-gallery?id=${listingId}&dir=${directoryTypeId}`,
          {
            credentials: "include",
            signal: controller.signal
          }
        );

        const json = (await response.json()) as GalleryResponse | ErrorResponse;

        if (!response.ok || json.status === "error") {
          setGalleryData(null);
          setGalleryError("message" in json ? json.message : "No se pudo cargar la galeria.");
          return;
        }

        setGalleryData(json);
        setGalleryDrafts(
          json.gallery.items.reduce<Record<number, { name: string; feature: boolean }>>((accumulator, item) => {
            accumulator[item.id_gallery] = { name: item.name, feature: item.feature };
            return accumulator;
          }, {})
        );
      } catch {
        if (!controller.signal.aborted) {
          setGalleryData(null);
          setGalleryError("No se pudo cargar el modulo de galeria.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setGalleryLoading(false);
        }
      }
    }

    loadGallery();

    return () => controller.abort();
  }, [activeTab, data, directoryTypeId, hasGalleryTab, listingId]);

  useEffect(() => {
    if (!data || listingId <= 0 || directoryTypeId <= 0 || activeTab !== "module_4" || !hasAddressesTab) {
      return;
    }

    const controller = new AbortController();

    async function loadAddresses() {
      setAddressesLoading(true);
      setAddressesError("");

      try {
        const response = await fetch(
          `${getApiBaseUrl()}/userpanel/api/listing-addresses?id=${listingId}&dir=${directoryTypeId}`,
          {
            credentials: "include",
            signal: controller.signal
          }
        );

        const json = (await response.json()) as AddressesResponse | ErrorResponse;

        if (!response.ok || json.status === "error") {
          setAddressesData(null);
          setAddressesError("message" in json ? json.message : "No se pudo cargar el modulo de direcciones.");
          return;
        }

        setAddressesData(json);
      } catch {
        if (!controller.signal.aborted) {
          setAddressesData(null);
          setAddressesError("No se pudo cargar el modulo de direcciones.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setAddressesLoading(false);
        }
      }
    }

    loadAddresses();

    return () => controller.abort();
  }, [activeTab, data, directoryTypeId, hasAddressesTab, listingId]);

  useEffect(() => {
    if (!data || listingId <= 0 || directoryTypeId <= 0 || activeTab !== "module_5" || !hasCategoriesTab) {
      return;
    }

    const controller = new AbortController();

    async function loadCategories() {
      setCategoriesLoading(true);
      setCategoriesError("");

      try {
        const response = await fetch(
          `${getApiBaseUrl()}/userpanel/api/listing-categories?id=${listingId}&dir=${directoryTypeId}`,
          {
            credentials: "include",
            signal: controller.signal
          }
        );

        const json = (await response.json()) as SelectionModuleResponse | ErrorResponse;
        if (!response.ok || json.status === "error") {
          setCategoriesData(null);
          setCategoriesError("message" in json ? json.message : "No se pudo cargar el modulo de categorias.");
          return;
        }

        setCategoriesData(json);
        setCategoryDraftSelection(json.selection.selected_ids);
      } catch {
        if (!controller.signal.aborted) {
          setCategoriesData(null);
          setCategoriesError("No se pudo cargar el modulo de categorias.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setCategoriesLoading(false);
        }
      }
    }

    loadCategories();

    return () => controller.abort();
  }, [activeTab, data, directoryTypeId, hasCategoriesTab, listingId]);

  useEffect(() => {
    if (!data || listingId <= 0 || directoryTypeId <= 0 || activeTab !== "module_3" || !hasFeaturesTab) {
      return;
    }

    const controller = new AbortController();

    async function loadFeaturesServices() {
      setFeaturesLoading(true);
      setFeaturesError("");

      try {
        const response = await fetch(
          `${getApiBaseUrl()}/userpanel/api/listing-features-services?id=${listingId}&dir=${directoryTypeId}`,
          {
            credentials: "include",
            signal: controller.signal
          }
        );

        const json = (await response.json()) as SelectionModuleResponse | ErrorResponse;
        if (!response.ok || json.status === "error") {
          setFeaturesData(null);
          setFeaturesError("message" in json ? json.message : "No se pudo cargar el modulo de caracteristicas y servicios.");
          return;
        }

        setFeaturesData(json);
        setFeatureDraftSelection(json.selection.selected_ids);
      } catch {
        if (!controller.signal.aborted) {
          setFeaturesData(null);
          setFeaturesError("No se pudo cargar el modulo de caracteristicas y servicios.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setFeaturesLoading(false);
        }
      }
    }

    loadFeaturesServices();

    return () => controller.abort();
  }, [activeTab, data, directoryTypeId, hasFeaturesTab, listingId]);

  useEffect(() => {
    if (!addressesData || editingLocationId !== 0) {
      return;
    }

    const firstLocation = addressesData.addresses.locations[0];
    if (!firstLocation) {
      return;
    }

    const firstAddress = firstLocation.addresses[0];
    setEditingLocationId(firstLocation.id_location);
    setEditingAddressId(firstAddress?.id_address ?? 0);
    setAddressFormValues(firstAddress?.fields ?? {});
    setAddressFormErrors({});
  }, [addressesData, editingLocationId]);

  useEffect(() => {
    if (activeTab !== "module_4" || locationQuery.trim().length < 2) {
      setLocationResults([]);
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLocationSearchLoading(true);

      try {
        const response = await fetch(
          `${getApiBaseUrl()}/userpanel/api/location-search?q=${encodeURIComponent(locationQuery.trim())}`,
          {
            credentials: "include",
            signal: controller.signal
          }
        );

        const json = (await response.json()) as LocationSearchResponse | ErrorResponse;
        if (!response.ok || json.status === "error") {
          setLocationResults([]);
          return;
        }

        setLocationResults(json.results);
      } catch {
        if (!controller.signal.aborted) {
          setLocationResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLocationSearchLoading(false);
        }
      }
    }, 250);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [activeTab, locationQuery]);

  function updateFieldValue(key: string, value: string) {
    setFormValues((current) => ({
      ...current,
      [key]: value
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!data) {
      return;
    }

    setSaving(true);
    setFlashMessage("");
    setFormErrors({});

    try {
      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/listing`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id_listing: data.listing.id_listing,
          id_directory_type: data.listing.id_directory_type,
          show_personal_contact: showPersonalContact,
          fields: formValues
        })
      });

      const json = (await response.json()) as ListingResponse | ErrorResponse;

      if (!response.ok || json.status === "error") {
        setError({
          status: "error",
          message: "message" in json ? json.message : "No se pudo guardar el listing."
        });
        setFormErrors("errors" in json && json.errors ? json.errors : {});
        return;
      }

      setData(json);
      setError(null);
      setFlashMessage(json.message);
      setFormErrors({});
      setFormValues(
        json.editor.fields.reduce<Record<string, string>>((accumulator, field) => {
          accumulator[field.key] = field.value ?? "";
          return accumulator;
        }, {})
      );
      setShowPersonalContact(json.editor.show_personal_contact.value);
    } catch {
      setError({
        status: "error",
        message: "No se pudieron guardar los cambios en este momento."
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleLogoUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!data || !logoFile) {
      setLogoError("Selecciona una imagen para continuar.");
      return;
    }

    setLogoSaving(true);
    setLogoError("");
    setLogoMessage("");

    try {
      const formData = new FormData();
      formData.append("id", String(data.listing.id_listing));
      formData.append("dir", String(data.listing.id_directory_type));
      formData.append("logo", logoFile);

      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/listing-logo`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as LogoResponse | ErrorResponse;

      if (!response.ok || json.status === "error") {
        setLogoError("message" in json ? json.message : "No se pudo guardar el logo.");
        return;
      }

      setLogoData(json);
      setLogoFile(null);
      setLogoMessage(json.message);
    } catch {
      setLogoError("No se pudo subir el logo en este momento.");
    } finally {
      setLogoSaving(false);
    }
  }

  async function handleLogoDelete() {
    if (!data) {
      return;
    }

    if (!window.confirm("Se eliminara el logo actual. Deseas continuar?")) {
      return;
    }

    setLogoSaving(true);
    setLogoError("");
    setLogoMessage("");

    try {
      const formData = new FormData();
      formData.append("id", String(data.listing.id_listing));
      formData.append("dir", String(data.listing.id_directory_type));
      formData.append("action", "delete");

      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/listing-logo`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as LogoResponse | ErrorResponse;

      if (!response.ok || json.status === "error") {
        setLogoError("message" in json ? json.message : "No se pudo eliminar el logo.");
        return;
      }

      setLogoData(json);
      setLogoMessage(json.message);
    } catch {
      setLogoError("No se pudo eliminar el logo en este momento.");
    } finally {
      setLogoSaving(false);
    }
  }

  async function handleGalleryAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!data || !galleryFile) {
      setGalleryError("Selecciona una imagen para continuar.");
      return;
    }

    setGallerySaving(true);
    setGalleryError("");
    setGalleryMessage("");

    try {
      const formData = new FormData();
      formData.append("id", String(data.listing.id_listing));
      formData.append("dir", String(data.listing.id_directory_type));
      formData.append("action", "add");
      formData.append("name", galleryName);
      formData.append("image", galleryFile);

      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/listing-gallery`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as GalleryResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setGalleryError("message" in json ? json.message : "No se pudo guardar la imagen.");
        return;
      }

      setGalleryData(json);
      setGalleryDrafts(
        json.gallery.items.reduce<Record<number, { name: string; feature: boolean }>>((accumulator, item) => {
          accumulator[item.id_gallery] = { name: item.name, feature: item.feature };
          return accumulator;
        }, {})
      );
      setGalleryFile(null);
      setGalleryName("");
      setGalleryMessage(json.message);
    } catch {
      setGalleryError("No se pudo guardar la imagen en este momento.");
    } finally {
      setGallerySaving(false);
    }
  }

  async function handleGalleryUpdate(idGallery: number) {
    if (!data) {
      return;
    }

    setGallerySaving(true);
    setGalleryError("");
    setGalleryMessage("");

    try {
      const draft = galleryDrafts[idGallery] ?? { name: "", feature: false };
      const formData = new FormData();
      formData.append("id", String(data.listing.id_listing));
      formData.append("dir", String(data.listing.id_directory_type));
      formData.append("action", "update");
      formData.append("gallery_id", String(idGallery));
      formData.append("name", draft.name);
      formData.append("feature", draft.feature ? "1" : "0");
      if (galleryFiles[idGallery]) {
        formData.append("image", galleryFiles[idGallery] as Blob);
      }

      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/listing-gallery`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as GalleryResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setGalleryError("message" in json ? json.message : "No se pudo actualizar la imagen.");
        return;
      }

      setGalleryData(json);
      setGalleryDrafts(
        json.gallery.items.reduce<Record<number, { name: string; feature: boolean }>>((accumulator, item) => {
          accumulator[item.id_gallery] = { name: item.name, feature: item.feature };
          return accumulator;
        }, {})
      );
      setGalleryFiles({});
      setGalleryMessage(json.message);
    } catch {
      setGalleryError("No se pudo actualizar la imagen en este momento.");
    } finally {
      setGallerySaving(false);
    }
  }

  async function handleGalleryDelete(idGallery: number) {
    if (!data || !window.confirm("Se eliminara esta imagen de la galeria. Deseas continuar?")) {
      return;
    }

    setGallerySaving(true);
    setGalleryError("");
    setGalleryMessage("");

    try {
      const formData = new FormData();
      formData.append("id", String(data.listing.id_listing));
      formData.append("dir", String(data.listing.id_directory_type));
      formData.append("action", "delete");
      formData.append("gallery_id", String(idGallery));

      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/listing-gallery`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as GalleryResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setGalleryError("message" in json ? json.message : "No se pudo eliminar la imagen.");
        return;
      }

      setGalleryData(json);
      setGalleryDrafts(
        json.gallery.items.reduce<Record<number, { name: string; feature: boolean }>>((accumulator, item) => {
          accumulator[item.id_gallery] = { name: item.name, feature: item.feature };
          return accumulator;
        }, {})
      );
      setGalleryFiles({});
      setGalleryMessage(json.message);
    } catch {
      setGalleryError("No se pudo eliminar la imagen en este momento.");
    } finally {
      setGallerySaving(false);
    }
  }

  function startAddressEditor(locationId: number, address?: AddressItem) {
    setEditingLocationId(locationId);
    setEditingAddressId(address?.id_address ?? 0);
    setAddressFormValues(address?.fields ?? {});
    setAddressFormErrors({});
    setAddressesMessage("");
    setAddressesError("");
  }

  async function handleAddLocation() {
    if (!data || selectedLocationPool <= 0) {
      setAddressesError("Selecciona una ubicacion de la lista para continuar.");
      return;
    }

    setAddressesSaving(true);
    setAddressesError("");
    setAddressesMessage("");

    try {
      const formData = new FormData();
      formData.append("id", String(data.listing.id_listing));
      formData.append("dir", String(data.listing.id_directory_type));
      formData.append("action", "add_location");
      formData.append("id_location_pool", String(selectedLocationPool));

      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/listing-addresses`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as AddressesResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setAddressesError("message" in json ? json.message : "No se pudo agregar la ubicacion.");
        return;
      }

      setAddressesData(json);
      setLocationQuery("");
      setLocationResults([]);
      setSelectedLocationPool(0);
      setAddressesMessage(json.message);
    } catch {
      setAddressesError("No se pudo agregar la ubicacion en este momento.");
    } finally {
      setAddressesSaving(false);
    }
  }

  async function handleRemoveLocation(idLocation: number) {
    if (!data || !window.confirm("Se eliminara esta ubicacion con sus direcciones asociadas. Deseas continuar?")) {
      return;
    }

    setAddressesSaving(true);
    setAddressesError("");
    setAddressesMessage("");

    try {
      const formData = new FormData();
      formData.append("id", String(data.listing.id_listing));
      formData.append("dir", String(data.listing.id_directory_type));
      formData.append("action", "remove_location");
      formData.append("id_location", String(idLocation));

      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/listing-addresses`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as AddressesResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setAddressesError("message" in json ? json.message : "No se pudo eliminar la ubicacion.");
        return;
      }

      setAddressesData(json);
      setAddressesMessage(json.message);
      setEditingLocationId(0);
      setEditingAddressId(0);
      setAddressFormValues({});
    } catch {
      setAddressesError("No se pudo eliminar la ubicacion en este momento.");
    } finally {
      setAddressesSaving(false);
    }
  }

  async function handleSaveAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!data || editingLocationId <= 0) {
      setAddressesError("Selecciona una ubicacion para guardar la direccion.");
      return;
    }

    setAddressesSaving(true);
    setAddressesError("");
    setAddressesMessage("");
    setAddressFormErrors({});

    try {
      const formData = new FormData();
      formData.append("id", String(data.listing.id_listing));
      formData.append("dir", String(data.listing.id_directory_type));
      formData.append("action", "save_address");
      formData.append("id_location", String(editingLocationId));
      formData.append("id_address", String(editingAddressId));
      Object.entries(addressFormValues).forEach(([key, value]) => {
        formData.append(key, value);
      });

      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/listing-addresses`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as AddressesResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setAddressFormErrors("errors" in json && json.errors ? json.errors : {});
        setAddressesError("message" in json ? json.message : "No se pudo guardar la direccion.");
        return;
      }

      setAddressesData(json);
      setAddressesMessage(json.message);
      setAddressFormErrors({});
    } catch {
      setAddressesError("No se pudo guardar la direccion en este momento.");
    } finally {
      setAddressesSaving(false);
    }
  }

  async function handleDeleteAddress(idAddress: number) {
    if (!data || !window.confirm("Se eliminara esta direccion. Deseas continuar?")) {
      return;
    }

    setAddressesSaving(true);
    setAddressesError("");
    setAddressesMessage("");

    try {
      const formData = new FormData();
      formData.append("id", String(data.listing.id_listing));
      formData.append("dir", String(data.listing.id_directory_type));
      formData.append("action", "delete_address");
      formData.append("id_address", String(idAddress));

      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/listing-addresses`, {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const json = (await response.json()) as AddressesResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setAddressesError("message" in json ? json.message : "No se pudo eliminar la direccion.");
        return;
      }

      setAddressesData(json);
      setAddressesMessage(json.message);
      setEditingAddressId(0);
      setAddressFormValues({});
    } catch {
      setAddressesError("No se pudo eliminar la direccion en este momento.");
    } finally {
      setAddressesSaving(false);
    }
  }

  function handleGalleryDraftChange(idGallery: number, draft: { name: string; feature: boolean }) {
    setGalleryDrafts((current) => ({
      ...current,
      [idGallery]: draft
    }));
  }

  function handleGalleryItemFileChange(idGallery: number, file: File | null) {
    setGalleryFiles((current) => ({
      ...current,
      [idGallery]: file
    }));
  }

  function handleLocationQueryChange(value: string) {
    setLocationQuery(value);
    setSelectedLocationPool(0);
  }

  function handleLocationResultSelect(idLocationPool: number, label: string) {
    setLocationQuery(label);
    setSelectedLocationPool(idLocationPool);
    setLocationResults([]);
  }

  function handleAddressFieldChange(key: string, value: string) {
    setAddressFormValues((current) => ({
      ...current,
      [key]: value
    }));
  }

  function toggleDraftSelection(
    currentIds: number[],
    id: number,
    limit: number
  ) {
    if (currentIds.includes(id)) {
      return currentIds.filter((currentId) => currentId !== id);
    }

    if (limit > 0 && currentIds.length >= limit) {
      return currentIds;
    }

    return [...currentIds, id];
  }

  function handleCategoryToggle(id: number) {
    const limit = categoriesData?.selection.limit ?? 0;
    setCategoryDraftSelection((current) => toggleDraftSelection(current, id, limit));
    setCategoriesError("");
    setCategoriesMessage("");
  }

  function handleFeatureToggle(id: number) {
    const limit = featuresData?.selection.limit ?? 0;
    setFeatureDraftSelection((current) => toggleDraftSelection(current, id, limit));
    setFeaturesError("");
    setFeaturesMessage("");
  }

  async function handleSaveCategories() {
    if (!data) {
      return;
    }

    setCategoriesSaving(true);
    setCategoriesError("");
    setCategoriesMessage("");

    try {
      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/listing-categories`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id_listing: data.listing.id_listing,
          id_directory_type: data.listing.id_directory_type,
          selected_ids: categoryDraftSelection
        })
      });

      const json = (await response.json()) as SelectionModuleResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setCategoriesError("message" in json ? json.message : "No se pudieron guardar las categorias.");
        return;
      }

      setCategoriesData(json);
      setCategoryDraftSelection(json.selection.selected_ids);
      setCategoriesMessage(json.message);
    } catch {
      setCategoriesError("No se pudieron guardar las categorias en este momento.");
    } finally {
      setCategoriesSaving(false);
    }
  }

  async function handleSaveFeaturesServices() {
    if (!data) {
      return;
    }

    setFeaturesSaving(true);
    setFeaturesError("");
    setFeaturesMessage("");

    try {
      const response = await fetch(`${getApiBaseUrl()}/userpanel/api/listing-features-services`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id_listing: data.listing.id_listing,
          id_directory_type: data.listing.id_directory_type,
          selected_ids: featureDraftSelection
        })
      });

      const json = (await response.json()) as SelectionModuleResponse | ErrorResponse;
      if (!response.ok || json.status === "error") {
        setFeaturesError("message" in json ? json.message : "No se pudieron guardar las caracteristicas y servicios.");
        return;
      }

      setFeaturesData(json);
      setFeatureDraftSelection(json.selection.selected_ids);
      setFeaturesMessage(json.message);
    } catch {
      setFeaturesError("No se pudieron guardar las caracteristicas y servicios en este momento.");
    } finally {
      setFeaturesSaving(false);
    }
  }

  function renderField(field: EditorField) {
    const commonClasses =
      "w-full rounded-[1.1rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#2563eb] focus:ring-4 focus:ring-[#2563eb]/10";

    const value = formValues[field.key] ?? "";
    const errorMessage = formErrors[field.key];

    if (field.type === "form_textarea") {
      if (field.html_enabled) {
        return (
          <RichTextEditor
            errorMessage={errorMessage}
            helpText={field.help_text}
            id={field.key}
            maxLength={field.max_length > 0 ? field.max_length : undefined}
            onChange={(nextValue) => updateFieldValue(field.key, nextValue)}
            value={value}
          />
        );
      }

      return (
        <>
          <textarea
            className={`${commonClasses} min-h-[170px] resize-y`}
            id={field.key}
            maxLength={field.max_length > 0 ? field.max_length : undefined}
            onChange={(event) => updateFieldValue(field.key, event.target.value)}
            value={value}
          />
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
            {field.max_length > 0 ? (
              <span>
                {Math.max(field.max_length - value.length, 0)} caracteres disponibles
              </span>
            ) : null}
          </div>
          {field.help_text ? <p className="mt-2 text-xs leading-6 text-slate-500">{field.help_text}</p> : null}
          <FieldError message={errorMessage} />
        </>
      );
    }

    if (field.type === "form_dropdown") {
      return (
        <>
          <select
            className={commonClasses}
            id={field.key}
            onChange={(event) => updateFieldValue(field.key, event.target.value)}
            value={value}
          >
            <option value="">Selecciona una opcion</option>
            {field.options.map((option) => (
              <option key={`${field.key}-${option.value}`} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldError message={errorMessage} />
        </>
      );
    }

    if (field.type === "form_radio") {
      return (
        <>
          <div className="flex flex-wrap gap-3">
            {field.options.map((option) => (
              <label
                key={`${field.key}-${option.value}`}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${value === option.value
                  ? "border-[#2563eb] bg-[#eff6ff] text-[#173f96]"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
              >
                <input
                  checked={value === option.value}
                  className="h-4 w-4 accent-[#2563eb]"
                  name={field.key}
                  onChange={(event) => updateFieldValue(field.key, event.target.value)}
                  type="radio"
                  value={option.value}
                />
                {option.label}
              </label>
            ))}
          </div>
          <FieldError message={errorMessage} />
        </>
      );
    }

    if (field.type === "form_checkbox") {
      return (
        <>
          <label className="inline-flex items-center gap-3 rounded-[1.1rem] border border-slate-200 bg-white px-4 py-4 text-sm font-medium text-slate-700 shadow-sm">
            <input
              checked={value === "1"}
              className="h-5 w-5 rounded border-slate-300 accent-[#2563eb]"
              onChange={(event) => updateFieldValue(field.key, event.target.checked ? "1" : "0")}
              type="checkbox"
            />
            Activar este campo
          </label>
          <FieldError message={errorMessage} />
        </>
      );
    }

    const inputType =
      field.type === "form_date"
        ? "date"
        : field.type === "form_time"
          ? "time"
          : field.key === "email"
            ? "email"
            : field.key === "website"
              ? "url"
              : "text";

    return (
      <>
        <input
          className={commonClasses}
          id={field.key}
          maxLength={field.max_length > 0 ? field.max_length : undefined}
          onChange={(event) => updateFieldValue(field.key, event.target.value)}
          step={field.type === "form_time" ? 1 : undefined}
          type={inputType}
          value={value}
        />
        {field.help_text ? <p className="mt-2 text-xs leading-6 text-slate-500">{field.help_text}</p> : null}
        <FieldError message={errorMessage} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(96,165,250,0.18),transparent_30%),linear-gradient(180deg,#eef4ff_0%,#f7f9fc_45%,#eef2f8_100%)] text-slate-900">
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 lg:px-8 lg:py-8">
        {loading ? <LoadingState /> : null}

        {!loading && error ? (
          <section className="rounded-[2rem] border border-rose-200 bg-white/90 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
            <span className="inline-flex rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700">
              Editor no disponible
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl text-slate-900">
              No pudimos cargar este listing.
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">{error.message}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {error.login_url ? (
                <a
                  className="inline-flex items-center rounded-full bg-[#173f96] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#123579]"
                  href={error.login_url}
                >
                  Iniciar sesion
                </a>
              ) : null}
              <Link
                className="rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                href="/"
              >
                Volver al panel
              </Link>
            </div>
          </section>
        ) : null}

        {!loading && data ? (
          <>
            <section className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/90 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
              <div className="grid gap-6 p-6 lg:grid-cols-[1.7fr_1fr] lg:p-8">
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#1d4ed8]/15 bg-[#1d4ed8]/5 px-4 py-2 text-sm font-semibold text-[#173f96]">
                    <PanelIcon />
                    Editor del listing
                  </span>
                  <div className="space-y-3">
                    <h2 className="font-[family-name:var(--font-display)] text-4xl leading-tight text-slate-900">
                      {data.listing.title || "Publicacion sin titulo"}
                    </h2>
                    <p className="max-w-3xl text-base leading-7 text-slate-600">
                      Mantén tu anuncio atractivo, claro y actualizado para que cada visita
                      encuentre la información esencial en el mejor formato posible.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 text-sm">
                    <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 font-semibold text-slate-700">
                      {data.listing.section_label}
                    </span>
                    {data.listing.type_name ? (
                      <span className="inline-flex rounded-full border border-[#173f96] bg-[#173f96] px-4 py-2 font-semibold text-white">
                        {data.listing.type_name}
                      </span>
                    ) : null}
                    <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-4 py-2 font-semibold text-slate-700">
                      ID #{data.listing.id_listing}
                    </span>
                  </div>
                </div>

                <aside className="rounded-[1.75rem] border border-slate-200/80 bg-[linear-gradient(180deg,#f8fbff_0%,#ffffff_100%)] p-5 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                    Resumen
                  </p>
                  <div className="mt-4 space-y-4">
                    <div>
                      <p className="text-sm text-slate-500">Responsable</p>
                      <p className="mt-1 text-lg font-semibold text-slate-900">
                        {data.listing.display_name}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Formato de descripcion</p>
                      <p className="mt-1 text-lg font-semibold text-slate-900">
                        {data.editor.has_html_editor ? "Editor enriquecido" : "Texto simple"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Ultima actualizacion</p>
                      <p className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <ClockIcon />
                        {data.listing.updated_date || "Sin registro"}
                      </p>
                    </div>
                  </div>
                </aside>
              </div>
            </section>

            <section className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/90 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
              <div className="border-b border-slate-200 bg-[linear-gradient(135deg,#eff6ff_0%,#ffffff_45%,#f8fbff_100%)] px-5 py-5 lg:px-7">
                <div className="flex flex-wrap gap-3">
                  {data.editor.tabs.map((tab) => {
                    if (tab.implemented) {
                      const isActive = activeTab === tab.key;
                      return (
                        <button
                          key={tab.key}
                          className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold shadow-[0_10px_20px_rgba(23,63,150,0.15)] transition ${isActive
                            ? "bg-[#173f96] text-white"
                            : "border border-slate-200 bg-white text-slate-600 shadow-none hover:border-slate-300 hover:text-slate-900"
                            }`}
                          onClick={() => setActiveTab(tab.key)}
                          type="button"
                        >
                          {tab.label}
                        </button>
                      );
                    }

                    return (
                      <span
                        key={tab.key}
                        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-500"
                      >
                        {tab.label}
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                          pronto
                        </span>
                      </span>
                    );
                  })}
                </div>
                {pendingTabs.length > 0 ? (
                  <p className="mt-4 text-sm leading-7 text-slate-500">
                    Tu anuncio cuenta con más secciones para completarlo paso a paso y reforzar
                    su presencia dentro del portal.
                  </p>
                ) : null}
              </div>

              <div className="p-5 lg:p-7">
                {activeTab === "basic_information" ? (
                  <form className="space-y-6" onSubmit={handleSubmit}>
                    {flashMessage ? (
                      <div className="rounded-[1.5rem] border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-semibold text-emerald-700">
                        {flashMessage}
                      </div>
                    ) : null}

                    {data.editor.unsupported_fields.length > 0 ? (
                      <div className="rounded-[1.5rem] border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-7 text-amber-800">
                        Algunos campos especiales de esta publicacion aun se mantienen en su formato
                        actual: <strong>{data.editor.unsupported_fields.join(", ")}</strong>.
                      </div>
                    ) : null}

                    <div className="grid gap-5 md:grid-cols-2">
                      {data.editor.fields.map((field) => {
                        const wideField =
                          field.type === "form_textarea" ||
                          field.type === "form_radio" ||
                          field.help_text.length > 120;

                        return (
                          <section
                            key={field.key}
                            className={`rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm ${wideField ? "md:col-span-2" : ""
                              }`}
                          >
                            <div className="mb-3 flex items-start justify-between gap-3">
                              <div>
                                <label
                                  className="text-sm font-semibold text-slate-900"
                                  htmlFor={field.key}
                                >
                                  {field.label}
                                </label>
                                {field.required ? (
                                  <span className="ml-2 text-sm font-semibold text-rose-500">*</span>
                                ) : null}
                              </div>
                              <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                                {field.table_kind === "listing" ? "principal" : "custom"}
                              </span>
                            </div>

                            {renderField(field)}
                          </section>
                        );
                      })}
                    </div>

                    <section className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="max-w-2xl">
                          <p className="text-sm font-semibold text-slate-900">
                            {data.editor.show_personal_contact.label}
                          </p>
                          <p className="mt-2 text-sm leading-7 text-slate-500">
                            {data.editor.show_personal_contact.help_text}
                          </p>
                        </div>
                        <label className="inline-flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
                          <input
                            checked={showPersonalContact}
                            className="h-5 w-5 rounded border-slate-300 accent-[#2563eb]"
                            onChange={(event) => setShowPersonalContact(event.target.checked)}
                            type="checkbox"
                          />
                          Mostrar contacto
                        </label>
                      </div>
                    </section>

                    <div className="flex flex-wrap gap-3">
                      <button
                        className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2f69ff] to-[#173f96] px-7 py-4 text-sm font-semibold text-white shadow-[0_18px_30px_rgba(29,78,216,0.25)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
                        disabled={saving}
                        type="submit"
                      >
                        {saving ? "Guardando..." : "Guardar cambios"}
                      </button>
                      <Link
                        className="rounded-full border border-slate-300 px-6 py-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                        href="/"
                      >
                        Volver al panel
                      </Link>
                    </div>
                  </form>
                ) : null}

                {activeTab === "module_1" ? (
                  <section className="space-y-6">
                    <div className="rounded-[1.5rem] border border-slate-200/80 bg-white p-5 shadow-sm">
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                        Imagen principal
                      </p>
                      <h3 className="mt-3 flex items-center gap-3 text-2xl font-semibold text-slate-900">
                        <span className="rounded-full bg-[#173f96]/10 p-2 text-[#173f96]">
                          <ImageIcon />
                        </span>
                        Haz que tu anuncio se vea profesional desde el primer vistazo.
                      </h3>
                      <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                        Tu logo ayuda a reforzar reconocimiento y confianza dentro del portal.
                      </p>
                    </div>

                    <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
                      <section className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">Vista previa</p>
                            <p className="mt-1 text-sm text-slate-500">
                              Se mostrará como imagen representativa de tu publicación.
                            </p>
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
                            <p className="mt-4 text-base font-semibold text-slate-900">
                              Aún no hay logo cargado.
                            </p>
                            <p className="mt-2 max-w-md text-sm leading-7 text-slate-500">
                              Sube una imagen clara de tu marca para darle más presencia a tu anuncio.
                            </p>
                          </div>
                        )}
                      </section>

                      <section className="space-y-5">
                        <form
                          className="rounded-[1.6rem] border border-slate-200/80 bg-white p-5 shadow-sm"
                          onSubmit={handleLogoUpload}
                        >
                          <p className="text-sm font-semibold text-slate-900">Actualizar logo</p>
                          <p className="mt-2 text-sm leading-7 text-slate-500">
                            Selecciona una imagen en formato JPG, PNG o GIF.
                          </p>

                          <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-[1.4rem] border border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center transition hover:border-[#2563eb] hover:bg-[#eff6ff]">
                            <span className="text-sm font-semibold text-slate-700">
                              {logoFile ? logoFile.name : "Elegir imagen"}
                            </span>
                            <span className="mt-2 text-xs text-slate-500">
                              Haz clic para seleccionar un archivo
                            </span>
                            <input
                              accept=".jpg,.jpeg,.png,.gif,image/jpeg,image/png,image/gif"
                              className="hidden"
                              onChange={(event) => setLogoFile(event.target.files?.[0] ?? null)}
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
                                onClick={handleLogoDelete}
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
                              <span>Evita texto demasiado pequeno para que se vea bien en moviles.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="mt-1 text-emerald-600">
                                <CheckBadgeIcon />
                              </span>
                              <span>
                                Maximo: {logoData?.logo.rules.max_width ?? 0}px x {logoData?.logo.rules.max_height ?? 0}px y {logoData?.logo.rules.max_size_kb ?? 0} KB.
                              </span>
                            </li>
                          </ul>
                        </section>

                        <section className="hidden rounded-[1.25rem] border border-slate-200 bg-slate-50/80 px-4 py-4 shadow-none">
                          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                            Recomendaciones
                          </p>
                          <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                            <li>Usa una imagen limpia, bien recortada y con buen contraste.</li>
                            <li>Evita texto demasiado pequeño para que se vea bien en móviles.</li>
                            <li>
                              Máximo: {logoData?.logo.rules.max_width ?? 0}px x {logoData?.logo.rules.max_height ?? 0}px y {logoData?.logo.rules.max_size_kb ?? 0} KB.
                            </li>
                          </ul>
                        </section>
                      </section>
                    </div>
                  </section>
                ) : null}

                {activeTab === "module_2" ? (
                  <GallerySection
                    galleryData={galleryData}
                    galleryDrafts={galleryDrafts}
                    galleryError={galleryError}
                    galleryFile={galleryFile}
                    galleryLoading={galleryLoading}
                    galleryMessage={galleryMessage}
                    galleryName={galleryName}
                    gallerySaving={gallerySaving}
                    onAddGalleryItem={handleGalleryAdd}
                    onDeleteGalleryItem={handleGalleryDelete}
                    onGalleryDraftChange={handleGalleryDraftChange}
                    onGalleryFileChange={setGalleryFile}
                    onGalleryItemFileChange={handleGalleryItemFileChange}
                    onGalleryNameChange={setGalleryName}
                    onUpdateGalleryItem={handleGalleryUpdate}
                  />
                ) : null}

                {activeTab === "module_4" ? (
                  <AddressesSection
                    addressFormErrors={addressFormErrors}
                    addressFormValues={addressFormValues}
                    addressesData={addressesData}
                    addressesError={addressesError}
                    addressesLoading={addressesLoading}
                    addressesMessage={addressesMessage}
                    addressesSaving={addressesSaving}
                    editingAddressId={editingAddressId}
                    editingLocationId={editingLocationId}
                    locationQuery={locationQuery}
                    locationResults={locationResults}
                    locationSearchLoading={locationSearchLoading}
                    onAddLocation={handleAddLocation}
                    onAddressFieldChange={handleAddressFieldChange}
                    onDeleteAddress={handleDeleteAddress}
                    onLocationQueryChange={handleLocationQueryChange}
                    onLocationResultSelect={handleLocationResultSelect}
                    onRemoveLocation={handleRemoveLocation}
                    onSaveAddress={handleSaveAddress}
                    onStartAddressEditor={startAddressEditor}
                  />
                ) : null}

                {activeTab === "module_5" ? (
                  <SelectionModuleSection
                    data={categoriesData}
                    emptyDescription="Selecciona las categorias finales que mejor describen tu anuncio para mejorar su clasificacion dentro del portal."
                    emptyTitle="Aun no has elegido categorias."
                    error={categoriesError}
                    loading={categoriesLoading}
                    message={categoriesMessage}
                    onRemoveSelected={handleCategoryToggle}
                    onSave={handleSaveCategories}
                    onSearchChange={setCategoriesSearch}
                    onToggleItem={handleCategoryToggle}
                    saving={categoriesSaving}
                    searchValue={categoriesSearch}
                    subtitle="Ubica tu anuncio en las categorias correctas para que aparezca donde realmente lo estan buscando."
                    title="Categorias"
                    icon={<LayersIcon />}
                    draftSelectedIds={categoryDraftSelection}
                  />
                ) : null}

                {activeTab === "module_3" ? (
                  <SelectionModuleSection
                    data={featuresData}
                    emptyDescription="Activa los puntos mas importantes de tu oferta para destacar mejor lo que brindas a tus clientes."
                    emptyTitle="Aun no has elegido caracteristicas."
                    error={featuresError}
                    loading={featuresLoading}
                    message={featuresMessage}
                    onRemoveSelected={handleFeatureToggle}
                    onSave={handleSaveFeaturesServices}
                    onSearchChange={setFeaturesSearch}
                    onToggleItem={handleFeatureToggle}
                    saving={featuresSaving}
                    searchValue={featuresSearch}
                    subtitle="Resalta servicios, atributos o beneficios concretos para que tu publicacion comunique mas valor en menos tiempo."
                    title="Caracteristicas y servicios"
                    icon={<SparklesIcon />}
                    draftSelectedIds={featureDraftSelection}
                  />
                ) : null}

                {activeTab === "module_6" && hasPromotionsTab ? (
                  <PromotionsSection
                    apiBaseUrl={getApiBaseUrl()}
                    directoryTypeId={directoryTypeId}
                    listingId={listingId}
                  />
                ) : null}

                {activeTab === "module_7" && hasVideosTab ? (
                  <VideosSection
                    apiBaseUrl={getApiBaseUrl()}
                    directoryTypeId={directoryTypeId}
                    listingId={listingId}
                  />
                ) : null}

                {activeTab === "module_8" && hasListingReviewsTab ? (
                  <ListingReviewsSection
                    apiBaseUrl={getApiBaseUrl()}
                    directoryTypeId={directoryTypeId}
                    listingId={listingId}
                  />
                ) : null}

                {activeTab === "module_9" && hasJobsTab ? (
                  <JobsSection
                    apiBaseUrl={getApiBaseUrl()}
                    directoryTypeId={directoryTypeId}
                    listingId={listingId}
                  />
                ) : null}

                {activeTab === "module_10" && hasBannersTab ? (
                  <BannersSection
                    apiBaseUrl={getApiBaseUrl()}
                    directoryTypeId={directoryTypeId}
                    listingId={listingId}
                  />
                ) : null}

                {activeTab === "module_13" && hasHtmlPlayerTab ? (
                  <HtmlPlayerSection
                    apiBaseUrl={getApiBaseUrl()}
                    directoryTypeId={directoryTypeId}
                    listingId={listingId}
                  />
                ) : null}

                {activeTab === "module_14" && hasDocumentsTab ? (
                  <DocumentsSection
                    apiBaseUrl={getApiBaseUrl()}
                    directoryTypeId={directoryTypeId}
                    listingId={listingId}
                  />
                ) : null}

                {activeTab === "module_15" && hasEditorImagesTab ? (
                  <EditorImagesSection
                    apiBaseUrl={getApiBaseUrl()}
                    directoryTypeId={directoryTypeId}
                    listingId={listingId}
                  />
                ) : null}

                {activeTab === "module_16" && hasProductsTab ? (
                  <ProductsSection
                    apiBaseUrl={getApiBaseUrl()}
                    directoryTypeId={directoryTypeId}
                    listingId={listingId}
                  />
                ) : null}

                {activeTab === "module_18" && hasLogoWithBannerTab ? (
                  <ListingHeroSection
                    galleryData={galleryData}
                    galleryError={galleryError}
                    galleryFile={galleryFile}
                    galleryLoading={galleryLoading}
                    galleryMessage={galleryMessage}
                    galleryName={galleryName}
                    gallerySaving={gallerySaving}
                    logoData={logoData}
                    logoLoading={logoLoading}
                    onAddGalleryItem={handleGalleryAdd}
                    onGalleryFileChange={setGalleryFile}
                    onGalleryNameChange={setGalleryName}
                    onGoToGallery={() => setActiveTab("module_2")}
                    onGoToLogo={() => setActiveTab("module_1")}
                  />
                ) : null}

                {activeTab === "module_19" && hasGuides19Tab ? (
                  <GuidesSection
                    apiBaseUrl={getApiBaseUrl()}
                    directoryTypeId={directoryTypeId}
                    listingId={listingId}
                    moduleKey="module_19"
                    title="Guias de remision"
                  />
                ) : null}

                {activeTab === "statistics" ? (
                  <StatisticsSection
                    apiBaseUrl={getApiBaseUrl()}
                    directoryTypeId={directoryTypeId}
                    listingId={listingId}
                  />
                ) : null}

                {shouldRenderLegacyModule && activeTabData ? (
                  <LegacyModuleSection
                    sectionLabel={data.listing.section_label}
                    tab={activeTabData}
                  />
                ) : null}

                <aside className="hidden">
                  <section className="rounded-[1.75rem] border border-slate-200/80 bg-[linear-gradient(180deg,#f8fbff_0%,#ffffff_100%)] p-5 shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                      Mejores resultados
                    </p>
                    <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-600">
                      <li>Un titulo claro transmite confianza desde el primer vistazo.</li>
                      <li>Una descripcion bien estructurada ayuda a explicar mejor tu propuesta.</li>
                      <li>Los datos de contacto visibles facilitan que te encuentren más rápido.</li>
                    </ul>
                  </section>

                  <section className="rounded-[1.75rem] border border-slate-200/80 bg-white p-5 shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                      Secciones de tu anuncio
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {pendingTabs.length > 0 ? (
                        pendingTabs.map((tab) => (
                          <span
                            key={`pending-${tab.key}`}
                            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600"
                          >
                            {tab.label}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-slate-500">
                          Este anuncio ya tiene visible su bloque principal.
                        </span>
                      )}
                    </div>
                  </section>
                </aside>
              </div>
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}

export default function EditListingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(47,105,255,0.14),transparent_32%),linear-gradient(180deg,#f8fbff_0%,#eef4ff_45%,#f7f8fb_100%)] px-4 py-8 text-slate-900 lg:px-8">
          <main className="mx-auto max-w-7xl">
            <LoadingState />
          </main>
        </div>
      }
    >
      <EditListingPageContent />
    </Suspense>
  );
}
