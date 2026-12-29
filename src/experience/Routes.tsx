import { lazy, Suspense } from "react";
import App from "../App";
import "./experience.css";
const Experience = lazy(() => import("./Experience"));
const Admin = lazy(() => import("./Admin"));
export default function Routes() {
  const path = location.pathname.replace(/\/$/, "") || "/";
  return (
    <Suspense fallback={<div className="experience">Memuat Lunar…</div>}>
      {path === "/admin" ? (
        <Admin />
      ) : path === "/try-on" ? (
        <Experience />
      ) : path === "/photobooth" ? (
        <Experience booth />
      ) : (
        <App />
      )}
    </Suspense>
  );
}
