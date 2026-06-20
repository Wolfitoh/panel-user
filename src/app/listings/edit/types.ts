export type TabItem = {
  key: string;
  label: string;
  module_key: string;
  section_key: string;
  view_name: string;
  registry_key: string;
  implemented: boolean;
};

export type FieldOption = {
  value: string;
  label: string;
};

export type EditorField = {
  key: string;
  type:
    | "form_input"
    | "form_textarea"
    | "form_dropdown"
    | "form_checkbox"
    | "form_radio"
    | "form_date"
    | "form_time"
    | "form_custom_select";
  label: string;
  table_kind: "listing" | "custom";
  required: boolean;
  value: string;
  options: FieldOption[];
  help_text: string;
  max_length: number;
  id_custom_field: number;
  html_enabled: boolean;
};

export type ListingResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    id_listing_type: number;
    title: string;
    title_field: string;
    title_label: string;
    type_name: string;
    section_key: string;
    section_label: string;
    display_name: string;
    show_personal_contact: boolean;
    updated_date: string;
    legacy_edit_url: string;
  };
  editor: {
    tabs: TabItem[];
    fields: EditorField[];
    unsupported_fields: string[];
    has_html_editor: boolean;
    show_personal_contact: {
      label: string;
      help_text: string;
      value: boolean;
    };
  };
  links: {
    home: string;
    dashboard: string;
    logout: string;
  };
  errors?: Record<string, string>;
};

export type LogoResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    title: string;
    type_name: string;
  };
  logo: {
    available: boolean;
    id_logo: number;
    path: string;
    url: string;
    rules: {
      max_size_kb: number;
      max_width: number;
      max_height: number;
      display_width: number;
      allowed_types: string[];
    };
  };
};

export type GalleryItem = {
  id_gallery: number;
  name: string;
  feature: boolean;
  number: number;
  path: string;
  url: string;
  thumbnail_url: string;
};

export type GalleryResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    title: string;
    type_name: string;
  };
  gallery: {
    limit: number;
    count: number;
    can_add_more: boolean;
    items: GalleryItem[];
    rules: {
      max_size_kb: number;
      max_width: number;
      max_height: number;
      display_width: number;
      allowed_types: string[];
    };
  };
};

export type PromotionItem = {
  id_promo: number;
  name: string;
  description: string;
  conditions: string;
  end_date: string;
  coupon_type: string;
  type_label: string;
  editable: boolean;
  picture_url: string;
  thumbnail_url: string;
};

export type PromotionsResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    title: string;
    type_name: string;
  };
  promotions: {
    limit: number;
    count: number;
    can_add_more: boolean;
    simple_creation_only: boolean;
    items: PromotionItem[];
    rules: {
      max_size_kb: number;
      max_width: number;
      max_height: number;
      display_width: number;
      allowed_types: string[];
    };
  };
  errors?: Record<string, string>;
};

export type VideoItem = {
  id_video: number;
  title: string;
  code: string;
  youtube_id: string;
  embed_url: string;
};

export type VideosResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    title: string;
    type_name: string;
  };
  videos: {
    limit: number;
    count: number;
    can_add_more: boolean;
    items: VideoItem[];
  };
  errors?: Record<string, string>;
};

export type AddressField = {
  key: string;
  label: string;
  required: boolean;
  location_field: number;
};

export type AddressItem = {
  id_address: number;
  summary: string;
  full_address: string;
  latitude: string;
  longitude: string;
  fields: Record<string, string>;
};

export type ListingLocation = {
  id_location: number;
  title: string;
  path: string;
  addresses: AddressItem[];
};

export type AddressesResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    title: string;
    type_name: string;
  };
  addresses: {
    limit: number;
    count: number;
    can_add_more: boolean;
    location_fields: AddressField[];
    editable_fields: AddressField[];
    locations: ListingLocation[];
  };
  errors?: Record<string, string>;
};

export type JobItem = {
  id_job: number;
  title: string;
  description: string;
  location: string;
  term: string;
  term_label: string;
  experiencia: string;
  experiencia_label: string;
  modalidad: string;
  modalidad_label: string;
  disponibilidad: string;
  email_contact: string;
  payrate: string;
  end_date: string;
  status: string;
  status_label: string;
};

export type JobsResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    title: string;
    type_name: string;
  };
  jobs: {
    limit: number;
    count: number;
    can_add_more: boolean;
    items: JobItem[];
    options: {
      terms: FieldOption[];
      modalidad: FieldOption[];
      experiencia: FieldOption[];
      disponibilidad: FieldOption[];
      status: FieldOption[];
    };
    defaults: {
      location: string;
      listing_name_title: string;
    };
  };
  errors?: Record<string, string>;
};

export type HtmlPlayerResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    title: string;
    type_name: string;
  };
  html_player: {
    available: boolean;
    file_name: string;
    path: string;
    url: string;
    code: string;
    max_length: number;
  };
  errors?: Record<string, string>;
};

export type DocumentItem = {
  id_document: number;
  title: string;
  keywords: string;
  type_docu: string;
  type_label: string;
  path: string;
  url: string;
  path_img: string;
  image_url: string;
};

export type DocumentsResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    title: string;
    type_name: string;
  };
  documents: {
    limit: number;
    count: number;
    can_add_more: boolean;
    items: DocumentItem[];
    type_options: FieldOption[];
    image_rules: {
      max_size_kb: number;
      max_width: number;
      max_height: number;
      display_width: number;
      allowed_types: string[];
    };
  };
  errors?: Record<string, string>;
};

export type EditorImageItem = {
  id_picture: number;
  name: string;
  path: string;
  url: string;
  thumbnail_url: string;
};

export type EditorImagesResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    title: string;
    type_name: string;
  };
  images: {
    limit: number;
    count: number;
    can_add_more: boolean;
    items: EditorImageItem[];
    rules: {
      max_size_kb: number;
      max_width: number;
      max_height: number;
      display_width: number;
      allowed_types: string[];
    };
  };
  errors?: Record<string, string>;
};

export type ProductItem = {
  id_product: number;
  title: string;
  description: string;
  price: string;
  expire_date: string;
  cart: string;
  picture: string;
  picture_url: string;
  thumbnail_url: string;
};

export type ProductsResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    title: string;
    type_name: string;
  };
  products: {
    limit: number;
    count: number;
    can_add_more: boolean;
    items: ProductItem[];
    rules: {
      max_size_kb: number;
      max_width: number;
      max_height: number;
      display_width: number;
      allowed_types: string[];
    };
  };
  errors?: Record<string, string>;
};

export type BannerTypeOption = FieldOption & {
  available: number;
  limit: number;
};

export type BannerItem = {
  id_banner: number;
  title: string;
  url_external: string;
  expire_date: string;
  types_banner: string;
  type_label: string;
  active: string;
  count_views: number;
  count_clicks: number;
  max_views: number;
  path: string;
  url: string;
  thumbnail_url: string;
};

export type BannersResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    title: string;
    type_name: string;
  };
  banners: {
    count: number;
    items: BannerItem[];
    type_options: BannerTypeOption[];
    counts: Record<number, number>;
    rules: {
      max_size_kb: number;
      max_width: number;
      max_height: number;
      display_width: number;
      allowed_types: string[];
    };
  };
  errors?: Record<string, string>;
};

export type GuidesResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    title: string;
    type_name: string;
  };
  guides: {
    module_key: string;
    available: boolean;
    ruc: string;
    email: string;
    launch_url: string;
    message: string;
  };
};

export type StatisticsActivityItem = {
  id_activity: number;
  name: string;
  current_month: number;
  prior_month: number;
  year_to_date: number;
  lifetime: number;
};

export type ListingStatisticsResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    title: string;
    type_name: string;
  };
  statistics: {
    current_month: {
      month: number;
      year: number;
      label: string;
    };
    prior_month: {
      month: number;
      year: number;
      label: string;
    };
    year_to_date: string;
    items: StatisticsActivityItem[];
  };
};

export type LocationSearchResponse = {
  status: "success";
  results: Array<{
    id_location_pool: number;
    long_location: string;
  }>;
};

export type SelectionItem = {
  id: number;
  title: string;
  path: string;
  level: number;
  selectable: boolean;
  children_count: number;
  selected: boolean;
};

export type SelectionModuleResponse = {
  status: "success";
  message: string;
  listing: {
    id_listing: number;
    id_directory_type: number;
    title: string;
    type_name: string;
  };
  selection: {
    module_key: string;
    module_label: string;
    limit: number;
    selected_count: number;
    can_add_more: boolean;
    selected_ids: number[];
    items: SelectionItem[];
  };
};

export type ErrorResponse = {
  status: "error";
  message: string;
  login_url?: string;
  errors?: Record<string, string>;
};
