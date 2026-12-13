/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_INCLUDE_DRAFTS?: string
  readonly VITE_ASK_MODE?: string
  readonly VITE_CONTACT_MODE?: string
  readonly VITE_PUBLIC_EMAIL?: string
  readonly VITE_RESUME_URL?: string
  readonly VITE_SITE_URL?: string
}
interface ImportMeta { readonly env: ImportMetaEnv }
