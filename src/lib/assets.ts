/// <reference types="vite/client" />

/** База приложения: '/' в разработке, '/our-year/' на GitHub Pages. */
export const baseUrl = import.meta.env.BASE_URL;

/** Путь к статическому ассету (картинка, музыка, шрифт) с учётом базы. */
export function asset(path: string): string {
  return `${baseUrl}${path.replace(/^\//, '')}`;
}
