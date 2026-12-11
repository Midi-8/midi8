"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * SmoothScroll - delega o scroll normal ao compositor nativo do browser
 * (resposta imediata a 60/120Hz sem lag nem inércia artificial pesada),
 * mantendo scroll suave em links de âncora internos (#secção) e reposição
 * instantânea no topo ao mudar de rota no App Router.
 */
export default function SmoothScroll() {
  const pathname = usePathname();

  // Repõe o scroll no topo ao navegar entre páginas sem âncora
  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [pathname]);

  // Scroll suave apenas ao clicar em links de âncora na mesma página (#id)
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>("a[href^='#']");
      if (!anchor) return;

      const hash = anchor.getAttribute("href");
      if (!hash || hash.length <= 1) return;

      const el = document.getElementById(hash.slice(1));
      if (!el) return;

      e.preventDefault();
      el.scrollIntoView({
        behavior: prefersReduced.matches ? "auto" : "smooth",
        block: "start",
      });
      window.history.pushState(null, "", hash);
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
