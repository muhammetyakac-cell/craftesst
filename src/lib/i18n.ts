import tr from '../i18n/messages/tr.json';
import en from '../i18n/messages/en.json'; // Let's create en.json by copying tr.json for now
import fr from '../i18n/messages/fr.json';
import nl from '../i18n/messages/nl.json';

const dictionaries: Record<string, any> = { tr, en: tr, fr, nl };

/**
 * Server-side and Client-side compatible translation helper.
 * Returns a translation function for the given locale.
 */
export function getTranslator(locale: string) {
  const dict = dictionaries[locale] || dictionaries.tr;
  
  return (key: string, values?: Record<string, string | number>) => {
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

export function useTranslation(locale: string) {
  return getTranslator(locale);
}
