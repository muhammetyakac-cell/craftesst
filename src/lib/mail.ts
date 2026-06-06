import { Resend } from 'resend'

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://craftmatch.be'

function getResendClient() {
  if (!process.env.RESEND_API_KEY) return null
  return new Resend(process.env.RESEND_API_KEY)
}

function escapeHtml(unsafe: string | null | undefined): string {
  if (!unsafe) return ''
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
}

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string
  subject: string
  html: string
}) {
  const resend = getResendClient()
  if (!resend) {
    console.warn("RESEND_API_KEY is not defined. Email send skipped.")
    return { success: false, error: "Missing API Key" }
  }

  try {
    const data = await resend.emails.send({
      from: 'craftmatch.be <noreply@craftmatch.be>',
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
  const safeName = escapeHtml(name)
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 8px;">
      <h2 style="color: #2563eb;">Merhaba ${safeName},</h2>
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
        <a href="${baseUrl}/tr/feed" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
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
  const safeJobTitle = escapeHtml(jobTitle)
  const safeProName = escapeHtml(proName)
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 8px;">
      <h2 style="color: #2563eb;">Merhaba,</h2>
      <p style="font-size: 16px; line-height: 1.5; color: #374151;">
        "<strong>${safeJobTitle}</strong>" ilanınız için <strong>${safeProName}</strong> usta tarafından yeni bir teklif gönderildi.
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
        <a href="${baseUrl}/tr/jobs" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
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
  const safeJobTitle = escapeHtml(jobTitle)
  const safeCustomerName = escapeHtml(customerName)
  const safeCustomerPhone = escapeHtml(customerPhone)
  const safeCustomerEmail = escapeHtml(customerEmail)
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 8px;">
      <h2 style="color: #10b981;">Tebrikler!</h2>
      <p style="font-size: 16px; line-height: 1.5; color: #374151;">
        "<strong>${safeJobTitle}</strong>" ilanı için verdiğiniz teklif, müşteri tarafından <strong>kabul edilmiştir!</strong>
      </p>
      <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; padding: 15px; border-radius: 6px; margin: 20px 0; font-size: 15px;">
        <h4 style="margin: 0 0 10px 0; color: #065f46;">Müşteri İletişim Bilgileri:</h4>
        <p style="margin: 5px 0; color: #1f2937;">👤 <strong>Ad Soyad:</strong> ${safeCustomerName}</p>
        <p style="margin: 5px 0; color: #1f2937;">📞 <strong>Telefon:</strong> <a href="tel:${safeCustomerPhone}" style="color: #2563eb;">${safeCustomerPhone}</a></p>
        <p style="margin: 5px 0; color: #1f2937;">✉️ <strong>E-posta:</strong> <a href="mailto:${safeCustomerEmail}" style="color: #2563eb;">${safeCustomerEmail}</a></p>
      </div>
      <p style="font-size: 16px; line-height: 1.5; color: #374151;">
        Müşteriyle doğrudan iletişime geçerek iş planlamasını yapabilirsiniz.
      </p>
      <div style="margin: 30px 0; text-align: center;">
        <a href="${baseUrl}/tr/proposals" style="background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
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
  const safeJobTitle = escapeHtml(jobTitle)
  const body = locale === 'tr' 
    ? `"${safeJobTitle}" ilanınız için ustalardan <strong>${proposalsCount} yeni teklif</strong> geldi. Müşterilerimizin teklifleri 48 saat içinde incelemesi önerilir.`
    : `You received <strong>${proposalsCount} new proposals</strong> for your job "${safeJobTitle}". We recommend reviewing them within 48 hours.`;
  
  const cta = locale === 'tr' ? "Teklifleri İncele" : "Review Proposals";
  
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 8px;">
      <h2 style="color: #2563eb;">${title}</h2>
      <p style="font-size: 16px; line-height: 1.5; color: #374151;">
        ${body}
      </p>
      <div style="margin: 30px 0; text-align: center;">
        <a href="${baseUrl}/${locale}/jobs" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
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

export async function sendWeeklyDigestEmail(
  email: string,
  proName: string,
  newJobs: { title: string; city: string; budget: number | null }[],
  locale: string = 'tr'
) {
  const subject = locale === 'tr'
    ? `Haftalık Özet — ${newJobs.length} Yeni İş Fırsatı 📋`
    : `Weekly Digest — ${newJobs.length} New Job Opportunities 📋`

  const safeProName = escapeHtml(proName)
  const title = locale === 'tr'
    ? `Merhaba ${safeProName},`
    : `Hello ${safeProName},`

  const intro = locale === 'tr'
    ? `Geçtiğimiz hafta craftmatch.be'de ${newJobs.length} yeni iş ilanı yayınlandı. İşte sana özel fırsatlar:`
    : `${newJobs.length} new job requests were posted on craftmatch.be this week. Here are your opportunities:`

  const jobsHtml = newJobs.map((job, i) => `
    <tr>
      <td style="padding: 10px 15px; border-bottom: 1px solid #f0f0f0;">
        <span style="font-weight: 600; color: #1f2937;">${i + 1}.</span>
      </td>
      <td style="padding: 10px 15px; border-bottom: 1px solid #f0f0f0;">
        <span style="font-weight: 600; color: #1f2937;">${escapeHtml(job.title)}</span>
        ${job.city ? `<br/><span style="font-size: 13px; color: #6b7280;">📍 ${escapeHtml(job.city)}</span>` : ''}
      </td>
      <td style="padding: 10px 15px; border-bottom: 1px solid #f0f0f0; text-align: right;">
        ${job.budget ? `<span style="font-weight: 600; color: #059669;">€${job.budget}</span>` : '<span style="color: #9ca3af;">—</span>'}
      </td>
    </tr>
  `).join('')

  const cta = locale === 'tr' ? 'İş Akışını İncele' : 'View Job Feed'
  const footerText = locale === 'tr'
    ? 'craftmatch.be — Brükselin Güvenilir Ustaları'
    : 'craftmatch.be — Brussels Trusted Professionals'

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 8px;">
      <h2 style="color: #2563eb; margin-top: 0;">${title}</h2>
      <p style="font-size: 16px; line-height: 1.5; color: #374151;">${intro}</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background-color: #f9fafb;">
            <th style="padding: 10px 15px; text-align: left; font-size: 13px; color: #6b7280; text-transform: uppercase;">#</th>
            <th style="padding: 10px 15px; text-align: left; font-size: 13px; color: #6b7280; text-transform: uppercase;">İş / Konum</th>
            <th style="padding: 10px 15px; text-align: right; font-size: 13px; color: #6b7280; text-transform: uppercase;">Bütçe</th>
          </tr>
        </thead>
        <tbody>
          ${jobsHtml}
        </tbody>
      </table>
      <div style="margin: 30px 0; text-align: center;">
        <a href="${baseUrl}/${locale}/feed" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
          ${cta}
        </a>
      </div>
      <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
      <p style="font-size: 12px; color: #9ca3af; text-align: center;">
        ${footerText}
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
  
  const safeProName = escapeHtml(proName)
  const title = locale === 'tr' ? `Merhaba ${safeProName},` : `Hello ${safeProName},`;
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
        <a href="${baseUrl}/${locale}/settings" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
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
