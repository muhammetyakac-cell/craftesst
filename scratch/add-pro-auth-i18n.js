const fs = require('fs');
const path = require('path');

const locales = ['tr', 'en', 'fr', 'nl'];
const messagesDir = path.join(__dirname, '..', 'src', 'i18n', 'messages');

const newTranslations = {
  auth: {
    customerLoginRequired: { tr: "Bu e-posta adresi bir Müşteri (Usta Arayan) hesabına aittir. Lütfen Müşteri Girişi sayfasını kullanın.", en: "This email belongs to a Customer. Please use Customer Login.", fr: "Cet e-mail appartient à un client. Utilisez l'accès client.", nl: "Deze e-mail hoort bij een klant. Gebruik Klanten Login." },
    proLoginTitle: { tr: "Usta Girişi", en: "Pro Login", fr: "Connexion Pro", nl: "Pro Login" },
    proLoginDesc: { tr: "İş akışını görmek ve teklif vermek için giriş yapın.", en: "Login to see jobs and send proposals.", fr: "Connectez-vous pour voir les offres.", nl: "Log in om klussen te zien." },
    proEmailPlaceholder: { tr: "usta@email.com", en: "pro@email.com", fr: "pro@email.com", nl: "pro@email.com" },
    registerProLink: { tr: "Usta olarak kayıt olun", en: "Register as Pro", fr: "S'inscrire comme Pro", nl: "Registreren als Pro" },
    areYouCustomer: { tr: "Usta arayan mısınız?", en: "Looking for a professional?", fr: "Vous cherchez un pro ?", nl: "Zoekt u een vakman?" },
    customerLoginLink: { tr: "Müşteri Girişi yapın", en: "Go to Customer Login", fr: "Accès Client", nl: "Ga naar Klanten Login" }
  }
};

locales.forEach(locale => {
  const filePath = path.join(messagesDir, `${locale}.json`);
  let dict = {};
  if (fs.existsSync(filePath)) {
    dict = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  }
  
  if (!dict.auth) dict.auth = {};
  Object.assign(dict.auth, {
    customerLoginRequired: newTranslations.auth.customerLoginRequired[locale],
    proLoginTitle: newTranslations.auth.proLoginTitle[locale],
    proLoginDesc: newTranslations.auth.proLoginDesc[locale],
    proEmailPlaceholder: newTranslations.auth.proEmailPlaceholder[locale],
    registerProLink: newTranslations.auth.registerProLink[locale],
    areYouCustomer: newTranslations.auth.areYouCustomer[locale],
    customerLoginLink: newTranslations.auth.customerLoginLink[locale]
  });
  
  fs.writeFileSync(filePath, JSON.stringify(dict, null, 2), 'utf-8');
});

console.log('Pro Auth translations added.');
