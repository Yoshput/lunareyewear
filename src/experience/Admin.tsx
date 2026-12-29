import { useEffect, useState } from "react";
import type { Content } from "./content";
export default function Admin() {
  const [authenticated, setAuthenticated] = useState(false),
    [password, setPassword] = useState(""),
    [content, setContent] = useState<Content | null>(null),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch("/api/lunar/session")
      .then((r) => {
        if (r.ok) setAuthenticated(true);
      })
      .catch(() => setMessage("CMS belum terhubung."));
  }, []);
  useEffect(() => {
    if (authenticated)
      fetch("/api/lunar/content")
        .then((r) => r.json())
        .then(setContent)
        .catch(() => setMessage("Konten gagal dimuat."));
  }, [authenticated]);
  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await fetch("/api/lunar/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      setAuthenticated(true);
      setPassword("");
      setMessage("");
    } catch (e) {
      setMessage(String(e));
    } finally {
      setBusy(false);
    }
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await fetch("/api/lunar/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      setContent(data);
      setMessage(
        "Perubahan tersimpan. Halaman publik akan memakai konten ini saat dibuka kembali.",
      );
    } catch (e) {
      setMessage(String(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="cms">
      <header className="experience-nav">
        <a href="/">
          <img src="/brand/lunar-logo.png" alt="Lunar Eyewear" />
        </a>
        <a href="/" target="_blank">
          Lihat website ↗
        </a>
      </header>
      <h1>Kelola Lunar.</h1>
      <p>Konten website, frame try-on, dan photobooth.</p>
      {!authenticated ? (
        <form className="cms-login" onSubmit={login}>
          <label>
            Kata sandi admin
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <button className="button dark" disabled={busy}>
            Masuk
          </button>
        </form>
      ) : (
        content && (
          <form onSubmit={save}>
            <div className="cms-bar">
              <a href="#content">Konten website</a>
              <a href="#frames">Katalog frame</a>
              <a href="#features">Photobooth & try-on</a>
              <button
                type="button"
                onClick={async () => {
                  await fetch("/api/lunar/logout", { method: "POST" });
                  setAuthenticated(false);
                }}
              >
                Keluar
              </button>
            </div>
            <section id="content">
              <h2>Konten website</h2>
              <label>
                Judul / CTA feed
                <input
                  required
                  maxLength={120}
                  value={content.headline}
                  onChange={(e) =>
                    setContent({ ...content, headline: e.target.value })
                  }
                />
              </label>
              <label>
                Slogan
                <input
                  required
                  maxLength={180}
                  value={content.slogan}
                  onChange={(e) =>
                    setContent({ ...content, slogan: e.target.value })
                  }
                />
              </label>
              <label>
                Teks di belakang kacamata, satu per baris
                <textarea
                  value={content.words.join(String.fromCharCode(10))}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      words: e.target.value.split(String.fromCharCode(10)),
                    })
                  }
                />
              </label>
            </section>
            <section id="features">
              <h2>Photobooth & try-on</h2>
              <label className="cms-check">
                <input
                  type="checkbox"
                  checked={content.tryOn}
                  onChange={(e) =>
                    setContent({ ...content, tryOn: e.target.checked })
                  }
                />
                Tampilkan virtual try-on
              </label>
              <label className="cms-check">
                <input
                  type="checkbox"
                  checked={content.photobooth}
                  onChange={(e) =>
                    setContent({ ...content, photobooth: e.target.checked })
                  }
                />
                Tampilkan photobooth
              </label>
            </section>
            <section id="frames">
              <h2>Katalog frame</h2>
              <div className="cms-frames">
                {content.frames.map((f, i) => (
                  <div key={f.id}>
                    {f.file && <img src={"/glasses/" + f.file} alt={f.name} />}
                    <label>
                      Nama frame
                      <input
                        value={f.name}
                        maxLength={80}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            frames: content.frames.map((g, j) =>
                              i === j ? { ...g, name: e.target.value } : g,
                            ),
                          })
                        }
                      />
                    </label>
                    <label className="cms-check">
                      <input
                        type="checkbox"
                        checked={f.enabled}
                        onChange={(e) =>
                          setContent({
                            ...content,
                            frames: content.frames.map((g, j) =>
                              i === j ? { ...g, enabled: e.target.checked } : g,
                            ),
                          })
                        }
                      />
                      Aktif
                    </label>
                  </div>
                ))}
              </div>
            </section>
            <button className="button dark cms-save" disabled={busy}>
              {busy ? "Menyimpan…" : "Simpan perubahan"}
            </button>
          </form>
        )
      )}
      <p role="status">{message}</p>
    </div>
  );
}
