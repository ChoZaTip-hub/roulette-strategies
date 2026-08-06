import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { SITE_CONTACT_EMAIL } from "@shared/schema";
import { Mail, MessageSquare, Loader2, Share2 } from "lucide-react";
import { SocialMediaIconLinks } from "@/components/social-media-links";

const CONTACTS_I18N: Record<
  string,
  {
    title: string;
    subtitle: string;
    name: string;
    email: string;
    phone: string;
    question: string;
    questionPlaceholder: string;
    send: string;
    success: string;
    sendFailed: string;
    socialNetworksTitle: string;
  }
> = {
  en: {
    title: "Contacts",
    subtitle: "Send us a message and we'll get back to you.",
    socialNetworksTitle: "Our social networks",
    name: "Name",
    email: "Email",
    phone: "Phone",
    question: "Message",
    questionPlaceholder: "Your question",
    send: "Send",
    success: "Thank you! We'll contact you soon.",
    sendFailed: "Could not send. Please try again or email us directly.",
  },
  ru: {
    title: "Контакты",
    subtitle: "Напишите нам, и мы ответим.",
    socialNetworksTitle: "Наши социальные сети",
    name: "Имя",
    email: "Email",
    phone: "Телефон",
    question: "Сообщение",
    questionPlaceholder: "Ваш вопрос",
    send: "Отправить",
    success: "Спасибо! Мы свяжемся с вами в ближайшее время.",
    sendFailed: "Не удалось отправить. Попробуйте позже или напишите на почту.",
  },
  es: {
    title: "Contacto",
    subtitle: "Envíanos un mensaje y te responderemos.",
    socialNetworksTitle: "Nuestras redes sociales",
    name: "Nombre",
    email: "Correo",
    phone: "Teléfono",
    question: "Mensaje",
    questionPlaceholder: "Tu pregunta",
    send: "Enviar",
    success: "¡Gracias! Te contactaremos pronto.",
    sendFailed: "No se pudo enviar. Inténtalo de nuevo o escríbenos por correo.",
  },
  fr: {
    title: "Contact",
    subtitle: "Envoyez-nous un message et nous vous répondrons.",
    socialNetworksTitle: "Nos réseaux sociaux",
    name: "Nom",
    email: "Email",
    phone: "Téléphone",
    question: "Message",
    questionPlaceholder: "Votre question",
    send: "Envoyer",
    success: "Merci ! Nous vous contacterons bientôt.",
    sendFailed: "Envoi impossible. Réessayez ou écrivez-nous par e-mail.",
  },
  de: {
    title: "Kontakt",
    subtitle: "Senden Sie uns eine Nachricht.",
    socialNetworksTitle: "Unsere sozialen Netzwerke",
    name: "Name",
    email: "E-Mail",
    phone: "Telefon",
    question: "Nachricht",
    questionPlaceholder: "Ihre Frage",
    send: "Senden",
    success: "Danke! Wir melden uns bald.",
    sendFailed: "Senden fehlgeschlagen. Bitte erneut versuchen oder uns per E-Mail schreiben.",
  },
  pt: {
    title: "Contactos",
    subtitle: "Envie-nos uma mensagem e responderemos.",
    socialNetworksTitle: "As nossas redes sociais",
    name: "Nome",
    email: "Email",
    phone: "Telefone",
    question: "Mensagem",
    questionPlaceholder: "A sua pergunta",
    send: "Enviar",
    success: "Obrigado! Entraremos em contacto em breve.",
    sendFailed: "Não foi possível enviar. Tente novamente ou envie um e-mail.",
  },
  zh: {
    title: "联系我们",
    subtitle: "给我们留言，我们会尽快回复。",
    socialNetworksTitle: "我们的社交媒体",
    name: "姓名",
    email: "邮箱",
    phone: "电话",
    question: "留言",
    questionPlaceholder: "您的问题",
    send: "发送",
    success: "谢谢！我们会尽快与您联系。",
    sendFailed: "发送失败，请重试或直接发送邮件。",
  },
  id: {
    title: "Kontak",
    subtitle: "Kirim pesan kepada kami, kami akan menghubungi Anda.",
    socialNetworksTitle: "Media sosial kami",
    name: "Nama",
    email: "Email",
    phone: "Telepon",
    question: "Pesan",
    questionPlaceholder: "Pertanyaan Anda",
    send: "Kirim",
    success: "Terima kasih! Kami akan segera menghubungi Anda.",
    sendFailed: "Tidak dapat mengirim. Coba lagi atau kirim email langsung.",
  },
  tr: {
    title: "İletişim",
    subtitle: "Bize mesaj gönderin, en kısa sürede yanıtlayalım.",
    socialNetworksTitle: "Sosyal medya hesaplarımız",
    name: "Ad",
    email: "E-posta",
    phone: "Telefon",
    question: "Mesaj",
    questionPlaceholder: "Sorunuz",
    send: "Gönder",
    success: "Teşekkürler! Yakında size ulaşacağız.",
    sendFailed: "Gönderilemedi. Tekrar deneyin veya doğrudan e-posta gönderin.",
  },
  th: {
    title: "ติดต่อ",
    subtitle: "ส่งข้อความถึงเรา เราจะตอบกลับโดยเร็ว",
    socialNetworksTitle: "โซเชียลมีเดียของเรา",
    name: "ชื่อ",
    email: "อีเมล",
    phone: "โทรศัพท์",
    question: "ข้อความ",
    questionPlaceholder: "คำถามของคุณ",
    send: "ส่ง",
    success: "ขอบคุณ! เราจะติดต่อกลับเร็วๆ นี้",
    sendFailed: "ส่งไม่สำเร็จ ลองอีกครั้งหรือส่งอีเมลโดยตรง",
  },
  vi: {
    title: "Liên hệ",
    subtitle: "Gửi tin nhắn cho chúng tôi, chúng tôi sẽ phản hồi sớm.",
    socialNetworksTitle: "Mạng xã hội của chúng tôi",
    name: "Tên",
    email: "Email",
    phone: "Điện thoại",
    question: "Tin nhắn",
    questionPlaceholder: "Câu hỏi của bạn",
    send: "Gửi",
    success: "Cảm ơn! Chúng tôi sẽ liên hệ sớm.",
    sendFailed: "Không gửi được. Thử lại hoặc gửi email trực tiếp.",
  },
  km: {
    title: "ទំនាក់ទំនង",
    subtitle: "ផ្ញើសារមកយើង យើងនឹងឆ្លើយតបឆាប់ៗ។",
    socialNetworksTitle: "បណ្តាញសង្គមរបស់យើង",
    name: "ឈ្មោះ",
    email: "អ៊ីមែល",
    phone: "ទូរស័ព្ទ",
    question: "សារ",
    questionPlaceholder: "សំណួររបស់អ្នក",
    send: "ផ្ញើ",
    success: "សូមអរគុណ! យើងនឹងទាក់ទងឆាប់ៗ។",
    sendFailed: "មិនអាចផ្ញើបានទេ។ សូមព្យាយាមម្តងទៀត ឬផ្ញើអ៊ីមែលដោយផ្ទាល់។",
  },
  ms: {
    title: "Hubungi",
    subtitle: "Hantar mesej kepada kami dan kami akan membalas.",
    socialNetworksTitle: "Rangkaian sosial kami",
    name: "Nama",
    email: "E-mel",
    phone: "Telefon",
    question: "Mesej",
    questionPlaceholder: "Soalan anda",
    send: "Hantar",
    success: "Terima kasih! Kami akan menghubungi anda tidak lama lagi.",
    sendFailed: "Tidak dapat dihantar. Cuba lagi atau e-mel kami terus.",
  },
  tl: {
    title: "Makipag-ugnayan",
    subtitle: "Magpadala ng mensahe sa amin at tutugon kami.",
    socialNetworksTitle: "Aming mga social network",
    name: "Pangalan",
    email: "Email",
    phone: "Telepono",
    question: "Mensahe",
    questionPlaceholder: "Iyong tanong",
    send: "Ipadala",
    success: "Salamat! Makikipag-ugnayan kami sa lalong madaling panahon.",
    sendFailed: "Hindi maipadala. Subukang muli o mag-email nang direkta.",
  },
  ar: {
    title: "جهات الاتصال",
    subtitle: "أرسل لنا رسالة وسنرد عليك.",
    socialNetworksTitle: "شبكاتنا الاجتماعية",
    name: "الاسم",
    email: "البريد الإلكتروني",
    phone: "الهاتف",
    question: "الرسالة",
    questionPlaceholder: "سؤالك",
    send: "إرسال",
    success: "شكرًا! سنتواصل معك قريبًا.",
    sendFailed: "تعذّر الإرسال. حاول مرة أخرى أو راسلنا مباشرة.",
  },
};

export default function ContactsPage() {
  const { language } = useI18n();
  const { toast } = useToast();
  const t = CONTACTS_I18N[language] ?? CONTACTS_I18N.en;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [question, setQuestion] = useState("");
  const [sent, setSent] = useState(false);

  const sendMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/contact", {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: question.trim(),
      });
      return res.json();
    },
    onSuccess: () => setSent(true),
    onError: (error: Error) => {
      toast({
        title: t.sendFailed,
        description: error.message || t.sendFailed,
        variant: "destructive",
      });
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    sendMutation.mutate();
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="inline-flex items-center gap-2 text-2xl sm:text-3xl font-display font-bold tracking-tight mb-2">
          <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-amber-500/80" aria-hidden />
          <span className="text-white">{t.title}</span>
        </h1>
        <p className="font-description text-muted-foreground text-sm">
          {t.subtitle}
        </p>
      </div>

      <Card className="casino-border-glow">
        <CardContent className="p-6 sm:p-8">
          {sent ? (
            <p className="font-description text-center text-muted-foreground py-8">
              {t.success}
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="contact-name">{t.name}</Label>
                <Input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.name}
                  required
                  className="font-description"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-email">{t.email}</Label>
                <Input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="font-description"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-phone">{t.phone}</Label>
                <Input
                  id="contact-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+7 999 123-45-67"
                  className="font-description"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-question">{t.question}</Label>
                <Textarea
                  id="contact-question"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={t.questionPlaceholder}
                  rows={4}
                  required
                  className="font-description resize-y min-h-[100px]"
                />
              </div>
              <Button
                type="submit"
                className="w-full mt-4"
                size="lg"
                disabled={sendMutation.isPending}
              >
                {sendMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="mr-2 h-4 w-4" />
                )}
                {t.send}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      <section className="mt-10 pt-10 border-t border-border/40 text-center" aria-labelledby="contacts-social-heading">
        <h2
          id="contacts-social-heading"
          className="inline-flex items-center justify-center gap-2 text-lg sm:text-xl font-display font-semibold tracking-wide mb-5"
        >
          <Share2 className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-amber-500/85" aria-hidden />
          <span className="text-white">{t.socialNetworksTitle}</span>
        </h2>
        <SocialMediaIconLinks size="lg" />
      </section>
    </div>
  );
}
