"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Sun, Moon, Menu, X, ShieldCheck, ChevronDown } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useLanguage } from "@/components/language-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { AnalyticsManager } from "@/infrastructure/analytics";
import { PreorderSuccessModal } from "@/components/common/PreorderSuccessModal";
import { api } from "@/lib/api/client";
import { PreOrderResponse } from "@/lib/api/types";

const MODEL_OPTIONS = [
  "VinFast Klara S",
  "VinFast Feliz S",
  "VinFast Vento S",
  "VinFast VF 8",
  "VinFast VF 9",
];

const COLOR_OPTIONS = [
  { id: "white", label: "Trắng Ngọc Trai", hex: "#f8fafc" },
  { id: "red", label: "Đỏ Crimson", hex: "#dc2626" },
  { id: "blue", label: "Xanh Deep Ocean", hex: "#0284c7" },
  { id: "black", label: "Đen Jet Black", hex: "#111827" },
  { id: "green", label: "Xanh Lục Bảo", hex: "#059669" },
];

const GALLERY_IMAGES = [
  { src: "/section/gallery_1.jpg", alt: "Cốp xe Klara dung tích lớn" },
  { src: "/section/gallery_2.jpg", alt: "Phanh đĩa và bánh trước VinFast Klara" },
  { src: "/section/gallery_3.jpg", alt: "Đèn LED và đầu xe VinFast Klara" },
  { src: "/section/gallery_4.jpg", alt: "Logo Klara S mạ chrome bên sườn xe" },
];

export function UnifiedLandingPage() {
  const { theme, toggleTheme } = useTheme();
  const { lang, setLanguage, t } = useLanguage();
  const { isAuthenticated } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [selectedModel, setSelectedModel] = useState(MODEL_OPTIONS[0]);
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0].label);

  const [formData, setFormData] = useState({ phone: "", name: "", email: "", content: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdPreorderId, setCreatedPreorderId] = useState<string | undefined>(undefined);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);

  const navLinks = [
    { name: t("nav.about"), href: "#about" },
    { name: t("nav.features"), href: "#features" },
    { name: t("nav.specs"), href: "#specs" },
    { name: t("nav.colors"), href: "#colors" },
    { name: t("nav.faq"), href: "#faq" },
    { name: lang === "vi" ? "Tra cứu BH" : "Portal", href: "/portal" },
  ];

  const valueProps = [
    { title: t("colors.prop1.title"), desc: t("colors.prop1.desc") },
    { title: t("colors.prop2.title"), desc: t("colors.prop2.desc") },
    { title: t("colors.prop3.title"), desc: t("colors.prop3.desc") },
    { title: t("colors.prop4.title"), desc: t("colors.prop4.desc") },
  ];

  const specCards = [
    { title: t("specs.card1.title"), desc: t("specs.card1.desc"), bg: "bg-[#E2ECF1]" },
    { title: t("specs.card2.title"), desc: t("specs.card2.desc"), bg: "bg-[#FDFFED]" },
    { title: t("specs.card3.title"), desc: t("specs.card3.desc"), bg: "bg-[#F1E2EC]" },
    { title: t("specs.card4.title"), desc: t("specs.card4.desc"), bg: "bg-[#FFE6D8]" },
  ];

  const faqs = [1, 2, 3, 4, 5, 6].map((n) => ({
    num: String(n).padStart(2, "0"),
    question: t(`faq.q${n}`),
    answer: t(`faq.a${n}`),
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const res = await api.post<PreOrderResponse>(
        "/preorders",
        {
          fullName: formData.name.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          content: formData.content.trim(),
          scooterModel: selectedModel,
          color: selectedColor,
        },
        { skipAuth: true }
      );
      setCreatedPreorderId(res?.preorderId || res?.id);
      AnalyticsManager.getInstance().trackContactSubmit({
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
      });
      setIsSuccessOpen(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : lang === "vi"
          ? "Không thể gửi yêu cầu đặt cọc lúc này. Vui lòng thử lại."
          : "Unable to submit pre-order right now. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen theme-bg theme-text flex flex-col font-sans transition-colors duration-300 selection:bg-[#00a8ff] selection:text-white">
      {/* ─── Single Responsive Header ─── */}
      <header className="sticky top-0 z-50 transition-colors duration-300 theme-header">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between px-4 sm:px-8 lg:px-[56px] h-[64px] lg:h-[80px]">
          <Link href="/" className="flex items-center shrink-0">
            <Image
              src="/VinFast-logo-2026.webp"
              alt="VinFast Logo"
              width={193}
              height={48}
              style={{ filter: theme === "dark" ? "brightness(0) invert(1)" : "brightness(0)" }}
              className="h-7 lg:h-9 w-auto object-contain"
              sizes="160px"
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-8 text-[16px] font-semibold theme-text">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-[#00a8ff] transition-colors py-2 relative group"
              >
                {link.name}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#00a8ff] transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Chuyển đổi giao diện Sáng / Tối"
              suppressHydrationWarning
              className="p-2 rounded-full border border-slate-300 dark:border-slate-700 theme-text hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 lg:w-5 lg:h-5 text-amber-400" /> : <Moon className="w-4 h-4 lg:w-5 lg:h-5 text-slate-700" />}
            </button>

            <Link
              href={isAuthenticated ? "/dashboard" : "/login"}
              className="hidden sm:inline-flex text-xs lg:text-sm font-bold theme-text px-3.5 lg:px-4 py-2 rounded-full border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isAuthenticated ? "Dashboard" : lang === "vi" ? "Đăng nhập" : "Sign in"}
            </Link>

            <Link
              href="#preorder"
              onClick={() => AnalyticsManager.getInstance().trackPreorderClick("landing_header_cta")}
              className="bg-[#0077b6] hover:bg-[#025d8f] text-white font-extrabold text-xs lg:text-[15px] px-4 lg:px-6 py-2 lg:py-2.5 rounded-full transition-colors shadow-md"
            >
              {t("nav.preorder")}
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="lg:hidden p-2 rounded-xl border border-slate-300 dark:border-slate-700 theme-text cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121526] px-6 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5 text-sm font-semibold theme-text hover:text-[#00a8ff]"
              >
                {link.name}
              </Link>
            ))}
            <Link
              href={isAuthenticated ? "/dashboard" : "/login"}
              onClick={() => setMobileMenuOpen(false)}
              className="block pt-2 text-sm font-bold text-[#00a8ff]"
            >
              {isAuthenticated ? "Dashboard" : lang === "vi" ? "Đăng nhập" : "Sign in"}
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* ─── 1. Hero Section (Sole LCP Preload + fetchPriority="high", zero render delay) ─── */}
        <section id="about" className="relative w-full overflow-hidden bg-[#121526] scroll-mt-[64px] lg:scroll-mt-[80px]">
          <div className="relative w-full min-h-[calc(100vh-64px)] lg:min-h-[calc(100vh-80px)] flex items-center justify-center">
            <Image
              src="/section/Banner.png"
              alt="VinFast EV Background Banner"
              fill
              priority
              fetchPriority="high"
              sizes="100vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-black/45" />

            <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 lg:px-10 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="order-2 lg:order-1 lg:col-span-7 flex justify-center items-center">
                <div className="relative w-full max-w-[420px] lg:max-w-[820px] aspect-[4/3]">
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[70%] h-6 lg:h-8 bg-black/80 blur-xl lg:blur-2xl rounded-full pointer-events-none" />
                  <Image
                    src="/section/sec1.png"
                    alt="VinFast Klara Electric Scooter"
                    fill
                    loading="eager"
                    fetchPriority="high"
                    sizes="(max-width: 1024px) 92vw, 56vw"
                    className="object-contain relative z-10"
                  />
                </div>
              </div>

              <div className="order-1 lg:order-2 lg:col-span-5 text-center flex justify-center">
                <h1 className="text-4xl sm:text-[54px] lg:text-[64px] xl:text-[74px] font-extrabold text-white tracking-tight uppercase leading-[1.1] drop-shadow-xl">
                  {t("hero.title1")} <br />
                  {t("hero.title2")} <br />
                  {t("hero.title3")}
                </h1>
              </div>
            </div>
          </div>
        </section>

        {/* ─── 2. Features Section (below fold -> lazy) ─── */}
        <section id="features" className="relative scroll-mt-[80px] pt-16 pb-0 theme-bg overflow-hidden">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-8 mb-10 text-center">
            <h2 className="text-2xl sm:text-[36px] font-bold theme-text tracking-tight mb-3">{t("features.title")}</h2>
            <p className="theme-muted text-sm sm:text-[16px] max-w-2xl mx-auto leading-relaxed">{t("features.subtitle")}</p>
          </div>

          <div className="max-w-[1240px] mx-auto px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-3 space-y-4 lg:space-y-16">
                <div className="border-2 border-dashed border-[#00a8ff] rounded-2xl p-4 bg-white/90 dark:bg-[#1f1f1f]">
                  <p className="text-sm lg:text-[17px] font-semibold theme-text leading-snug">{t("features.f1")}</p>
                </div>
                <div className="border-2 border-dashed border-[#00a8ff] rounded-2xl p-4 bg-white/90 dark:bg-[#1f1f1f]">
                  <p className="text-sm lg:text-[17px] font-semibold theme-text leading-snug">{t("features.f2")}</p>
                </div>
              </div>

              <div className="lg:col-span-6 flex justify-center">
                <div className="relative w-full max-w-[560px] aspect-[4/3]">
                  <Image
                    src="/section/sec2.png"
                    alt="VinFast Klara Front Dashboard View"
                    fill
                    loading="lazy"
                    sizes="(max-width: 1024px) 95vw, 560px"
                    className="object-contain object-bottom drop-shadow-2xl"
                  />
                </div>
              </div>

              <div className="lg:col-span-3 space-y-4 lg:space-y-16">
                <div className="border-2 border-dashed border-[#00a8ff] rounded-2xl p-4 bg-white/90 dark:bg-[#1f1f1f]">
                  <p className="text-sm lg:text-[17px] font-semibold theme-text leading-snug">{t("features.f3")}</p>
                </div>
                <div className="border-2 border-dashed border-[#00a8ff] rounded-2xl p-4 bg-white/90 dark:bg-[#1f1f1f]">
                  <p className="text-sm lg:text-[17px] font-semibold theme-text leading-snug">{t("features.f4")}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full bg-[#0077b6] py-8 lg:py-10 px-4 mt-8">
            <div className="max-w-[1440px] mx-auto text-center">
              <h3 className="text-white text-xl sm:text-3xl lg:text-[36px] font-extrabold tracking-wider uppercase leading-tight">
                {t("features.banner")}
              </h3>
            </div>
          </div>
        </section>

        {/* ─── 3. Tech Specs ─── */}
        <section id="specs" className="scroll-mt-[80px] py-16 theme-bg">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 flex justify-center">
              <div className="relative w-full max-w-[680px] aspect-[4/3]">
                <Image
                  src="/section/sec3.png"
                  alt="VinFast Klara Rear View Performance & Range"
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 95vw, 680px"
                  className="object-contain drop-shadow-2xl"
                />
              </div>
            </div>
            <div className="lg:col-span-6 space-y-4">
              {specCards.map((card, i) => (
                <div key={i} className={`px-5 py-4 rounded-[15px] ${card.bg} border border-[#CDCDCD] shadow-sm`}>
                  <h3 className="text-base lg:text-[18px] font-bold text-slate-900 mb-1">{card.title}</h3>
                  <p className="text-sm lg:text-[16px] text-slate-800 leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── 4. Color & Model Selector (CSS gradient instead of duplicating Banner.png!) ─── */}
        <section id="colors" className="scroll-mt-[80px] theme-bg">
          <div className="relative w-full bg-gradient-to-b from-[#0b1120] via-[#0f172a] to-[#020617] pt-16 pb-36 lg:pb-48 px-6 lg:px-8 overflow-hidden">
            <div className="relative z-10 text-center max-w-4xl mx-auto space-y-3">
              <h2 className="text-3xl sm:text-[48px] lg:text-[58px] font-extrabold text-[#38bdf8] tracking-tight uppercase leading-none">
                {t("colors.headline")}
              </h2>
              <p className="text-sm lg:text-[16px] text-slate-200">{t("colors.subtitle")}</p>

              {/* Interactive Model & Color Swatches feeding directly into PreOrder */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
                {MODEL_OPTIONS.map((model) => (
                  <button
                    key={model}
                    type="button"
                    onClick={() => setSelectedModel(model)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                      selectedModel === model
                        ? "bg-[#00a8ff] text-white border-[#00a8ff]"
                        : "bg-white/10 text-slate-200 border-white/20 hover:bg-white/20"
                    }`}
                  >
                    {model}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedColor(c.label)}
                    title={c.label}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-all ${
                      selectedColor === c.label
                        ? "bg-white text-slate-900 border-white ring-2 ring-[#38bdf8]"
                        : "bg-slate-900/70 text-slate-200 border-slate-700 hover:border-slate-400"
                    }`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full border border-slate-400" style={{ backgroundColor: c.hex }} />
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="relative z-20 max-w-[1140px] mx-auto px-6 lg:px-8 -mt-28 lg:-mt-40">
            <div className="relative w-full max-w-[1020px] aspect-[21/9] mx-auto">
              <Image
                src="/section/sec4.png"
                alt="VinFast Lineup Colors"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 95vw, 1020px"
                className="object-contain drop-shadow-2xl"
              />
            </div>
          </div>

          <div className="max-w-[1140px] mx-auto pt-12 pb-20 px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            {valueProps.map((item, i) => (
              <div key={i} className="flex items-start gap-4">
                <ShieldCheck className="w-9 h-9 text-[#00a8ff] shrink-0 mt-1" strokeWidth={1.8} />
                <div className="space-y-1">
                  <h3 className="text-xl lg:text-[28px] font-bold theme-text leading-tight">{item.title}</h3>
                  <p className="text-sm theme-muted leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ─── 5. Gallery (unique images only!) ─── */}
        <section className="w-full bg-black overflow-hidden">
          <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-0.5 bg-slate-900">
            {GALLERY_IMAGES.map((img) => (
              <div key={img.src} className="relative aspect-[4/3] w-full overflow-hidden">
                <Image src={img.src} alt={img.alt} fill loading="lazy" sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover" />
              </div>
            ))}
          </div>
        </section>

        {/* ─── 6. FAQ (CSS gradient, no duplicate Banner.png!) ─── */}
        <section id="faq" className="scroll-mt-[80px] relative w-full bg-gradient-to-b from-[#0f172a] to-[#020617] py-16 lg:py-20 px-6 lg:px-8">
          <div className="max-w-[1140px] mx-auto space-y-10">
            <h2 className="text-2xl sm:text-[36px] font-bold text-white text-center">{t("faq.title")}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.num} className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full bg-white text-slate-900 rounded-[14px] px-5 py-4 flex items-center justify-between shadow-md cursor-pointer"
                    >
                      <span className="flex items-center gap-3 text-left pr-2">
                        <span className="text-base font-bold text-slate-900">{faq.num}</span>
                        <span className="text-sm lg:text-[15px] font-medium text-slate-900">{faq.question}</span>
                      </span>
                      <ChevronDown className={`w-5 h-5 text-slate-700 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    {isOpen && (
                      <div className="bg-slate-50 text-slate-800 rounded-[14px] p-4 mt-2 text-sm leading-relaxed border border-slate-200">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ─── 7. Pre-order Contact Section (receives selected model & color!) ─── */}
        <section id="contact" className="scroll-mt-[80px] w-full theme-bg">
          <div id="preorder" className="w-full grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
            <div className="lg:col-span-6 contact-form-bg p-8 sm:p-12 lg:p-16 flex flex-col justify-center">
              <div className="max-w-[460px] mx-auto w-full space-y-5">
                <h2 className="text-2xl lg:text-[36px] font-bold theme-text text-center">{t("contact.title")}</h2>
                <div className="rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800/50 px-4 py-2.5 text-xs font-semibold text-sky-800 dark:text-sky-200 text-center">
                  {lang === "vi" ? "Cấu hình đã chọn:" : "Selected:"} <strong>{selectedModel}</strong> — <strong>{selectedColor}</strong>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {errorMsg && (
                    <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm font-medium text-rose-600 dark:text-rose-300">
                      {errorMsg}
                    </div>
                  )}
                  <input type="tel" required placeholder={t("contact.phone")} value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full contact-input rounded-[8px] px-4 py-3 text-sm border outline-none focus:ring-2 focus:ring-[#00a8ff]" />
                  <input type="text" required placeholder={t("contact.name")} value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full contact-input rounded-[8px] px-4 py-3 text-sm border outline-none focus:ring-2 focus:ring-[#00a8ff]" />
                  <input type="email" required placeholder={t("contact.email")} value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full contact-input rounded-[8px] px-4 py-3 text-sm border outline-none focus:ring-2 focus:ring-[#00a8ff]" />
                  <textarea rows={3} placeholder={t("contact.content")} value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} className="w-full contact-input rounded-[8px] px-4 py-3 text-sm border outline-none focus:ring-2 focus:ring-[#00a8ff] resize-none" />
                  <button type="submit" disabled={isSubmitting} className="w-full bg-[#0077b6] hover:bg-[#025d8f] text-white font-extrabold text-base py-3.5 rounded-full uppercase tracking-wider cursor-pointer disabled:opacity-60">
                    {isSubmitting ? "..." : t("contact.submit")}
                  </button>
                  <p className="text-center text-xs theme-muted">{t("contact.subtext")}</p>
                </form>
              </div>
            </div>

            <div className="lg:col-span-6 contact-showcase-bg flex items-center justify-center p-8">
              <div className="relative w-full max-w-[540px] aspect-[4/3]">
                <Image src="/section/sec7.png" alt="VinFast Pre-order Showcase" fill loading="lazy" sizes="(max-width: 1024px) 90vw, 540px" className="object-contain" />
              </div>
            </div>
          </div>

          <PreorderSuccessModal
            isOpen={isSuccessOpen}
            onClose={() => {
              setIsSuccessOpen(false);
              setFormData({ phone: "", name: "", email: "", content: "" });
            }}
            customerData={{
              name: formData.name,
              email: formData.email,
              phone: formData.phone,
              preorderId: createdPreorderId,
              model: selectedModel,
              color: selectedColor,
            }}
          />
        </section>

        {/* ─── 8. Blog ─── */}
        <section id="blog" className="scroll-mt-[80px] py-16 theme-bg">
          <div className="max-w-[1240px] mx-auto px-6 lg:px-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <h2 className="text-2xl font-bold theme-text">{t("blog.header")}</h2>
              <Link href="#preorder" className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-[#00a8ff]">{t("blog.viewall")}</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-2 text-center md:border-r border-slate-200 dark:border-slate-800 md:pr-6">
                <span className="block text-[38px] font-extrabold text-[#00a8ff] leading-none">{t("blog.item1.day")}</span>
                <span className="text-xs theme-muted">{t("blog.item1.month")}</span>
              </div>
              <div className="md:col-span-7 space-y-2">
                <h3 className="text-lg font-bold theme-text">{t("blog.item1.title")}</h3>
                <p className="text-xs theme-muted">{t("blog.item1.meta")}</p>
                <p className="text-sm theme-muted leading-relaxed">{t("blog.item1.excerpt")}</p>
              </div>
              <div className="md:col-span-3">
                <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                  <Image src="/section/gallery_4.jpg" alt={t("blog.item1.title")} fill loading="lazy" sizes="(max-width: 768px) 95vw, 300px" className="object-cover" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ─── Single Responsive Footer ─── */}
      <footer className="relative w-full bg-[#121629] py-12 px-6 overflow-hidden border-t border-slate-800">
        <div className="absolute inset-0 z-0 opacity-20 mix-blend-screen pointer-events-none">
          <Image src="/section/world_map_2d.jpg" alt="2D World Map" fill loading="lazy" sizes="100vw" className="object-cover" />
        </div>
        <div className="relative z-10 max-w-[1240px] mx-auto text-center space-y-5">
          <Image src="/VinFast-logo-2026.webp" alt="VinFast Official Logo" width={160} height={40} className="h-9 w-auto mx-auto object-contain brightness-0 invert" />
          <h2 className="text-2xl lg:text-[32px] font-extrabold text-white uppercase">{t("footer.headline")}</h2>
          <p className="text-sm text-slate-300">{t("footer.address")}</p>
          <div className="flex items-center justify-center gap-6 text-sm">
            <button type="button" onClick={() => setLanguage("vi")} className={`cursor-pointer ${lang === "vi" ? "text-[#38bdf8] font-bold" : "text-slate-300 hover:text-white"}`}>{t("footer.lang_vi")}</button>
            <span className="text-slate-500">|</span>
            <button type="button" onClick={() => setLanguage("en")} className={`cursor-pointer ${lang === "en" ? "text-[#38bdf8] font-bold" : "text-slate-300 hover:text-white"}`}>{t("footer.lang_en")}</button>
          </div>
          <p className="text-xs text-slate-400">{t("footer.copyright")}</p>
        </div>
      </footer>
    </div>
  );
}
