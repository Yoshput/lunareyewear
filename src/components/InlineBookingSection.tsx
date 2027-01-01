import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ArrowUpRight, Check, Calendar, Clock, ChevronDown } from "lucide-react";
import { useLanguage } from "../i18n/context";
import { whatsappUrl } from "../business";
import { WhatsAppIcon } from "./BrandIcons";

export default function InlineBookingSection() {
  const { tr, language } = useLanguage();
  const isEn = language === "en";
  const isLab = location.pathname === "/design-lab";
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [crewVisible, setCrewVisible] = useState(false);
  const crewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = crewRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setCrewVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCrewVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const [summary, setSummary] = useState({
    name: "",
    phone: "",
    date: "",
    time: "10:00",
    notes: "",
    queueCode: "",
  });

  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const name = String(d.get("name") || "").trim();
    const phone = String(d.get("phone") || "").trim();
    const date = String(d.get("date") || "");
    const time = String(d.get("time") || "");
    const notes = String(d.get("notes") || "").trim();

    if (isLab) {
      setSummary({ name, phone, date, time, notes, queueCode: "" });
      setDone(true);
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "antrian_booking",
          branch: "tegal",
          city: "Tegal",
          customerName: name,
          customerPhone: phone,
          bookingDate: date,
          bookingTime: time,
          notes: notes || undefined,
          source: "website",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        throw new Error(
          json.error ||
            (isEn
              ? "Failed to submit queue booking. Please try again."
              : "Gagal mengirim antrian. Silakan coba lagi."),
        );
      }
      setSummary({
        name,
        phone,
        date,
        time,
        notes,
        queueCode: String(json.queueCode || ""),
      });
      setDone(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? "Network error. Please try again."
            : "Terjadi kendala jaringan. Silakan coba lagi.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const waConfirmText = isEn
    ? `Hello Lunar Eyewear, I am ${summary.name} and I booked an eye check queue${summary.queueCode ? ` (${summary.queueCode})` : ""} for ${summary.date} at ${summary.time} WIB.`
    : `Halo Lunar Eyewear, saya ${summary.name} sudah mendaftar antrian cek mata${summary.queueCode ? ` dengan kode ${summary.queueCode}` : ""} untuk tanggal ${summary.date} jam ${summary.time} WIB.`;

  return (
    <section id="booking" className="inline-booking section">
      <div className="inline-booking-grid">
        <div className="inline-booking-copy">
          <div className="inline-booking-copy-top">
            <h2>
              {isEn ? "Book your eye check." : "Jadwalkan cek mata."}
            </h2>
            <p>
              {isEn
                ? "Short form, no long queue. Our optical team prepares your session right away."
                : "Isi data singkat tanpa antre lama. Tim optik langsung menyiapkan sesi pemeriksaanmu."}
            </p>
            <div className="inline-booking-perks">
              <div>
                <Calendar size={14} />
                <span>
                  {isEn
                    ? "Computerized refraction check"
                    : "Pemeriksaan refraksi komputerisasi"}
                </span>
              </div>
              <div>
                <Clock size={14} />
                <span>
                  {isEn
                    ? "Home Service also available"
                    : "Tersedia juga layanan Home Service"}
                </span>
              </div>
            </div>
            <a href="/home-service" className="button stroke-cta inline-hs-btn inline-hs-desktop">
              <span>
                {isEn
                  ? "Need an eye check at home? Home Service"
                  : "Butuh cek mata di rumah? Home Service"}
              </span>
              <ArrowUpRight size={15} />
            </a>
          </div>
          <div
            ref={crewRef}
            className={`inline-booking-crew${crewVisible ? " is-visible" : ""}`}
          >
            <img
              src="/images/atelier/lunar-crew-cutout.webp"
              alt={isEn ? "Lunar Eyewear optical team welcoming visitors" : "Tim optik Lunar Eyewear menyambut pengunjung"}
              width="760"
              height="1003"
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </div>
        </div>

        <div className="inline-booking-card">
          {done ? (
            <div className="booking-success">
              <span className="success-icon">
                <Check />
              </span>
              <h3>
                {tr("Terima kasih, ")}
                {summary.name}.
              </h3>
              {!isLab && summary.queueCode && (
                <div className="queue-ticket-badge">
                  <span>{isEn ? "QUEUE CODE" : "KODE ANTRIAN"}</span>
                  <strong>{summary.queueCode}</strong>
                </div>
              )}
              <p role="status">
                {isEn ? "Scheduled visit: " : "Jadwal kunjungan: "}
                {summary.date
                  ? new Date(summary.date + "T12:00:00").toLocaleDateString(
                      isEn ? "en-US" : "id-ID",
                      { dateStyle: "long" },
                    )
                  : "-"}{" "}
                · {summary.time} WIB
              </p>
              <a
                className="button whatsapp-button"
                href={whatsappUrl(waConfirmText)}
                target="_blank"
                rel="noreferrer"
              >
                <WhatsAppIcon size={18} />
                <span>{isEn ? "Confirm via WhatsApp CS" : "Konfirmasi via WhatsApp CS"}</span>
                <ArrowUpRight size={17} />
              </a>
              <button
                type="button"
                className="button stroke-cta"
                onClick={() => setDone(false)}
              >
                {isEn ? "Book another queue" : "Daftar antrian baru"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="booking-form inline-booking-form">
              {errorMsg && (
                <div className="booking-error-inline" role="alert">
                  {errorMsg}
                </div>
              )}
              <div className="inline-field-row">
                <label>
                  <span>{isEn ? "Full name *" : "Nama lengkap *"}</span>
                  <input
                    name="name"
                    required
                    placeholder={isEn ? "e.g. Nadia Putri" : "Contoh: Nadia Putri"}
                    autoComplete="name"
                  />
                </label>
                <label>
                  <span>{isEn ? "WhatsApp number *" : "Nomor WhatsApp *"}</span>
                  <input
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    required
                    placeholder="0812xxxxxxxx"
                    autoComplete="tel"
                  />
                </label>
              </div>
              <div className="inline-field-row inline-field-row-compact">
                <label>
                  <span>{isEn ? "Visit date *" : "Tanggal kunjungan *"}</span>
                  <input
                    name="date"
                    type="date"
                    required
                    min={minDate}
                    defaultValue={minDate}
                  />
                </label>
                <label>
                  <span>{isEn ? "Time slot *" : "Jam pilihan *"}</span>
                  <div className="inline-select-wrap">
                    <select name="time" defaultValue="10:00" required>
                      {[
                        "09:30",
                        "10:00",
                        "11:00",
                        "13:00",
                        "14:00",
                        "15:00",
                        "16:00",
                        "17:00",
                        "19:00",
                        "20:00",
                      ].map((slot) => (
                        <option key={slot} value={slot}>
                          {slot} WIB
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={15} className="inline-select-caret" aria-hidden="true" />
                  </div>
                </label>
              </div>
              <label>
                <span>
                  {isEn
                    ? "Notes / vision concerns (optional)"
                    : "Catatan / keluhan mata (opsional)"}
                </span>
                <input
                  name="notes"
                  placeholder={
                    isEn
                      ? "e.g. minus, astigmatism, or lenses"
                      : "Contoh: cek minus, silinder, lensa"
                  }
                />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="button hero-book-cta inline-submit-btn"
              >
                <span>
                  {submitting
                    ? isEn
                      ? "Saving queue..."
                      : "Menyimpan antrian..."
                    : isEn
                      ? "Book Eye Check Queue"
                      : "Daftar Antrian Cek Mata"}
                </span>
                <ArrowUpRight size={17} />
              </button>
              <a href="/home-service" className="inline-hs-mobile-link">
                <span>
                  {isEn
                    ? "Need Home Service instead?"
                    : "Butuh cek mata di rumah? Home Service"}
                </span>
                <ArrowUpRight size={14} />
              </a>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
