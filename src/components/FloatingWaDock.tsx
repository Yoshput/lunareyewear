import { WhatsAppIcon } from "./BrandIcons";
import { whatsappUrl } from "../business";

export default function FloatingWaDock() {
  const href = whatsappUrl(
    "Halo Lunar Eyewear, saya ingin berkonsultasi tentang kacamata / cek mata.",
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="lunar-wa-dock"
      aria-label="Hubungi Kami via WhatsApp"
    >
      <span className="lunar-wa-dock-icon">
        <WhatsAppIcon size={24} />
      </span>
      <span className="lunar-wa-dock-label">Hubungi Kami</span>
    </a>
  );
}
