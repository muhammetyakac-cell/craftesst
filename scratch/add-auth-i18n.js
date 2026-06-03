const fs = require('fs');
const path = require('path');

const locales = ['tr', 'en', 'fr', 'nl'];
const messagesDir = path.join(__dirname, '..', 'src', 'i18n', 'messages');

const newTranslations = {
  auth: {
    sessionError: { tr: "Oturum bilgisi alınamadı.", en: "Session info not found.", fr: "Session introuvable.", nl: "Sessie niet gevonden." },
    proLoginRequired: { tr: "Bu e-posta adresi bir Usta hesabına aittir. Lütfen Usta Girişi sayfasını kullanın.", en: "This email belongs to a Pro. Please use Pro Login.", fr: "Cet e-mail appartient à un Pro. Utilisez l'accès Pro.", nl: "Deze e-mail hoort bij een Pro. Gebruik Pro Login." },
    customerLoginTitle: { tr: "Müşteri Girişi", en: "Customer Login", fr: "Connexion Client", nl: "Klant Login" },
    customerLoginDesc: { tr: "Taleplerinizi ve gelen teklifleri görmek için giriş yapın.", en: "Login to see your requests and proposals.", fr: "Connectez-vous pour voir vos demandes.", nl: "Log in om uw aanvragen te zien." },
    emailLabel: { tr: "E-posta", en: "Email", fr: "E-mail", nl: "E-mail" },
    emailPlaceholder: { tr: "ornek@email.com", en: "example@email.com", fr: "exemple@email.com", nl: "voorbeeld@email.com" },
    passwordLabel: { tr: "Şifre", en: "Password", fr: "Mot de passe", nl: "Wachtwoord" },
    loginBtn: { tr: "Giriş Yap", en: "Login", fr: "Se connecter", nl: "Inloggen" },
    loggingInBtn: { tr: "Giriş Yapılıyor...", en: "Logging in...", fr: "Connexion...", nl: "Inloggen..." },
    noAccount: { tr: "Hesabınız yok mu?", en: "Don't have an account?", fr: "Pas de compte ?", nl: "Nog geen account?" },
    registerLink: { tr: "Kayıt olun", en: "Register", fr: "S'inscrire", nl: "Registreren" },
    areYouPro: { tr: "Usta mısınız?", en: "Are you a professional?", fr: "Êtes-vous un pro ?", nl: "Bent u een vakman?" },
    proLoginLink: { tr: "Usta Girişi yapın", en: "Go to Pro Login", fr: "Accès Pro", nl: "Ga naar Pro Login" },
  }
};

locales.forEach(locale => {
  const filePath = path.join(messagesDir, `${locale}.json`);
  let dict = {};
  if (fs.existsSync(filePath)) {
    dict = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  }
  
  dict.auth = {
    sessionError: newTranslations.auth.sessionError[locale],
    proLoginRequired: newTranslations.auth.proLoginRequired[locale],
    customerLoginTitle: newTranslations.auth.customerLoginTitle[locale],
    customerLoginDesc: newTranslations.auth.customerLoginDesc[locale],
    emailLabel: newTranslations.auth.emailLabel[locale],
    emailPlaceholder: newTranslations.auth.emailPlaceholder[locale],
    passwordLabel: newTranslations.auth.passwordLabel[locale],
    loginBtn: newTranslations.auth.loginBtn[locale],
    loggingInBtn: newTranslations.auth.loggingInBtn[locale],
    noAccount: newTranslations.auth.noAccount[locale],
    registerLink: newTranslations.auth.registerLink[locale],
    areYouPro: newTranslations.auth.areYouPro[locale],
    proLoginLink: newTranslations.auth.proLoginLink[locale]
  };
  
  fs.writeFileSync(filePath, JSON.stringify(dict, null, 2), 'utf-8');
});

console.log('Auth translations added.');
