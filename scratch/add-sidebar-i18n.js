const fs = require('fs');
const path = require('path');

const locales = ['tr', 'en', 'fr', 'nl'];
const messagesDir = path.join(__dirname, '..', 'src', 'i18n', 'messages');

const newTranslations = {
  sidebar: {
    menu: { tr: "Menü", en: "Menu", fr: "Menu", nl: "Menu" },
    proAccount: { tr: "Usta Hesabı", en: "Pro Account", fr: "Compte Pro", nl: "Pro Account" },
    customerAccount: { tr: "Müşteri Hesabı", en: "Customer Account", fr: "Compte Client", nl: "Klantaccount" },
    balance: { tr: "Bakiye", en: "Balance", fr: "Solde", nl: "Saldo" },
    score: { tr: "Puan", en: "Score", fr: "Score", nl: "Score" },
    reviews: { tr: "Yorum", en: "Reviews", fr: "Avis", nl: "Beoordelingen" },
    logout: { tr: "Çıkış Yap", en: "Logout", fr: "Déconnexion", nl: "Uitloggen" },
    proLinks: {
      feed: { tr: "İş Akışı (Feed)", en: "Job Feed", fr: "Flux de Travail", nl: "Werkaanbod" },
      proposals: { tr: "Tekliflerim", en: "My Proposals", fr: "Mes Offres", nl: "Mijn Offertes" },
      wallet: { tr: "Cüzdan", en: "Wallet", fr: "Portefeuille", nl: "Portemonnee" },
      profile: { tr: "Profil & Portfolyo", en: "Profile & Portfolio", fr: "Profil & Portfolio", nl: "Profiel & Portfolio" }
    },
    customerLinks: {
      jobs: { tr: "Taleplerim", en: "My Jobs", fr: "Mes Demandes", nl: "Mijn Klussen" },
      wizard: { tr: "Yeni Talep Oluştur", en: "Create New Request", fr: "Nouvelle Demande", nl: "Nieuwe Aanvraag" },
      profile: { tr: "Profilim", en: "My Profile", fr: "Mon Profil", nl: "Mijn Profiel" }
    }
  }
};

locales.forEach(locale => {
  const filePath = path.join(messagesDir, `${locale}.json`);
  let dict = {};
  if (fs.existsSync(filePath)) {
    dict = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  }
  
  dict.sidebar = {
    menu: newTranslations.sidebar.menu[locale],
    proAccount: newTranslations.sidebar.proAccount[locale],
    customerAccount: newTranslations.sidebar.customerAccount[locale],
    balance: newTranslations.sidebar.balance[locale],
    score: newTranslations.sidebar.score[locale],
    reviews: newTranslations.sidebar.reviews[locale],
    logout: newTranslations.sidebar.logout[locale],
    proLinks: {
      feed: newTranslations.sidebar.proLinks.feed[locale],
      proposals: newTranslations.sidebar.proLinks.proposals[locale],
      wallet: newTranslations.sidebar.proLinks.wallet[locale],
      profile: newTranslations.sidebar.proLinks.profile[locale]
    },
    customerLinks: {
      jobs: newTranslations.sidebar.customerLinks.jobs[locale],
      wizard: newTranslations.sidebar.customerLinks.wizard[locale],
      profile: newTranslations.sidebar.customerLinks.profile[locale]
    }
  };
  
  fs.writeFileSync(filePath, JSON.stringify(dict, null, 2), 'utf-8');
});

console.log('Sidebar translations added.');
