const fs = require('fs');
const path = require('path');

const translations = {
  title: { fr: 'Trouvez le bon artisan simplement', nl: 'Vind de juiste vakman heel eenvoudig', tr: 'Doğru Ustayı Bulmanın En Kolay Yolu' },
  subtitle: { fr: 'Des professionnels locaux et vérifiés en Belgique pour tous vos travaux.', nl: 'Lokale en geverifieerde vakmannen in België voor al uw klussen.', tr: 'Belçika genelinde güvenilir, doğrulanmış ve yerel ustalar.' },
  desc: {
    fr: "Détaillez vos besoins et recevez des propositions d'artisans qualifiés dans votre région.",
    nl: "Vertel ons wat u nodig heeft en ontvang offertes van vakmannen in uw regio.",
    tr: "Evinizdeki tüm tamirat, tadilat ve bakım işleri için ihtiyacınızı belirtin, hızlıca teklif alın."
  },
  cta1: { fr: 'Trouver un Artisan', nl: 'Zoek een Vakman', tr: 'Usta Bul' },
  cta2: { fr: 'Devenir Professionnel', nl: 'Word Professional', tr: 'Usta Ol' },
  features: { fr: 'Nos Avantages', nl: 'Onze Voordelen', tr: 'Neden craftmatch.be?' },
  badge: { fr: '🚀 Lancement en Belgique', nl: '🚀 Lancering in België', tr: '🚀 Belçika Genelinde Yayındayız' },
  feature1Title: { fr: 'Artisans Vérifiés', nl: 'Geverifieerde Vakmannen', tr: 'Onaylı Ustalar' },
  feature1Desc: {
    fr: 'Tous nos professionnels sont vérifiés par numéro KBO et TVA pour votre sécurité.',
    nl: 'Al onze professionals zijn gecontroleerd op KBO en BTW nummers voor uw veiligheid.',
    tr: 'Güvenliğiniz için tüm ustaların Belçika KBO ve BTW numaraları kontrol edilip doğrulanır.'
  },
  feature2Title: { fr: 'Rapide & Local', nl: 'Snel & Lokaal', tr: 'Hızlı & Yerel Hizmet' },
  feature2Desc: {
    fr: 'Trouvez de l\'aide directement dans votre quartier.',
    nl: 'Vind direct hulp in uw eigen buurt, geen lange wachttijden meer.',
    tr: 'Tamirat işleriniz için uzun süre beklemeyin, kendi mahallenizden hızlıca yardım bulun.'
  },
  feature3Title: { fr: 'Sans Commission', nl: 'Zonder Commission', tr: 'Komisyonsuz Model' },
  feature3Desc: {
    fr: 'Vous payez le professionnel directement. Nous ne prenons aucun pourcentage.',
    nl: 'U betaalt de professional direct. Wij nemen geen percentage van uw klusbedrag.',
    tr: 'Ödemeyi doğrudan ustaya yaparsınız. craftmatch.be iş bedelinden hiçbir komisyon almaz.'
  },
  login: { fr: 'Se connecter', nl: 'Inloggen', tr: 'Giriş Yap' },
  loginPro: { fr: 'Espace Pro', nl: 'Vakman Inloggen', tr: 'Usta Girişi' },
  signup: { fr: "S'inscrire", nl: 'Registreren', tr: 'Kayıt Ol' },
  logout: { fr: 'Se déconnecter', nl: 'Uitloggen', tr: 'Çıkış Yap' },
  welcome: { fr: 'Bienvenue', nl: 'Welkom', tr: 'Hoş geldiniz' },
  categories: { fr: 'Catégories Populaires', nl: 'Populaire Categorieën', tr: 'Haftanın Trend Hizmetleri' },
  catElectrician: { fr: 'Électricien', nl: 'Elektricien', tr: 'Elektrikçi' },
  catPlumber: { fr: 'Plombier', nl: 'Loodgieter', tr: 'Tesisatçı' },
  catPainter: { fr: 'Peintre', nl: 'Schilder', tr: 'Boyacı' },
  catLocksmith: { fr: 'Serrurier', nl: 'Slotenmaker', tr: 'Çilingir' },
  catCarpenter: { fr: 'Charpentier', nl: 'Timmerman', tr: 'Doğramacı' },
  catRenovation: { fr: 'Rénovation', nl: 'Renovatie', tr: 'Tadilat' },
  catHvac: { fr: 'Chauffage & HVAC', nl: 'Verwarming & HVAC', tr: 'Klima & Isıtma' },
  catCleaning: { fr: 'Nettoyage', nl: 'Schoonmaak', tr: 'Temizlik' },
  dashboard: { fr: 'Tableau de bord', nl: 'Dashboard', tr: 'Panelim' },
  heroSearchPlaceholder: {
    fr: 'De quel service avez-vous besoin ? (ex: Peintre)',
    nl: 'Welke dienst heeft u nodig? (bijv. Elektricien)',
    tr: 'Hangi hizmete ihtiyacınız var? (Örn: Boyacı)'
  },
  heroSearchBtn: { fr: 'Rechercher', nl: 'Zoeken', tr: 'Bul' },
  howItWorksTitle: { fr: 'Comment ça marche ?', nl: 'Hoe werkt het?', tr: 'Nasıl Çalışır?' },
  step1Title: { fr: '1. Décrivez votre besoin', nl: '1. Vertel uw behoefte', tr: '1. İhtiyacını Detaylı Anlat' },
  step1Desc: {
    fr: 'Remplissez notre formulaire rapide pour détailler vos travaux.',
    nl: 'Vul ons snelle formulier in om uw klus toe te lichten.',
    tr: 'İhtiyacınız olan tamirat veya tadilat işini form aracılığıyla kolayca bildirin.'
  },
  step2Title: { fr: '2. Comparez les offres', nl: '2. Vergelijk offertes', tr: '2. Teklifleri Karşılaştır' }  ,
  step2Desc: {
    fr: 'Recevez des devis gratuits d\'artisans locaux certifiés.',
    nl: 'Ontvang gratis offertes van gecertificeerde lokale vakmannen.',
    tr: 'Kriterlerinize uygun onaylı yerel ustalardan ücretsiz fiyat teklifleri alın.'
  },
  step3Title: { fr: '3. Choisissez votre artisan', nl: '3. Choisissez uw vakman', tr: '3. Seçimini Yap' },
  step3Desc: {
    fr: 'Sélectionnez le meilleur professionnel et collaborez directement.',
    nl: 'Kies de beste vakman en werk direct samen.',
    tr: 'Teklifleri, puanları ve yorumları karşılaştırıp en uygun ustayla anlaşın.'
  },
  joinProTitle: { fr: 'Rejoignez-nous en tant qu\'Artisan', nl: 'Sluit u aan als vakman', tr: 'Hizmet veren olarak katıl' },
  joinProSubtitle: {
    fr: 'Développez votre clientèle en Belgique. Soyez votre propre patron.',
    nl: 'Vergroot uw klantenbestand in België. Wees uw eigen baas.',
    tr: 'Belçika genelinde yeni müşteriler bulun. Kendi işinizin patronu olun.'
  },
  joinProBtn: { fr: 'Créer un profil Pro', nl: 'Vakman Profiel Aanmaken', tr: 'Usta Hesabı Oluştur' },
  simplifyLifeTitle: { fr: 'Simplifiez-vous la vie', nl: 'Maak uw leven makkelijker', tr: 'Hayatını Kolaylaştır' },
  simplifyLifeDesc: {
    fr: 'Confiez vos travaux à des experts certifiés. Simple, rapide et sécurisé.',
    nl: 'Laat uw klussen over aan gecertificeerde experts. Simpel, snel en veilig.',
    tr: 'Ev işlerinizi onaylı uzman ustalara emanet edin. Hızlı, komisyonsuz ve güvenilir.'
  },
  simplifyLifeBtn: { fr: 'Publier un projet', nl: 'Klus plaatsen', tr: 'Hemen Ücretsiz İlan Ver' },
  nearestTitle: { fr: 'Services les plus proches', nl: 'Diensten in de buurt', tr: 'En Yakın Hizmet Bölgeleri' },
  guaranteeTitle: { fr: 'Garantie CraftMatch', nl: 'CraftMatch Garantie', tr: 'CraftMatch Garantisi' },
  guaranteeDesc: {
    fr: 'Tous les professionnels sont vérifiés administrativement par notre équipe.',
    nl: 'Alle vakmannen worden administratief gecontroleerd door ons team.',
    tr: 'Platformumuzdaki tüm ustalar KBO/BTW denetiminden geçerek güvenliğiniz için onaylanır.'
  },
  appTitle: { fr: 'Hemen indir, işlerini hallet!', nl: 'Download de app!', tr: 'Hemen indir, işlerini hallet!' },
  appDesc: {
    fr: 'Bientôt disponible sur iOS et Android pour gérer vos chantiers.',
    nl: 'Binnenkort beschikbaar op iOS en Android om uw klussen te beheren.',
    tr: 'Çok yakında App Store ve Google Play mağazalarında mobil uygulamamızla yayındayız.'
  }
};

const locales = ['tr', 'fr', 'nl'];
const messagesDir = path.join(__dirname, 'src', 'i18n', 'messages');

fs.mkdirSync(messagesDir, { recursive: true });

locales.forEach(locale => {
  const dict = {};
  for (const [key, langs] of Object.entries(translations)) {
    dict[key] = langs[locale] || langs['tr'];
  }
  fs.writeFileSync(path.join(messagesDir, `${locale}.json`), JSON.stringify(dict, null, 2), 'utf-8');
});

console.log('Dictionaries generated.');
