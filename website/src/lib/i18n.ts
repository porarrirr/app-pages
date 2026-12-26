export interface Language {
  /** Directory below the site root. Empty for the default language. */
  path: string;
  lang: string;
  dir?: 'ltr' | 'rtl';
  hreflang: string;
  label: string;
}

const files = import.meta.glob<any>('../i18n/*/*.json', { eager: true, import: 'default' });

/** Path of a language's page relative to the site root. */
export const pathOf = (language: Language, file = '') =>
  (language.path ? `${language.path}/` : '') + file;

/** One route for each language that has text for the page. */
export function localizedPaths(site: string, page: string) {
  const messages = (language: Language) => files[`../i18n/${site}/${language.lang}.json`];
  const languages = (files[`../i18n/${site}/languages.json`] as Language[]).filter(
    (language) => messages(language)[page],
  );
  const base = `https://porarrirr.github.io/app-pages/${site === 'catalog' ? '' : `${site}/`}`;

  return languages.map((lang) => {
    const { common, [page]: own } = messages(lang);
    const depth = pathOf(lang, page).split('/').length - 1;
    return {
      params: { lang: lang.path || undefined },
      props: {
        lang,
        languages,
        t: { ...common, ...own },
        /** Relative path to the site root, where images and scripts are kept. */
        root: '../'.repeat(depth),
        url: base + pathOf(lang),
      },
    };
  });
}
