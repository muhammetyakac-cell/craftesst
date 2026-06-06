const fs = require('fs');
const path = require('path');

const locales = ['nl', 'en', 'fr', 'tr'];

const newTranslations = {
  profile: {
    title: { tr: "Profesyonel Profil", en: "Professional Profile", nl: "Professioneel Profiel", fr: "Profil Professionnel" },
    desc: { tr: "Profil bilgilerinizi ve portfolyonuzu güncelleyin.", en: "Update your profile and portfolio.", nl: "Update uw profiel en portfolio.", fr: "Mettez à jour votre profil et votre portfolio." },
    viewPublicProfile: { tr: "Herkese Açık Profili Gör", en: "View Public Profile", nl: "Bekijk Openbaar Profiel", fr: "Voir le Profil Public" },
    saved: { tr: "Değişiklikler kaydedildi.", en: "Changes saved.", nl: "Wijzigingen opgeslagen.", fr: "Modifications enregistrées." },
    generalInfo: { tr: "Genel Bilgiler", en: "General Info", nl: "Algemene Info", fr: "Infos Générales" },
    companyName: { tr: "Şirket / Marka Adı", en: "Company / Brand Name", nl: "Bedrijfsnaam / Merk", fr: "Nom de l'entreprise / Marque" },
    phone: { tr: "Telefon Numarası", en: "Phone Number", nl: "Telefoonnummer", fr: "Numéro de Téléphone" },
    city: { tr: "Şehir", en: "City", nl: "Stad", fr: "Ville" },
    postalCode: { tr: "Posta Kodu", en: "Postal Code", nl: "Postcode", fr: "Code Postal" },
    bio: { tr: "Hakkımda / Bio", en: "About / Bio", nl: "Over Mij / Bio", fr: "À Propos / Bio" },
    bioPlaceholder: { tr: "Müşterilerinize kendinizden ve tecrübelerinizden bahsedin...", en: "Tell customers about yourself and your experience...", nl: "Vertel klanten over uzelf en uw ervaring...", fr: "Parlez de vous et de votre expérience aux clients..." },
    saving: { tr: "Kaydediliyor...", en: "Saving...", nl: "Opslaan...", fr: "Enregistrement..." },
    save: { tr: "Değişiklikleri Kaydet", en: "Save Changes", nl: "Wijzigingen Opslaan", fr: "Enregistrer les Modifications" },
    portfolioTitle: { tr: "Portfolyo Yükle & Yönet", en: "Upload & Manage Portfolio", nl: "Portfolio Uploaden & Beheren", fr: "Télécharger & Gérer le Portfolio" },
    portfolioDesc: { tr: "Önceki işlerinize ait fotoğrafları ekleyin. Güven verir.", en: "Add photos of your previous work. It builds trust.", nl: "Voeg foto's toe van uw eerdere werk. Het bouwt vertrouwen op.", fr: "Ajoutez des photos de votre travail précédent. Cela inspire confiance." },
    portfolioDelete: { tr: "Sil", en: "Delete", nl: "Verwijderen", fr: "Supprimer" },
    portfolioDeleteConfirm: { tr: "Silmek istediğinize emin misiniz?", en: "Are you sure you want to delete?", nl: "Weet u zeker dat u wilt verwijderen?", fr: "Êtes-vous sûr de vouloir supprimer?" },
    portfolioNew: { tr: "Yeni Portfolyo Ekle", en: "Add New Portfolio", nl: "Nieuw Portfolio Toevoegen", fr: "Ajouter un Nouveau Portfolio" },
    portfolioDescLabel: { tr: "Açıklama (Örn: Komple Mutfak Yenileme)", en: "Description (e.g. Complete Kitchen Renovation)", nl: "Beschrijving (bijv. Complete Keukenrenovatie)", fr: "Description (ex: Rénovation complète de cuisine)" },
    portfolioDescPlaceholder: { tr: "Kısa açıklama...", en: "Short description...", nl: "Korte beschrijving...", fr: "Courte description..." },
    portfolioBudgetLabel: { tr: "Bütçe (€) - Opsiyonel", en: "Budget (€) - Optional", nl: "Budget (€) - Optioneel", fr: "Budget (€) - Optionnel" },
    portfolioBudgetPlaceholder: { tr: "Örn: 2500", en: "e.g. 2500", nl: "bijv. 2500", fr: "ex: 2500" },
    portfolioUpload: { tr: "Fotoğraf Seç ve Yükle", en: "Select and Upload Photo", nl: "Kies en Upload Foto", fr: "Sélectionner et Télécharger la Photo" },
    portfolioUploadError: { tr: "Yükleme sırasında bir hata oluştu.", en: "An error occurred during upload.", nl: "Er is een fout opgetreden tijdens het uploaden.", fr: "Une erreur s'est produite lors du téléchargement." },
    loading: { tr: "Yükleniyor...", en: "Loading...", nl: "Laden...", fr: "Chargement..." }
  },
  security: {
    badge: { tr: "GÜVENLİ", en: "SECURE", nl: "VEILIG", fr: "SÉCURISÉ" },
    title: { tr: "Sadece Resmi ve Doğrulanmış Ustalar", en: "Only Official and Verified Professionals", nl: "Alleen Officiële en Geverifieerde Vakmensen", fr: "Uniquement des Professionnels Officiels et Vérifiés" },
    desc: { 
      tr: "Ev veya iş yerinize kimi kabul ettiğinizi bilmek en büyük hakkınız. CraftMatch üzerindeki tüm ustalar, Belçika resmî kayıt sisteminden (KBO) ve vergi numarasından (BTW) kontrol edilerek onaylanır. Rastgele kayıt olan kimse teklif veremez.",
      en: "Knowing who you let into your home or workplace is your greatest right. All professionals on CraftMatch are verified through the Belgian official registration system (CBE) and VAT number. No randomly registered person can make an offer.",
      nl: "Weten wie u in uw huis of werkplaats toelaat is uw grootste recht. Alle vakmensen op CraftMatch worden gecontroleerd en goedgekeurd via het officiële Belgische registratiesysteem (KBO) en btw-nummer. Niemand die zich willekeurig registreert, kan een bod doen.",
      fr: "Savoir qui vous laissez entrer chez vous ou sur votre lieu de travail est votre droit le plus grand. Tous les professionnels sur CraftMatch sont vérifiés et approuvés via le système officiel d'enregistrement belge (BCE) et le numéro de TVA. Aucune personne inscrite au hasard ne peut faire une offre."
    },
    check1: { tr: "Resmi Şirket Kaydı (KBO) Kontrolü", en: "Official Company Registration (CBE) Check", nl: "Controle Officiële Bedrijfsregistratie (KBO)", fr: "Contrôle d'enregistrement officiel d'entreprise (BCE)" },
    check2: { tr: "Aktif Vergi Numarası (BTW) Doğrulaması", en: "Active VAT Number (BTW) Verification", nl: "Verificatie Actief Btw-nummer", fr: "Vérification du Numéro de TVA Actif" },
    check3: { tr: "Gerçek Müşteri Yorumları ve Şeffaf Puanlama", en: "Real Customer Reviews and Transparent Scoring", nl: "Echte Klantbeoordelingen en Transparante Score", fr: "Vrais Avis Clients et Évaluation Transparente" },
    secureService: { tr: "Güvenli Hizmet", en: "Secure Service", nl: "Veilige Service", fr: "Service Sécurisé" },
    secureServiceDesc: { tr: "Her adımda güvendesiniz.", en: "You are safe at every step.", nl: "U bent veilig bij elke stap.", fr: "Vous êtes en sécurité à chaque étape." },
    happyCustomer: { tr: "Mutlu Müşteri", en: "Happy Customer", nl: "Tevreden Klant", fr: "Client Heureux" }
  },
  testimonials: {
    title: { tr: "Müşterilerimiz Ne Diyor?", en: "What Our Customers Say?", nl: "Wat Onze Klanten Zeggen?", fr: "Que Disent Nos Clients ?" },
    desc: { tr: "CraftMatch ile ustasını bulan binlerce mutlu müşteriden sadece birkaçı.", en: "Just a few of the thousands of happy customers who found their professional with CraftMatch.", nl: "Slechts enkele van de duizenden gelukkige klanten die hun vakman vonden via CraftMatch.", fr: "Quelques-uns des milliers de clients satisfaits qui ont trouvé leur professionnel avec CraftMatch." },
    review1: { tr: "\"Mutfak yenileme işim için 3 farklı teklif aldım. Gelen usta hem tam zamanında işi bitirdi hem de çok temiz çalıştı. Kesinlikle tavsiye ederim.\"", en: "\"I received 3 different offers for my kitchen renovation. The professional who came finished the job right on time and worked very cleanly. I highly recommend.\"", nl: "\"Ik ontving 3 verschillende aanbiedingen voor mijn keukenrenovatie. De vakman die kwam werkte erg schoon en was precies op tijd klaar. Zeker een aanrader.\"", fr: "\"J'ai reçu 3 offres différentes pour la rénovation de ma cuisine. Le professionnel qui est venu a terminé le travail à temps et a travaillé très proprement. Je recommande vivement.\"" },
    review2: { tr: "\"Acil su tesisatı sorunu için akşam vakti ilan açtım. Sadece 15 dakika içinde onaylı bir usta dönüş yaptı. Çok hızlı ve güvenilir bir sistem.\"", en: "\"I opened a request in the evening for an urgent plumbing issue. An approved professional responded in just 15 minutes. Very fast and reliable system.\"", nl: "\"Ik opende 's avonds een verzoek voor een dringend loodgietersprobleem. Een goedgekeurde vakman reageerde in slechts 15 minuten. Zeer snel en betrouwbaar systeem.\"", fr: "\"J'ai ouvert une demande le soir pour un problème urgent de plomberie. Un professionnel approuvé a répondu en seulement 15 minutes. Système très rapide et fiable.\"" },
    review3: { tr: "\"KBO ve BTW numaralarının kontrol ediliyor olması bana çok güven verdi. Eve gelen ustaların resmi kayıtlı olduğunu bilmek harika.\"", en: "\"Knowing that CBE and VAT numbers are checked gave me a lot of confidence. It's great to know that the professionals coming to the house are officially registered.\"", nl: "\"Weten dat KBO- en BTW-nummers worden gecontroleerd, gaf me veel vertrouwen. Geweldig om te weten dat de vakmensen die naar het huis komen officieel geregistreerd zijn.\"", fr: "\"Savoir que les numéros BCE et TVA sont vérifiés m'a donné beaucoup de confiance. C'est super de savoir que les professionnels qui viennent à la maison sont officiellement enregistrés.\"" }
  }
};

for (const locale of locales) {
  const filePath = path.join(__dirname, '..', 'src', 'i18n', 'messages', `${locale}.json`);
  if (!fs.existsSync(filePath)) continue;
  
  const content = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  for (const category in newTranslations) {
    if (!content[category]) {
      content[category] = {};
    }
    for (const key in newTranslations[category]) {
      if (newTranslations[category][key][locale]) {
        content[category][key] = newTranslations[category][key][locale];
      }
    }
  }

  fs.writeFileSync(filePath, JSON.stringify(content, null, 2) + '\n');
  console.log(`Updated ${locale}.json`);
}
