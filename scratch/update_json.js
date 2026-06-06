const fs = require('fs');
const path = require('path');

const locales = ['tr', 'en', 'fr', 'nl'];
const keysToAdd = {
  tr: {
    categoriesDesc: "Belçika'da bu hafta en çok talep gören ev işleri ve bakım hizmetleri.",
    howItWorksDesc: "craftmatch.be ile dilediğiniz ustayı bulmak işte bu kadar basit.",
    guaranteeBtn: "Detaylı Bilgi"
  },
  en: {
    categoriesDesc: "The most requested home repair and maintenance services in Belgium this week.",
    howItWorksDesc: "Finding the professional you need is this simple with craftmatch.be.",
    guaranteeBtn: "More Details"
  },
  fr: {
    categoriesDesc: "Les services de réparation et d'entretien les plus demandés en Belgique cette semaine.",
    howItWorksDesc: "Trouver le professionnel qu'il vous faut est aussi simple avec craftmatch.be.",
    guaranteeBtn: "Plus de détails"
  },
  nl: {
    categoriesDesc: "De meest gevraagde diensten voor woningonderhoud in België deze week.",
    howItWorksDesc: "De juiste vakman vinden is zó eenvoudig met craftmatch.be.",
    guaranteeBtn: "Meer details"
  }
};

locales.forEach(loc => {
  const filePath = path.join(process.cwd(), 'src', 'i18n', 'messages', `${loc}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  data.categoriesDesc = keysToAdd[loc].categoriesDesc;
  data.howItWorksDesc = keysToAdd[loc].howItWorksDesc;
  data.guaranteeBtn = keysToAdd[loc].guaranteeBtn;
  
  // also verify "common.skip_to_content" exists, if not add it
  if (!data.common) data.common = {};
  if (!data.common.skip_to_content) {
    const skipToContent = {
      tr: "İçeriğe atla",
      en: "Skip to content",
      fr: "Passer au contenu",
      nl: "Overslaan naar inhoud"
    };
    data.common.skip_to_content = skipToContent[loc];
  }
  
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
});

console.log('JSON files updated');
