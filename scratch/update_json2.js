const fs = require('fs');
const path = require('path');

const locales = ['tr', 'en', 'fr', 'nl'];
const keysToAdd = {
  tr: {
    settings: {
      portfolioGallery: "Referans Fotoğrafları / Portfolyo Galeri",
      portfolioMovedTitle: "Portfolyo Yönetimi Taşındı",
      portfolioMovedDesc: "Artık çalışmalarınızı daha detaylı (açıklamalı) bir şekilde yükleyebilir ve yönetebilirsiniz.",
      verificationVault: "Belge Doğrulama Merkezi (Verification Vault)",
      verificationDesc: "Güvenilir usta rozeti almak için ticari belgelerinizi veya kimliğinizi yükleyin. Yüklediğiniz belgeler tamamen gizli tutulur ve yalnızca yöneticiler tarafından görülebilir.",
      docIdentity: "Kimlik / Pasaport",
      docInsurance: "Sigorta Poliçesi",
      docOther: "Belgesi",
      statusPending: "İnceleniyor",
      statusApproved: "Onaylandı",
      statusRejected: "Reddedildi",
      docUploaded: "Belge sisteme yüklendi.",
      uploadNewDoc: "Yeni Dosya Yükle",
      uploading: "Yükleniyor...",
      chooseAndUpload: "Dosya Seç ve Yükle",
      saveChanges: "Değişiklikleri Kaydet"
    },
    search: {
      redirecting: "Yönlendiriliyorsunuz, lütfen bekleyin...",
      loading: "Yükleniyor..."
    },
    chat: {
      chatOpen: "Sohbet Açık",
      loadingMessages: "Mesajlar yükleniyor...",
      noMessages: "Henüz mesaj yok.",
      startChat: "Sohbete başlamak için aşağıdan mesaj gönderin."
    },
    auth: {
      allRightsReserved: "Tüm hakları saklıdır."
    },
    notifications: {
      markAllRead: "Tümünü Okundu İşaretle",
      noUnread: "Okunmamış bildiriminiz yok.",
      markAsRead: "Okundu olarak işaretle"
    },
    proposals: {
      withdrawBtn: "Geri Çek",
      withdrawTitle: "Teklifi Geri Çek",
      withdrawConfirm: "Bu teklifi geri çekmek istediğine emin misin? İşlem geri alınamaz. İstersen daha sonra tekrar teklif gönderebilirsin.",
      cancel: "İptal",
      withdrawing: "Çekiliyor...",
      yesWithdraw: "Evet, Geri Çek"
    },
    theme: {
      toggle: "Temayı Değiştir"
    }
  },
  en: {
    settings: {
      portfolioGallery: "Reference Photos / Portfolio Gallery",
      portfolioMovedTitle: "Portfolio Management Moved",
      portfolioMovedDesc: "You can now upload and manage your work in more detail (with descriptions).",
      verificationVault: "Document Verification Vault",
      verificationDesc: "Upload your commercial documents or ID to get a trusted professional badge. Uploaded documents are kept completely confidential and can only be seen by administrators.",
      docIdentity: "ID / Passport",
      docInsurance: "Insurance Policy",
      docOther: "Document",
      statusPending: "Pending",
      statusApproved: "Approved",
      statusRejected: "Rejected",
      docUploaded: "Document uploaded to system.",
      uploadNewDoc: "Upload New File",
      uploading: "Uploading...",
      chooseAndUpload: "Choose and Upload File",
      saveChanges: "Save Changes"
    },
    search: {
      redirecting: "Redirecting, please wait...",
      loading: "Loading..."
    },
    chat: {
      chatOpen: "Chat Open",
      loadingMessages: "Loading messages...",
      noMessages: "No messages yet.",
      startChat: "Send a message below to start chatting."
    },
    auth: {
      allRightsReserved: "All rights reserved."
    },
    notifications: {
      markAllRead: "Mark All Read",
      noUnread: "No unread notifications.",
      markAsRead: "Mark as read"
    },
    proposals: {
      withdrawBtn: "Withdraw",
      withdrawTitle: "Withdraw Proposal",
      withdrawConfirm: "Are you sure you want to withdraw this proposal? This action cannot be undone. You can send a proposal again later if you want.",
      cancel: "Cancel",
      withdrawing: "Withdrawing...",
      yesWithdraw: "Yes, Withdraw"
    },
    theme: {
      toggle: "Toggle Theme"
    }
  },
  fr: {
    settings: {
      portfolioGallery: "Photos de référence / Galerie de portfolio",
      portfolioMovedTitle: "Gestion du portfolio déplacée",
      portfolioMovedDesc: "Vous pouvez désormais télécharger et gérer votre travail de manière plus détaillée (avec descriptions).",
      verificationVault: "Centre de vérification des documents",
      verificationDesc: "Téléchargez vos documents commerciaux ou votre pièce d'identité pour obtenir un badge de professionnel de confiance. Les documents téléchargés sont strictement confidentiels.",
      docIdentity: "Carte d'identité / Passeport",
      docInsurance: "Police d'assurance",
      docOther: "Document",
      statusPending: "En attente",
      statusApproved: "Approuvé",
      statusRejected: "Rejeté",
      docUploaded: "Document téléchargé dans le système.",
      uploadNewDoc: "Télécharger un nouveau fichier",
      uploading: "Téléchargement...",
      chooseAndUpload: "Choisir et télécharger le fichier",
      saveChanges: "Enregistrer les modifications"
    },
    search: {
      redirecting: "Redirection en cours, veuillez patienter...",
      loading: "Chargement..."
    },
    chat: {
      chatOpen: "Chat ouvert",
      loadingMessages: "Chargement des messages...",
      noMessages: "Aucun message pour le moment.",
      startChat: "Envoyez un message ci-dessous pour démarrer le chat."
    },
    auth: {
      allRightsReserved: "Tous droits réservés."
    },
    notifications: {
      markAllRead: "Tout marquer comme lu",
      noUnread: "Aucune notification non lue.",
      markAsRead: "Marquer comme lu"
    },
    proposals: {
      withdrawBtn: "Retirer",
      withdrawTitle: "Retirer la proposition",
      withdrawConfirm: "Êtes-vous sûr de vouloir retirer cette proposition ? Cette action est irréversible. Vous pourrez envoyer une autre proposition plus tard.",
      cancel: "Annuler",
      withdrawing: "Retrait...",
      yesWithdraw: "Oui, retirer"
    },
    theme: {
      toggle: "Changer de thème"
    }
  },
  nl: {
    settings: {
      portfolioGallery: "Referentiefoto's / Portfoliogalerij",
      portfolioMovedTitle: "Portfoliobeheer verplaatst",
      portfolioMovedDesc: "U kunt nu uw werk in meer detail (met beschrijvingen) uploaden en beheren.",
      verificationVault: "Documentverificatiecentrum",
      verificationDesc: "Upload uw commerciële documenten of identiteitsbewijs om een vertrouwde vakman-badge te krijgen. Geüploade documenten worden strikt vertrouwelijk behandeld.",
      docIdentity: "Identiteitskaart / Paspoort",
      docInsurance: "Verzekeringspolis",
      docOther: "Document",
      statusPending: "In afwachting",
      statusApproved: "Goedgekeurd",
      statusRejected: "Afgewezen",
      docUploaded: "Document geüpload naar het systeem.",
      uploadNewDoc: "Nieuw bestand uploaden",
      uploading: "Uploaden...",
      chooseAndUpload: "Kies en upload bestand",
      saveChanges: "Wijzigingen opslaan"
    },
    search: {
      redirecting: "Doorverwijzen, even geduld...",
      loading: "Laden..."
    },
    chat: {
      chatOpen: "Chat open",
      loadingMessages: "Berichten laden...",
      noMessages: "Nog geen berichten.",
      startChat: "Stuur hieronder een bericht om de chat te starten."
    },
    auth: {
      allRightsReserved: "Alle rechten voorbehouden."
    },
    notifications: {
      markAllRead: "Alles als gelezen markeren",
      noUnread: "Geen ongelezen meldingen.",
      markAsRead: "Markeren als gelezen"
    },
    proposals: {
      withdrawBtn: "Intrekken",
      withdrawTitle: "Voorstel intrekken",
      withdrawConfirm: "Weet u zeker dat u dit voorstel wilt intrekken? Deze actie kan niet ongedaan worden gemaakt. U kunt later desgewenst opnieuw een voorstel sturen.",
      cancel: "Annuleren",
      withdrawing: "Intrekken...",
      yesWithdraw: "Ja, intrekken"
    },
    theme: {
      toggle: "Thema wisselen"
    }
  }
};

locales.forEach(loc => {
  const filePath = path.join(process.cwd(), 'src', 'i18n', 'messages', `${loc}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  // Merge keys
  data.settings = { ...data.settings, ...keysToAdd[loc].settings };
  data.search = { ...data.search, ...keysToAdd[loc].search };
  data.chat = { ...data.chat, ...keysToAdd[loc].chat };
  data.auth = { ...data.auth, ...keysToAdd[loc].auth };
  data.notifications = { ...data.notifications, ...keysToAdd[loc].notifications };
  data.proposals = { ...data.proposals, ...keysToAdd[loc].proposals };
  data.theme = { ...data.theme, ...keysToAdd[loc].theme };
  
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
});

console.log('JSON files updated with remaining translations');
