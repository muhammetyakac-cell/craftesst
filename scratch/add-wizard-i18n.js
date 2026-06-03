const fs = require('fs');
const path = require('path');

const locales = ['tr', 'en', 'fr', 'nl'];
const messagesDir = path.join(__dirname, '..', 'src', 'i18n', 'messages');

const newTranslations = {
  wizard: {
    backToJobs: { tr: "Taleplerime dön", en: "Back to requests", fr: "Retour aux demandes", nl: "Terug naar aanvragen" },
    step1: { tr: "Kategori", en: "Category", fr: "Catégorie", nl: "Categorie" },
    step2: { tr: "Detaylar", en: "Details", fr: "Détails", nl: "Details" },
    step3: { tr: "Konum", en: "Location", fr: "Lieu", nl: "Locatie" },
    step4: { tr: "Özet", en: "Summary", fr: "Résumé", nl: "Overzicht" },
    title1: { tr: "Hangi hizmete ihtiyacınız var?", en: "What service do you need?", fr: "De quel service avez-vous besoin ?", nl: "Welke dienst heeft u nodig?" },
    desc1: { tr: "İhtiyacınız olan hizmet kategorisini seçin.", en: "Select the service category you need.", fr: "Sélectionnez la catégorie de service dont vous avez besoin.", nl: "Selecteer de dienstencategorie die u nodig heeft." },
    title2: { tr: "İşinizin detayları nelerdir?", en: "What are the details of your job?", fr: "Quels sont les détails de votre travail ?", nl: "Wat zijn de details van uw klus?" },
    desc2: { tr: "Sorunu açıklayan başlık, detay ve varsa fotoğrafları ekleyin.", en: "Add a title describing the problem, details, and photos if any.", fr: "Ajoutez un titre décrivant le problème, des détails et des photos si possible.", nl: "Voeg een titel toe die het probleem beschrijft, details en eventueel foto's." },
    title3: { tr: "Hizmet konumu ve zamanlama", en: "Service location and timing", fr: "Lieu et calendrier du service", nl: "Locatie en planning van de dienst" },
    desc3: { tr: "İşin yapılacağı konumu ve ne kadar acil olduğunu belirtin.", en: "Specify the location where the work will be done and how urgent it is.", fr: "Précisez l'endroit où le travail sera effectué et son urgence.", nl: "Geef aan waar het werk wordt uitgevoerd en hoe urgent het is." },
    title4: { tr: "İş talebinizi onaylayın", en: "Confirm your job request", fr: "Confirmez votre demande de travail", nl: "Bevestig uw klusaanvraag" },
    desc4: { tr: "Girilen bilgileri kontrol edin ve ustalarla paylaşın.", en: "Check the entered information and share it with professionals.", fr: "Vérifiez les informations saisies et partagez-les avec les professionnels.", nl: "Controleer de ingevoerde informatie en deel deze met professionals." },
    jobTitleLabel: { tr: "İş Başlığı *", en: "Job Title *", fr: "Titre du Travail *", nl: "Functietitel *" },
    jobTitlePlaceholder: { tr: "Örn: Mutfakta priz değişimi ve ek hat çekilmesi", en: "E.g.: Changing a socket in the kitchen and pulling an extra line", fr: "Ex. : Changement d'une prise dans la cuisine et tirage d'une ligne supplémentaire", nl: "Bijv.: Een stopcontact in de keuken vervangen en een extra leiding trekken" },
    jobDescLabel: { tr: "Detaylı Açıklama *", en: "Detailed Description *", fr: "Description Détaillée *", nl: "Gedetailleerde Beschrijving *" },
    jobDescPlaceholder: { tr: "Lütfen ihtiyacınızı detaylıca açıklayın. Hangi malzemeler lazım, ne kadar süre içinde tamamlanmalı vb...", en: "Please explain your needs in detail. What materials are needed, within what time frame should it be completed, etc...", fr: "Veuillez expliquer vos besoins en détail. Quels matériaux sont nécessaires, dans quel délai cela doit-il être terminé, etc...", nl: "Leg uw behoeften in detail uit. Welke materialen zijn nodig, binnen welk tijdsbestek moet het voltooid zijn, enz..." },
    photosLabel: { tr: "İş Fotoğrafları", en: "Job Photos", fr: "Photos du Travail", nl: "Foto's van de Klus" },
    uploadPhoto: { tr: "Resim Yükle", en: "Upload Image", fr: "Télécharger une Image", nl: "Upload Afbeelding" },
    maxPhotosLimit: { tr: "En fazla 8 adet fotoğraf yükleyebilirsiniz. Ustaların doğru teklif vermesi için görsel eklemeniz önerilir.", en: "You can upload up to 8 photos. It is recommended to add images for professionals to give accurate proposals.", fr: "Vous pouvez télécharger jusqu'à 8 photos. Il est recommandé d'ajouter des images pour que les professionnels fassent des offres précises.", nl: "U kunt maximaal 8 foto's uploaden. Het wordt aanbevolen om afbeeldingen toe te voegen zodat professionals nauwkeurige offertes kunnen maken." },
    btnBack: { tr: "Geri", en: "Back", fr: "Retour", nl: "Terug" },
    btnNext: { tr: "Devam Et", en: "Continue", fr: "Continuer", nl: "Doorgaan" },
    cityLabel: { tr: "Şehir *", en: "City *", fr: "Ville *", nl: "Stad *" },
    cityPlaceholder: { tr: "Brüksel", en: "Brussels", fr: "Bruxelles", nl: "Brussel" },
    postalLabel: { tr: "Posta Kodu *", en: "Postal Code *", fr: "Code Postal *", nl: "Postcode *" },
    postalPlaceholder: { tr: "1000", en: "1000", fr: "1000", nl: "1000" },
    urgencyLabel: { tr: "İşin Aciliyeti nedir?", en: "What is the urgency of the job?", fr: "Quelle est l'urgence du travail ?", nl: "Wat is de urgentie van de klus?" },
    urgencyOptions: {
      NORMAL: { tr: "🕐 Normal (birkaç gün)", en: "🕐 Normal (a few days)", fr: "🕐 Normal (quelques jours)", nl: "🕐 Normaal (een paar dagen)" },
      URGENT: { tr: "⚡ Acil (24–48 saat)", en: "⚡ Urgent (24-48 hours)", fr: "⚡ Urgent (24-48 heures)", nl: "⚡ Dringend (24-48 uur)" },
      EMERGENCY: { tr: "🚨 Çok Acil (bugün)", en: "🚨 Emergency (today)", fr: "🚨 Urgence (aujourd'hui)", nl: "🚨 Noodgeval (vandaag)" }
    },
    budgetLabel: { tr: "Tahmini Bütçeniz", en: "Estimated Budget", fr: "Budget Estimé", nl: "Geschat Budget" },
    budgetOptions: {
      UNDER_100: { tr: "€100 altı", en: "Under €100", fr: "Moins de 100 €", nl: "Onder €100" },
      EUR_100_300: { tr: "€100 – €300", en: "€100 – €300", fr: "100 € – 300 €", nl: "€100 – €300" },
      EUR_300_500: { tr: "€300 – €500", en: "€300 – €500", fr: "300 € – 500 €", nl: "€300 – €500" },
      EUR_500_1000: { tr: "€500 – €1.000", en: "€500 – €1,000", fr: "500 € – 1 000 €", nl: "€500 – €1.000" },
      OVER_1000: { tr: "€1.000 üstü", en: "Over €1,000", fr: "Plus de 1 000 €", nl: "Meer dan €1.000" },
      UNKNOWN: { tr: "Bilmiyorum", en: "I don't know", fr: "Je ne sais pas", nl: "Ik weet het niet" }
    },
    summaryTitle: { tr: "Talep Özeti", en: "Request Summary", fr: "Résumé de la Demande", nl: "Overzicht Aanvraag" },
    summaryCategory: { tr: "Hizmet Kategorisi:", en: "Service Category:", fr: "Catégorie de Service :", nl: "Dienstencategorie:" },
    summaryCategoryUnselected: { tr: "Kategori Seçilmedi", en: "Category Not Selected", fr: "Catégorie Non Sélectionnée", nl: "Categorie Niet Geselecteerd" },
    summaryLocation: { tr: "İş Konumu:", en: "Job Location:", fr: "Lieu du Travail :", nl: "Locatie Klus:" },
    summaryUrgency: { tr: "Zamanlama / Aciliyet:", en: "Timing / Urgency:", fr: "Calendrier / Urgence :", nl: "Planning / Urgentie:" },
    summaryBudget: { tr: "Tahmini Bütçe:", en: "Estimated Budget:", fr: "Budget Estimé :", nl: "Geschat Budget:" },
    summaryBudgetUnselected: { tr: "Belirtilmedi", en: "Not specified", fr: "Non spécifié", nl: "Niet gespecificeerd" },
    summaryJobTitle: { tr: "Başlık:", en: "Title:", fr: "Titre :", nl: "Titel:" },
    summaryPhotos: { tr: "Yüklenen Resimler:", en: "Uploaded Images:", fr: "Images Téléchargées :", nl: "Geüploade Afbeeldingen:" },
    btnSubmit: { tr: "İlanı Yayınla", en: "Publish Request", fr: "Publier la Demande", nl: "Aanvraag Publiceren" },
    btnSubmitting: { tr: "Gönderiliyor...", en: "Submitting...", fr: "Envoi en cours...", nl: "Verzenden..." },
    errorSelectCategory: { tr: "Lütfen bir kategori seçin.", en: "Please select a category.", fr: "Veuillez sélectionner une catégorie.", nl: "Selecteer een categorie." },
    errorUploadAuth: { tr: "Fotoğraf yüklemek için giriş yapmalısınız.", en: "You must log in to upload photos.", fr: "Vous devez vous connecter pour télécharger des photos.", nl: "U moet inloggen om foto's te uploaden." },
    errorUploadFail: { tr: "Dosya yüklenirken hata oluştu: ", en: "Error uploading file: ", fr: "Erreur lors du téléchargement du fichier : ", nl: "Fout bij uploaden bestand: " },
    errorSubmitFail: { tr: "Talep oluşturulurken hata: ", en: "Error creating request: ", fr: "Erreur lors de la création de la demande : ", nl: "Fout bij maken aanvraag: " }
  }
};

locales.forEach(locale => {
  const filePath = path.join(messagesDir, `${locale}.json`);
  let dict = {};
  if (fs.existsSync(filePath)) {
    dict = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  }
  
  if (!dict.wizard) dict.wizard = {};
  
  Object.assign(dict.wizard, {
    backToJobs: newTranslations.wizard.backToJobs[locale],
    step1: newTranslations.wizard.step1[locale],
    step2: newTranslations.wizard.step2[locale],
    step3: newTranslations.wizard.step3[locale],
    step4: newTranslations.wizard.step4[locale],
    title1: newTranslations.wizard.title1[locale],
    desc1: newTranslations.wizard.desc1[locale],
    title2: newTranslations.wizard.title2[locale],
    desc2: newTranslations.wizard.desc2[locale],
    title3: newTranslations.wizard.title3[locale],
    desc3: newTranslations.wizard.desc3[locale],
    title4: newTranslations.wizard.title4[locale],
    desc4: newTranslations.wizard.desc4[locale],
    jobTitleLabel: newTranslations.wizard.jobTitleLabel[locale],
    jobTitlePlaceholder: newTranslations.wizard.jobTitlePlaceholder[locale],
    jobDescLabel: newTranslations.wizard.jobDescLabel[locale],
    jobDescPlaceholder: newTranslations.wizard.jobDescPlaceholder[locale],
    photosLabel: newTranslations.wizard.photosLabel[locale],
    uploadPhoto: newTranslations.wizard.uploadPhoto[locale],
    maxPhotosLimit: newTranslations.wizard.maxPhotosLimit[locale],
    btnBack: newTranslations.wizard.btnBack[locale],
    btnNext: newTranslations.wizard.btnNext[locale],
    cityLabel: newTranslations.wizard.cityLabel[locale],
    cityPlaceholder: newTranslations.wizard.cityPlaceholder[locale],
    postalLabel: newTranslations.wizard.postalLabel[locale],
    postalPlaceholder: newTranslations.wizard.postalPlaceholder[locale],
    urgencyLabel: newTranslations.wizard.urgencyLabel[locale],
    budgetLabel: newTranslations.wizard.budgetLabel[locale],
    summaryTitle: newTranslations.wizard.summaryTitle[locale],
    summaryCategory: newTranslations.wizard.summaryCategory[locale],
    summaryCategoryUnselected: newTranslations.wizard.summaryCategoryUnselected[locale],
    summaryLocation: newTranslations.wizard.summaryLocation[locale],
    summaryUrgency: newTranslations.wizard.summaryUrgency[locale],
    summaryBudget: newTranslations.wizard.summaryBudget[locale],
    summaryBudgetUnselected: newTranslations.wizard.summaryBudgetUnselected[locale],
    summaryJobTitle: newTranslations.wizard.summaryJobTitle[locale],
    summaryPhotos: newTranslations.wizard.summaryPhotos[locale],
    btnSubmit: newTranslations.wizard.btnSubmit[locale],
    btnSubmitting: newTranslations.wizard.btnSubmitting[locale],
    errorSelectCategory: newTranslations.wizard.errorSelectCategory[locale],
    errorUploadAuth: newTranslations.wizard.errorUploadAuth[locale],
    errorUploadFail: newTranslations.wizard.errorUploadFail[locale],
    errorSubmitFail: newTranslations.wizard.errorSubmitFail[locale]
  });

  dict.wizard.urgencyOptions = {
    NORMAL: newTranslations.wizard.urgencyOptions.NORMAL[locale],
    URGENT: newTranslations.wizard.urgencyOptions.URGENT[locale],
    EMERGENCY: newTranslations.wizard.urgencyOptions.EMERGENCY[locale]
  };

  dict.wizard.budgetOptions = {
    UNDER_100: newTranslations.wizard.budgetOptions.UNDER_100[locale],
    EUR_100_300: newTranslations.wizard.budgetOptions.EUR_100_300[locale],
    EUR_300_500: newTranslations.wizard.budgetOptions.EUR_300_500[locale],
    EUR_500_1000: newTranslations.wizard.budgetOptions.EUR_500_1000[locale],
    OVER_1000: newTranslations.wizard.budgetOptions.OVER_1000[locale],
    UNKNOWN: newTranslations.wizard.budgetOptions.UNKNOWN[locale]
  };
  
  fs.writeFileSync(filePath, JSON.stringify(dict, null, 2), 'utf-8');
});

console.log('Wizard translations added.');
