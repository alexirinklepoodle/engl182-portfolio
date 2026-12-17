import { useEffect, useState, type ReactNode } from "react";
import { contents } from "../data/archive";

type ShellProps = {
  children: ReactNode;
};

export function Shell({ children }: ShellProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-index-link]"));
    const pairs = links.flatMap((link) => {
      const id = link.getAttribute("href")?.replace(/^#/, "");
      const el = id ? document.getElementById(id) : null;
      return el ? [{ link, el }] : [];
    });
    if (pairs.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        pairs.forEach(({ link, el }) => {
          if (el === visible.target) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-12% 0px -58% 0px", threshold: [0.1, 0.25, 0.5] },
    );

    pairs.forEach(({ el }) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="shell">
      <aside id="archive-index" className={open ? "index-col is-open" : "index-col"}>
        <a className="seal" href="#top" onClick={close}>
          <span className="visually-hidden">Back to the title</span>
          <span aria-hidden="true">182</span>
        </a>
        <p className="index-kicker">University of Washington</p>
        <p className="index-title">
          <a href="#top" onClick={close}>
            Monsters in the Making
          </a>
        </p>
        <p className="index-course">Alexis Ma · ENGL 182 · Autumn 2026</p>
        <nav className="index-nav" aria-label="Archive sections">
          {contents.map((item) => (
            <a key={item.id} href={`#${item.id}`} data-index-link onClick={close}>
              <span className="numeral">{item.numeral}</span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>
      </aside>
      <div className="main-col">
        <header className="mobile-bar">
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="archive-index"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : "Contents"}
          </button>
          <a href="#top">Monsters in the Making</a>
        </header>
        {open ? (
          <button type="button" className="scrim" aria-label="Close the contents" onClick={close} />
        ) : null}
        {children}
      </div>
    </div>
  );
}
