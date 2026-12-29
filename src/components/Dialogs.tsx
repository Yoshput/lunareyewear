import { business, whatsappUrl } from "../business";
import { WhatsAppIcon } from "./BrandIcons";
import { useLanguage } from "../i18n/context";
import { useEffect, useRef, useState } from "react";
import type { ReactNode, FormEvent } from "react";
import { X, ArrowUpRight, Check, Glasses, Camera } from "lucide-react";
import type { Product } from "../data";
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const { tr } = useLanguage();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const last = document.activeElement as HTMLElement;
    ref.current?.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
      last?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-inner">
        <button
          className="modal-close icon-button"
          aria-label={tr("Close dialog")}
          onClick={onClose}
        >
          <X size={20} />
        </button>

        <h2 id="modal-title">{tr(title)}</h2>
        {children}
      </div>
    </dialog>
  );
}
export function ProductDetail({
  product,
  onClose,
  onBook,
}: {
  product: Product;
  onClose: () => void;
  onBook: () => void;
}) {
  const { tr } = useLanguage();
  return (
    <Modal title={product.name} onClose={onClose}>
      <img
        className="detail-image"
        src={product.image}
        alt={tr(product.shape) + " " + tr("demo frame")}
      />

      <p>{tr(product.detail)}</p>
      <p className="demo-note">
        {tr(
          "Concept product only. Reference photography is not a confirmed Lunar product. Price, fit, materials and availability have not been set. ",
        )}
      </p>
      <button className="button dark" onClick={onBook}>
        {tr("Try the visit experience ")}
        <ArrowUpRight size={17} />
      </button>
    </Modal>
  );
}
export function BookingDemo({ onClose }: { onClose: () => void }) {
  const { tr, language } = useLanguage();
  const isLab = location.pathname === "/design-lab";
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [summary, setSummary] = useState({
    name: "",
    phone: "",
    date: "",
    time: "",
    notes: "",
    queueCode: "",
  });
  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  async function submit(e: FormEvent<HTMLFormElement>) {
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
            (language === "id"
              ? "Gagal mengirim antrian. Silakan coba lagi."
              : "Failed to submit queue booking. Please try again."),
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
          : language === "id"
            ? "Terjadi kendala jaringan. Silakan coba lagi."
            : "Network error. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const waConfirmText =
    language === "id"
      ? `Halo Lunar Eyewear Tegal, saya ${summary.name} sudah mendaftar antrian cek mata${summary.queueCode ? ` dengan kode ${summary.queueCode}` : ""} untuk tanggal ${summary.date} jam ${summary.time} WIB.`
      : `Hello Lunar Eyewear Tegal, I am ${summary.name} and I booked an eye check queue${summary.queueCode ? ` (${summary.queueCode})` : ""} for ${summary.date} at ${summary.time} WIB.`;

  return (
    <Modal
      title={
        isLab
          ? tr(done ? "A clearer day, imagined." : "Make room for clarity.")
          : done
            ? language === "id"
              ? "Antrian cek mata tercatat."
              : "Eye check queue registered."
            : language === "id"
              ? "Antri Cek Mata - Lunar Tegal"
              : "Eye Check Queue - Lunar Tegal"
      }
      onClose={onClose}
    >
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
              <span>{language === "id" ? "KODE ANTRIAN" : "QUEUE CODE"}</span>
              <strong>{summary.queueCode}</strong>
            </div>
          )}
          <p role="status">
            {isLab
              ? tr("Simulasi kunjungan:")
              : language === "id"
                ? "Jadwal kunjungan:"
                : "Scheduled visit:"}{" "}
            {new Date(summary.date + "T12:00:00").toLocaleDateString(
              language === "id" ? "id-ID" : "en-GB",
              {
                dateStyle: "long",
              },
            )}
            , {summary.time} {tr("WIB. ")}
          </p>
          {isLab ? (
            <p>
              <strong>{tr("Ini bukan reservasi.")}</strong>
              {tr(
                "Tidak ada data yang dikirim atau janji yang dibuat. Jadwal di atas hanya contoh. ",
              )}
            </p>
          ) : (
            <>
              <p>
                {language === "id"
                  ? "Data antrian kamu sudah masuk ke sistem Admin Lunar Eyewear Tegal. Tunjukkan kode antrian di atas saat tiba di Ruko Langon Square No.2, Slerok, Kota Tegal."
                  : "Your queue entry has been recorded in Lunar Eyewear Tegal's system. Show the queue code above when arriving at Ruko Langon Square No.2, Slerok, Tegal."}
              </p>
              <a
                className="button whatsapp-button"
                href={whatsappUrl(waConfirmText)}
                target="_blank"
                rel="noreferrer"
              >
                <WhatsAppIcon size={18} />
                {language === "id"
                  ? "Konfirmasi via WhatsApp CS"
                  : "Confirm via WhatsApp"}
                <ArrowUpRight size={17} />
              </a>
            </>
          )}
          <button className="button dark" onClick={onClose}>
            {tr("Back to exploring ")}
          </button>
        </div>
      ) : (
        <>
          <p>
            {isLab
              ? tr("Jelajahi contoh alur pemesanan pemeriksaan mata.")
              : language === "id"
                ? "Daftar antrian periksa mata di Lunar Eyewear Tegal. Data otomatis masuk ke sistem antrian toko."
                : "Register for an eye check queue at Lunar Eyewear Tegal. Entries are sent directly to our store desk."}
          </p>
          {isLab && (
            <div className="demo-callout">
              {tr(
                "Demo only · No real appointment is created. Use a sample name; your entries stay in this dialog. ",
              )}
            </div>
          )}
          {errorMsg && (
            <div className="booking-error" role="alert">
              {errorMsg}
            </div>
          )}
          <form onSubmit={submit} className="booking-form">
            <label>
              {isLab
                ? tr("Nama untuk demo ")
                : language === "id"
                  ? "Nama lengkap"
                  : "Full name"}
              <input
                name="name"
                autoComplete={isLab ? "off" : "name"}
                required
                pattern=".*\S.*"
                maxLength={60}
                placeholder={isLab ? tr("Contoh: Alex") : "Nama lengkap kamu"}
              />
            </label>
            {!isLab && (
              <label>
                {language === "id" ? "Nomor WhatsApp" : "WhatsApp number"}
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  pattern="[0-9+\-\s]{8,20}"
                  maxLength={20}
                  placeholder="Contoh: 0852xxxxxxxx"
                />
              </label>
            )}
            <div className="form-row">
              <label>
                {tr("Tanggal pilihan ")}
                <input
                  type="date"
                  name="date"
                  min={minDate}
                  defaultValue={!isLab ? minDate : undefined}
                  required
                />
              </label>
              <label>
                {isLab
                  ? tr("Waktu contoh ")
                  : language === "id"
                    ? "Jam kunjungan"
                    : "Preferred time"}
                <select name="time" required defaultValue="">
                  <option value="" disabled>
                    {tr("Pilih waktu ")}
                  </option>
                  <option>10:00</option>
                  <option>11:30</option>
                  <option>13:00</option>
                  <option>15:00</option>
                  <option>16:00</option>
                  <option>18:30</option>
                </select>
              </label>
            </div>
            {!isLab && (
              <label>
                {language === "id"
                  ? "Catatan (opsional)"
                  : "Notes (optional)"}
                <input
                  name="notes"
                  maxLength={140}
                  placeholder={
                    language === "id"
                      ? "Contoh: Cek minus/silinder atau ganti lensa"
                      : "Example: Eye check or lens replacement"
                  }
                />
              </label>
            )}
            <p className="demo-note">
              {isLab
                ? tr(
                    "Pilihan waktu bukan jam operasional atau ketersediaan resmi Lunar. ",
                  )
                : language === "id"
                  ? "Konfirmasi jam buka terbaru dengan CS Lunar Tegal (+62 852-5868-7315) bila diperlukan."
                  : "Please confirm latest store hours with Lunar Tegal CS (+62 852-5868-7315) if needed."}
            </p>
            <button type="submit" className="button dark" disabled={submitting}>
              {submitting
                ? language === "id"
                  ? "Mengirim antrian..."
                  : "Submitting..."
                : isLab
                  ? tr("Preview demo booking ")
                  : language === "id"
                    ? "Daftar Antrian Cek Mata"
                    : "Submit Queue Booking"}
              <ArrowUpRight size={17} />
            </button>
          </form>
        </>
      )}
    </Modal>
  );
}
export function Contact({ onClose }: { onClose: () => void }) {
  const { tr } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const message = tr(
    "Halo Lunar Eyewear, saya ingin mengetahui koleksi frame dan informasi pemeriksaan mata.",
  );
  return (
    <Modal title={tr("A conversation starts here.")} onClose={onClose}>
      <div className="contact-brand">
        <WhatsAppIcon size={32} />
        <div>
          <strong>{tr("Lunar Customer Care")}</strong>
          <p>{business.phone}</p>
        </div>
      </div>
      <p>
        {tr(
          "Talk to our team about frames, eye checks, or your visit to Lunar Tegal. ",
        )}
      </p>
      <div className="demo-callout">{message}</div>
      <a
        className="button whatsapp-button"
        href={whatsappUrl(message)}
        target="_blank"
        rel="noreferrer"
      >
        <WhatsAppIcon size={19} />
        {tr("Chat with Lunar")}
        <ArrowUpRight size={17} />
      </a>
      <button
        className="button dark"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(message);
            setCopied(true);
            setCopyError(false);
          } catch {
            setCopied(false);
            setCopyError(true);
          }
        }}
      >
        {tr(copied ? "Message copied" : "Copy WhatsApp message")}{" "}
        {copied ? <Check size={17} /> : <WhatsAppIcon size={17} />}
      </button>
      <p role="status">
        {tr(
          copied
            ? "Message copied. You can send it to Lunar on WhatsApp."
            : copyError
              ? "Penyalinan otomatis tidak tersedia. Pilih dan salin pesan di atas secara manual."
              : "",
        )}
      </p>
      <a
        className="text-button"
        href="https://www.instagram.com/lunareyewear.co/"
        target="_blank"
        rel="noreferrer"
      >
        {tr("Visit @lunareyewear.co ")}
        <ArrowUpRight size={17} />
      </a>
    </Modal>
  );
}
export function StudioChooser({ onClose }: { onClose: () => void }) {
  const { language } = useLanguage();
  return (
    <Modal
      title={
        language === "id"
          ? "Pilih Pengalaman Lunar"
          : "Choose Your Lunar Studio"
      }
      onClose={onClose}
    >
      <p>
        {language === "id"
          ? "Mau mencoba frame langsung di wajahmu atau berfoto di Lunar Photobooth? Pilih studio interaktif di bawah ini."
          : "Try frames live on your face or take editorial photo strips in Lunar Photobooth."}
      </p>
      <div className="studio-chooser-grid">
        <a href="/try-on" className="studio-chooser-card" onClick={onClose}>
          <span className="studio-chooser-icon">
            <Glasses size={22} />
          </span>
          <div className="studio-chooser-copy">
            <span className="studio-chooser-tag">01 / AR TRY-ON</span>
            <h3>Virtual Try-On</h3>
            <p>
              {language === "id"
                ? "Coba berbagai frame Lunar secara real-time di wajahmu langsung lewat kamera."
                : "Try Lunar eyewear frames live on your face through your camera."}
            </p>
          </div>
          <span className="studio-chooser-cta">
            {language === "id" ? "Buka Virtual Try-On" : "Open Virtual Try-On"}
            <ArrowUpRight size={15} />
          </span>
        </a>

        <a href="/photobooth" className="studio-chooser-card" onClick={onClose}>
          <span className="studio-chooser-icon">
            <Camera size={22} />
          </span>
          <div className="studio-chooser-copy">
            <span className="studio-chooser-tag">02 / STUDIO FOTO</span>
            <h3>Lunar Photobooth</h3>
            <p>
              {language === "id"
                ? "Ambil foto strip estetik khas Lunar Eyewear Tegal dan langsung unduh hasilnya."
                : "Capture editorial photo strips with Lunar Eyewear frames and save them."}
            </p>
          </div>
          <span className="studio-chooser-cta">
            {language === "id" ? "Buka Photobooth" : "Open Photobooth"}
            <ArrowUpRight size={15} />
          </span>
        </a>
      </div>
    </Modal>
  );
}
