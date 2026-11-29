export type AppLanguage = {
  /** BCP 47 code, also the name of the translation file (public/i18n/<code>.json) */
  code: string;
  name: string;
  /** Icon registered with provideIcons */
  icon: string;
};

export const AVAILABLE_LANGUAGES: readonly AppLanguage[] = [
  { code: 'fr-FR', name: 'Français', icon: 'flagFr' },
  { code: 'en-US', name: 'English', icon: 'flagUs' },
];

export function isAvailableLanguage(code: string | undefined): code is string {
  return AVAILABLE_LANGUAGES.some((language) => language.code === code);
}
