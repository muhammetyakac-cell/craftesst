import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string
  subject: string
  html: string
}) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("RESEND_API_KEY is not defined. Email send skipped.")
    return { success: false, error: "Missing API Key" }
  }

  try {
    const data = await resend.emails.send({
      from: 'craftmatch.be <onboarding@resend.dev>',
      to,
      subject,
      html,
    })

    return { success: true, data }
  } catch (error: any) {
    console.error("Resend email failed:", error)
    return { success: false, error: error.message }
  }
}

export async function sendProfessionalApprovedEmail(email: string, name: string) {
  const subject = "Tebrikler! Usta Profiliniz Onaylandı 🎉"
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 8px;">
      <h2 style="color: #2563eb;">Merhaba ${name},</h2>
      <p style="font-size: 16px; line-height: 1.5; color: #374151;">
        craftmatch.be platformundaki usta başvurunuz incelenmiş ve <strong>onaylanmıştır!</strong>
      </p>
      <div style="background-color: #f3f4f6; padding: 15px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0; font-size: 15px; color: #1f2937;">
          🎁 Hesabınıza ilk ilan tekliflerinizde kullanabilmeniz için <strong>3 adet hediye token</strong> tanımlanmıştır.
        </p>
      </div>
      <p style="font-size: 16px; line-height: 1.5; color: #374151;">
        Hemen paneline giriş yaparak Brüksel'deki açık iş taleplerini inceleyebilir ve teklif vermeye başlayabilirsin.
      </p>
      <div style="margin: 30px 0; text-align: center;">
        <a href="https://craftmatch.be/tr/feed" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
          İş Akışını İncele
        </a>
      </div>
      <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
      <p style="font-size: 12px; color: #9ca3af; text-align: center;">
        craftmatch.be — Brüksel'in Güvenilir Ustaları
      </p>
    </div>
  `
  return sendEmail({ to: email, subject, html })
}

export async function sendNewProposalEmail(email: string, jobTitle: string, proName: string, price: number) {
  const subject = "İlanınıza Yeni Bir Teklif Geldi! ✉️"
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 8px;">
      <h2 style="color: #2563eb;">Merhaba,</h2>
      <p style="font-size: 16px; line-height: 1.5; color: #374151;">
        "<strong>${jobTitle}</strong>" ilanınız için <strong>${proName}</strong> usta tarafından yeni bir teklif gönderildi.
      </p>
      <div style="background-color: #eff6ff; border: 1px solid #bfdbfe; padding: 15px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 0; font-size: 16px; color: #1e3a8a; font-weight: bold;">
          Fiyat Teklifi: €${price}
        </p>
      </div>
      <p style="font-size: 16px; line-height: 1.5; color: #374151;">
        Teklif detaylarını okumak, ustanın profiline göz atmak ve teklifi onaylamak için hemen taleplerim panelini ziyaret edin.
      </p>
      <div style="margin: 30px 0; text-align: center;">
        <a href="https://craftmatch.be/tr/jobs" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
          Teklifleri Görüntüle
        </a>
      </div>
      <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
      <p style="font-size: 12px; color: #9ca3af; text-align: center;">
        craftmatch.be — Brüksel'in Güvenilir Ustaları
      </p>
    </div>
  `
  return sendEmail({ to: email, subject, html })
}

export async function sendProposalAcceptedEmail({
  email,
  jobTitle,
  customerName,
  customerPhone,
  customerEmail,
}: {
  email: string
  jobTitle: string
  customerName: string
  customerPhone: string
  customerEmail: string
}) {
  const subject = "Tebrikler! Teklifiniz Kabul Edildi 🤝"
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 8px;">
      <h2 style="color: #10b981;">Tebrikler!</h2>
      <p style="font-size: 16px; line-height: 1.5; color: #374151;">
        "<strong>${jobTitle}</strong>" ilanı için verdiğiniz teklif, müşteri tarafından <strong>kabul edilmiştir!</strong>
      </p>
      <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; padding: 15px; border-radius: 6px; margin: 20px 0; font-size: 15px;">
        <h4 style="margin: 0 0 10px 0; color: #065f46;">Müşteri İletişim Bilgileri:</h4>
        <p style="margin: 5px 0; color: #1f2937;">👤 <strong>Ad Soyad:</strong> ${customerName}</p>
        <p style="margin: 5px 0; color: #1f2937;">📞 <strong>Telefon:</strong> <a href="tel:${customerPhone}" style="color: #2563eb;">${customerPhone}</a></p>
        <p style="margin: 5px 0; color: #1f2937;">✉️ <strong>E-posta:</strong> <a href="mailto:${customerEmail}" style="color: #2563eb;">${customerEmail}</a></p>
      </div>
      <p style="font-size: 16px; line-height: 1.5; color: #374151;">
        Müşteriyle doğrudan iletişime geçerek iş planlamasını yapabilirsiniz.
      </p>
      <div style="margin: 30px 0; text-align: center;">
        <a href="https://craftmatch.be/tr/proposals" style="background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
          Tekliflerimi Yönet
        </a>
      </div>
      <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
      <p style="font-size: 12px; color: #9ca3af; text-align: center;">
        craftmatch.be — Brüksel'in Güvenilir Ustaları
      </p>
    </div>
  `
  return sendEmail({ to: email, subject, html })
}

export async function sendUnansweredJobReminderEmail(
  email: string, 
  jobTitle: string, 
  proposalsCount: number, 
  locale: string = 'tr'
) {
  const subject = locale === 'tr' ? "Ustalar Teklif Verdi! İlanınızı İnceleyin 🤝" : "Pros have submitted proposals! Review your request 🤝";
  
  const title = locale === 'tr' ? "Ustalar Seni Bekliyor!" : "Professionals are waiting for you!";
  const body = locale === 'tr' 
    ? `"${jobTitle}" ilanınız için ustalardan <strong>${proposalsCount} yeni teklif</strong> geldi. Müşterilerimizin teklifleri 48 saat içinde incelemesi önerilir.`
    : `You received <strong>${proposalsCount} new proposals</strong> for your job "${jobTitle}". We recommend reviewing them within 48 hours.`;
  
  const cta = locale === 'tr' ? "Teklifleri İncele" : "Review Proposals";
  
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 8px;">
      <h2 style="color: #2563eb;">${title}</h2>
      <p style="font-size: 16px; line-height: 1.5; color: #374151;">
        ${body}
      </p>
      <div style="margin: 30px 0; text-align: center;">
        <a href="https://craftmatch.be/${locale}/jobs" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
          ${cta}
        </a>
      </div>
      <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
      <p style="font-size: 12px; color: #9ca3af; text-align: center;">
        craftmatch.be — Brüksel'in Güvenilir Ustaları
      </p>
    </div>
  `
  return sendEmail({ to: email, subject, html })
}

export async function sendDocReminderEmail(
  email: string, 
  proName: string, 
  locale: string = 'tr'
) {
  const subject = locale === 'tr' ? "KBO/BTW Belgelerinizi Yüklemeyi Unutmayın! 📋" : "Don't forget to upload your KBO/BTW documents! 📋";
  
  const title = locale === 'tr' ? `Merhaba ${proName},` : `Hello ${proName},`;
  const body = locale === 'tr'
    ? "Kayıt işleminizin tamamlanması ve usta profilinizin onaylanabilmesi için KBO/BTW numaralarınızı profil ayarlarınızdan tamamlamanız gerekmektedir. Profiliniz onaylandığında <strong>3 hediye token</strong> kazanacaksınız!"
    : "To complete your registration and approve your professional profile, you need to provide your KBO/BTW information in your profile settings. Once approved, you will receive <strong>3 gift tokens</strong>!";
    
  const cta = locale === 'tr' ? "Profilimi Tamamla" : "Complete My Profile";
  
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 8px;">
      <h2 style="color: #2563eb;">${title}</h2>
      <p style="font-size: 16px; line-height: 1.5; color: #374151;">
        ${body}
      </p>
      <div style="margin: 30px 0; text-align: center;">
        <a href="https://craftmatch.be/${locale}/settings" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
          ${cta}
        </a>
      </div>
      <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
      <p style="font-size: 12px; color: #9ca3af; text-align: center;">
        craftmatch.be — Brüksel'in Güvenilir Ustaları
      </p>
    </div>
  `
  return sendEmail({ to: email, subject, html })
}

