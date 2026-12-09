/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_HEALTHIE_BASE_URL?: string;
  readonly VITE_HEALTHIE_PROVIDER_ID?: string;
  readonly VITE_HEALTHIE_FORM_ID_UTI?: string;
  readonly VITE_HEALTHIE_FORM_ID_URI?: string;
  readonly VITE_HEALTHIE_FORM_ID_STI?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
