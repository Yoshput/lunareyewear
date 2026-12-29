import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import SiteFooter from "@/components/ui/SiteFooter";

export const metadata: Metadata = {
  title: "Syarat dan Ketentuan",
  description:
    "Syarat dan ketentuan resmi layanan periksa mata, pembuatan kacamata custom, garansi lensa, dan transaksi di Lunar Eyewear.",
  alternates: {
    canonical: "https://lunareyewear.com/syarat-ketentuan",
  },
};

export default function SyaratKetentuanPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#212529] font-sans antialiased">
      {/* ── Top Bar Header ────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3.5">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/brand/lunar-logo.png"
              alt="Lunar Eyewear"
              width={100}
              height={38}
              className="h-7 w-auto object-contain"
              priority
            />
            <span className="hidden sm:inline-block border-l border-slate-200 pl-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Syarat dan Ketentuan Layanan
            </span>
          </Link>
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#dce4ee] bg-white px-4 py-2 font-inter text-xs font-semibold text-[#0b1b35] shadow-[0_2px_8px_rgba(11,27,53,0.04)] transition-all hover:border-[#1769ff] hover:text-[#1769ff] active:scale-[0.97]"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            <span>Beranda</span>
          </a>
        </div>
      </header>

      {/* ── Main Document Container (Wrapped in Clean Paper Layout) ────── */}
      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-12">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-12 shadow-xs space-y-10">
          {/* Header Title Section */}
          <div className="border-b border-slate-200 pb-6 space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-md bg-emerald-50 border border-emerald-200/70 px-2.5 py-1 text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
              Dokumen Resmi &bull; Ketentuan Transaksi
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900">
              Syarat dan Ketentuan
            </h1>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
              <p>Lunar Eyewear Tegal</p>
              <p>Terakhir diperbarui: 18 Agustus 2026</p>
            </div>
          </div>

          {/* Quick Summary Box */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Ringkasan Layanan dan Transaksi
            </h3>
            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
              Lunar Eyewear menyediakan layanan periksa mata gratis, perakitan kacamata faset presisi mesin CNC, dan penjualan softlens resmi. Seluruh pesanan lensa kustom dan produk diproses dengan standar mutu ketat demi menjamin kejernihan serta kenyamanan penglihatan Anda.
            </p>
          </div>

          {/* Detailed Clauses */}
          <div className="space-y-8 text-xs sm:text-[13.5px] text-slate-700 leading-relaxed">
            {/* Clause 1 */}
            <section className="space-y-2.5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                1. Ketentuan Umum dan Penerimaan Layanan
              </h2>
              <p>
                Syarat dan Ketentuan ini merupakan perjanjian hukum antara Anda (&ldquo;Pelanggan&rdquo;) dan Lunar Eyewear (&ldquo;kami&rdquo;). Dokumen ini mengatur penggunaan situs web <strong>lunareyewear.com</strong>, reservasi periksa mata digital, pemesanan kacamata melalui WhatsApp resmi, serta transaksi di seluruh gerai cabang fisik kami.
              </p>
              <p>
                Dengan mengakses situs atau melakukan transaksi pemesanan, Anda menyetujui seluruh ketentuan yang tercantum dalam dokumen ini.
              </p>
            </section>

            {/* Clause 2 */}
            <section className="space-y-2.5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                2. Layanan Pemeriksaan Mata dan Konsultasi Refraksi
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-slate-600">
                <li>
                  <strong>Cek Mata Gratis:</strong> Pemeriksaan mata menggunakan perangkat <em>Autorefractor</em> digital komputerisasi dan uji kenyamanan <em>Trial Lens Set</em> disediakan tanpa dipungut biaya di seluruh cabang resmi Lunar Eyewear.
                </li>
                <li>
                  <strong>Akurasi Pengukuran:</strong> Pengukuran refraksi dilakukan oleh staf refraksionis berpengalaman untuk menentukan koreksi miopia (minus), astigmatisme (silinder), dan presbiopia (plus). Layanan ini berfokus pada kebutuhan optik korektif; untuk keluhan patologis medis mata, kami menyarankan konsultasi lanjutan dengan dokter spesialis mata.
                </li>
                <li>
                  <strong>Reservasi Daring:</strong> Formulir pemesanan jadwal di situs web berfungsi sebagai permohonan antrean dan akan dikonfirmasi ketersediaan slotnya oleh tim cabang melalui WhatsApp.
                </li>
              </ul>
            </section>

            {/* Clause 3 */}
            <section className="space-y-2.5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                3. Pemesanan Frame, Lensa Kustom, dan Softlens
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-slate-600">
                <li>
                  <strong>Lensa Pesanan Khusus (Custom):</strong> Setiap lensa dipotong secara individual mengikuti bentuk frame dan parameter Pupil Distance (PD) pelanggan. Pesanan lensa kustom yang telah masuk proses faset tidak dapat dibatalkan secara sepihak.
                </li>
                <li>
                  <strong>Katalog Produk:</strong> Kami berupaya menampilkan spesifikasi dimensi frame (lebar lensa, lebar jembatan hidung, panjang gagang) dan warna seakurat mungkin. Perbedaan minor dapat terjadi akibat kalibrasi layar monitor perangkat Anda.
                </li>
                <li>
                  <strong>Koleksi Softlens:</strong> Pelanggan bertanggung jawab memastikan ukuran minus, kadar air, dan masa pakai produk softlens yang dipilih sesuai dengan rekomendasi penggunaan harian.
                </li>
              </ul>
            </section>

            {/* Clause 4 */}
            <section className="space-y-2.5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                4. Garansi Kenyamanan Adaptasi dan Presisi Faset
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-slate-600">
                <li>
                  <strong>Garansi Adaptasi Resep:</strong> Kami memberikan jaminan adaptasi resep kacamata baru dalam periode masa penyesuaian sejak kacamata diterima, apabila pelanggan mengalami ketidaknyamanan visual setelah pemeriksaan refraksi di gerai kami.
                </li>
                <li>
                  <strong>Kualitas Faset Mesin Otomatis:</strong> Seluruh lensa difaset menggunakan mesin potong otomatis CNC untuk memastikan ketepatan sumbu silinder (axis) dan posisi fokus pupil (optis).
                </li>
                <li>
                  <strong>Batasan Garansi:</strong> Garansi tidak berlaku untuk kerusakan akibat kelalaian fisik pengguna, seperti lensa tergores akibat gesekan kasar, frame patah karena tertindih/benturan keras, atau terkena paparan zat kimia agresif.
                </li>
              </ul>
            </section>

            {/* Clause 5 */}
            <section className="space-y-2.5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                5. Transaksi Pembayaran dan Kanal Toko Resmi
              </h2>
              <p>
                Untuk keamanan bertransaksi, Lunar Eyewear hanya menerima pembayaran melalui:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-slate-600">
                <li>Kasir gerai resmi Lunar Eyewear Tegal (Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kota Tegal).</li>
                <li>Nomor WhatsApp Customer Service Resmi (+62 852-5868-7315).</li>
                <li>Instagram Resmi: <strong>@lunareyewear.co</strong></li>
              </ul>
            </section>

            {/* Clause 6 */}
            <section className="space-y-2.5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                6. Hak Kekayaan Intelektual
              </h2>
              <p>
                Merek dagang &ldquo;Lunar Eyewear&rdquo;, logo, grafis antarmuka, aset foto katalog orisinal, serta sistem AR Virtual Try-On dilindungi oleh undang-undang hak kekayaan intelektual Republik Indonesia. Dilarang memanfaatkan aset visual atau merek dagang kami untuk kepentingan komersial tanpa persetujuan tertulis resmi.
              </p>
            </section>

            {/* Clause 7 */}
            <section className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                7. Layanan Bantuan dan Konsultasi Pelanggan
              </h2>
              <p className="text-slate-600">
                Untuk pertanyaan mengenai layanan, klaim garansi, atau pelacakan pesanan, silakan menghubungi tim layanan pelanggan kami:
              </p>
              <div className="pt-1.5 space-y-1 text-xs text-slate-700">
                <p><strong>Layanan Pelanggan Lunar Eyewear</strong></p>
                <p>WhatsApp: +62 852-5868-7315</p>
                <p>Instagram: @lunareyewear.co</p>
                <p>Lokasi Toko: Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kota Tegal</p>
              </div>
            </section>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
