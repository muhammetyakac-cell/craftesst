const dictionaries: Record<string, () => Promise<any>> = {
  tr: () => import('../i18n/messages/tr.json').then((module) => module.default),
  en: () => import('../i18n/messages/en.json').then((module) => module.default),
  fr: () => import('../i18n/messages/fr.json').then((module) => module.default),
  nl: () => import('../i18n/messages/nl.json').then((module) => module.default),
};

export type Translator = (key: string, values?: Record<string, string | number>) => string;

/**
 * Server-side async translation loader.
 * Loads the dictionary dynamically and returns a translation function.
 */
export async function getTranslator(locale: string): Promise<Translator> {
  let dict;
  try {
    dict = dictionaries[locale] ? await dictionaries[locale]() : await dictionaries['tr']();
  } catch (error) {
    console.error(`Failed to load dictionary for locale: ${locale}`, error);
    dict = await dictionaries['tr'](); // Fallback to Turkish
  }
  
  return (key: string, values?: Record<string, string | number>): string => {
    const keys = key.split('.');
    let value = dict;
    
    for (const k of keys) {
      if (value === undefined) break;
      value = value[k];
    }
    
    if (typeof value !== 'string') {
      return key; // Fallback to key if not found
    }
    
    if (values) {
      return Object.entries(values).reduce(
        (acc, [k, v]) => acc.replace(new RegExp(`{${k}}`, 'g'), String(v)),
        value
      );
    }
    
    return value;
  };
}

/**
 * Helper to get raw dictionary data for the Context Provider
 */
export async function getDictionary(locale: string): Promise<any> {
  try {
    return dictionaries[locale] ? await dictionaries[locale]() : await dictionaries['tr']();
  } catch (error) {
    console.error(`Failed to load dictionary for locale: ${locale}`, error);
    return await dictionaries['tr']();
  }
}
