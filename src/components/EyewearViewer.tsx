import { useLanguage } from "../i18n/context";
import { images } from "../data";

const frames: Record<string, { src: string; name: string }> = {
  quiet: { src: images.optical, name: "The Orbit" },
  sculptural: { src: images.optical, name: "The Orbit" },
  electric: { src: images.classic, name: "The Studio" },
  editorial: { src: images.sun, name: "The Sol" },
  horizon: { src: images.classic, name: "The Studio" },
};

export default function EyewearViewer({ variant }: { variant: string }) {
  const { tr } = useLanguage();
  const frame = frames[variant] ?? frames.quiet;
  return (
    <div
      className={`eyewear-viewer eyewear-photo-viewer eyewear-photo-${variant}`}
    >
      <div className="eyewear-photo-shadow" aria-hidden="true" />
      <div className="eyewear-photo-parallax">
        <img
          className="eyewear-photo"
          src={frame.src}
          alt={`${frame.name} - ${tr("Eyewear frame")}`}
          draggable={false}
          decoding="async"
          fetchPriority="high"
        />
      </div>
    </div>
  );
}
