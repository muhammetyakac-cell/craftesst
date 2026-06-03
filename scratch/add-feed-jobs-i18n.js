const fs = require('fs');
const path = require('path');

const locales = ['tr', 'en', 'fr', 'nl'];
const messagesDir = path.join(__dirname, '..', 'src', 'i18n', 'messages');

const newTranslations = {
  feed: {
    title: { tr: "İş Talebi Akışı", en: "Job Request Feed", fr: "Flux de Demandes", nl: "Klussen Feed" },
    desc: { tr: "Müşterilerden gelen açık talepleri inceleyin ve teklif verin.", en: "Review open requests from customers and submit proposals.", fr: "Examinez les demandes et soumettez des offres.", nl: "Bekijk open aanvragen en doe offertes." },
    notApprovedTitle: { tr: "Profiliniz henüz onaylanmadı", en: "Profile not yet approved", fr: "Profil non approuvé", nl: "Profiel nog niet goedgekeurd" },
    notApprovedDesc: { tr: "Admin onayı sonrası taleplere teklif verebileceksiniz. Tahmini süre: 24–48 saat.", en: "You can send proposals after admin approval. Estimated time: 24-48 hours.", fr: "Vous pourrez envoyer des offres après validation. Délai : 24-48h.", nl: "U kunt offertes sturen na goedkeuring. Geschatte tijd: 24-48 uur." },
    noJobsTitle: { tr: "Henüz açık talep yok", en: "No open requests yet", fr: "Aucune demande ouverte", nl: "Nog geen open aanvragen" },
    noJobsDesc: { tr: "Yeni müşteri talepleri geldiğinde burada görünecek.", en: "New customer requests will appear here.", fr: "Les nouvelles demandes apparaîtront ici.", nl: "Nieuwe aanvragen verschijnen hier." },
    urgencyNormal: { tr: "Normal", en: "Normal", fr: "Normal", nl: "Normaal" },
    urgencyUrgent: { tr: "⚡ Acil", en: "⚡ Urgent", fr: "⚡ Urgent", nl: "⚡ Dringend" },
    urgencyEmergency: { tr: "🚨 Çok Acil", en: "🚨 Emergency", fr: "🚨 Urgence", nl: "🚨 Noodgeval" },
    tokenCost: { tr: "token", en: "token", fr: "jeton", nl: "token" }
  },
  jobs: {
    title: { tr: "Taleplerim", en: "My Requests", fr: "Mes Demandes", nl: "Mijn Aanvragen" },
    desc: { tr: "Oluşturduğunuz iş taleplerini burada takip edin.", en: "Track the job requests you have created here.", fr: "Suivez vos demandes ici.", nl: "Volg hier uw aangemaakte aanvragen." },
    newJob: { tr: "Yeni Talep", en: "New Request", fr: "Nouvelle Demande", nl: "Nieuwe Aanvraag" },
    noJobsTitle: { tr: "Henüz talebiniz yok", en: "You have no requests yet", fr: "Aucune demande pour le moment", nl: "U heeft nog geen aanvragen" },
    noJobsDesc: { tr: "Evinizde bir tamirat veya tadilat mı gerekiyor? İlk talebinizi oluşturun ve ustalardan teklif alın.", en: "Need a repair or renovation at home? Create your first request and get proposals from pros.", fr: "Besoin de travaux ? Créez votre première demande.", nl: "Een klus in huis? Maak uw eerste aanvraag aan." },
    createFirst: { tr: "İlk Talebi Oluştur", en: "Create First Request", fr: "Créer ma première demande", nl: "Maak de eerste aanvraag" }
  }
};

locales.forEach(locale => {
  const filePath = path.join(messagesDir, `${locale}.json`);
  let dict = {};
  if (fs.existsSync(filePath)) {
    dict = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  }
  
  if (!dict.feed) dict.feed = {};
  Object.assign(dict.feed, {
    title: newTranslations.feed.title[locale],
    desc: newTranslations.feed.desc[locale],
    notApprovedTitle: newTranslations.feed.notApprovedTitle[locale],
    notApprovedDesc: newTranslations.feed.notApprovedDesc[locale],
    noJobsTitle: newTranslations.feed.noJobsTitle[locale],
    noJobsDesc: newTranslations.feed.noJobsDesc[locale],
    urgencyNormal: newTranslations.feed.urgencyNormal[locale],
    urgencyUrgent: newTranslations.feed.urgencyUrgent[locale],
    urgencyEmergency: newTranslations.feed.urgencyEmergency[locale],
    tokenCost: newTranslations.feed.tokenCost[locale]
  });

  if (!dict.jobs) dict.jobs = {};
  Object.assign(dict.jobs, {
    title: newTranslations.jobs.title[locale],
    desc: newTranslations.jobs.desc[locale],
    newJob: newTranslations.jobs.newJob[locale],
    noJobsTitle: newTranslations.jobs.noJobsTitle[locale],
    noJobsDesc: newTranslations.jobs.noJobsDesc[locale],
    createFirst: newTranslations.jobs.createFirst[locale]
  });
  
  fs.writeFileSync(filePath, JSON.stringify(dict, null, 2), 'utf-8');
});

console.log('Feed and Jobs translations added.');
