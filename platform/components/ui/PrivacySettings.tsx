"use client";

export default function PrivacySettings() {
  return <button type="button" className="underline font-bold text-isy-green-deep" onClick={() => window.dispatchEvent(new Event("isy:preferences"))}>Ubah pilihan cookie</button>;
}
