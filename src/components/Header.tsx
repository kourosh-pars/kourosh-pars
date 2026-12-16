"use client";

import { useEffect, useState } from "react";
import { BrandEmblem } from "@/components/BrandEmblem";
import { NAV_LINKS } from "@/lib/site";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#home");

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((link) => link.href.replace("#", ""));

    const update = () => {
      setScrolled(window.scrollY > 24);
      const marker = window.scrollY + 160;
      let current = sectionIds[0];
      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (element && element.offsetTop <= marker) {
          current = id;
        }
      }
      setActive(`#${current}`);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("is-locked", open);
    return () => document.body.classList.remove("is-locked");
  }, [open]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 980) setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <header
        className={`site-header ${scrolled ? "is-scrolled" : ""} ${
          open ? "is-menu-open" : ""
        }`}
      >
        <div className="container site-header__inner">
          <a
            className="brand"
            href="#home"
            aria-label="کوروش پارس — صفحه اصلی"
            onClick={() => setOpen(false)}
          >
            <BrandEmblem className="brand__emblem" />
            <span className="brand__text">
              <span className="brand__name">کوروش پارس</span>
              <span className="brand__latin">KOUROSH PARS</span>
            </span>
          </a>

          <nav className="nav" aria-label="ناوبری اصلی">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="nav__link"
                aria-current={active === link.href ? "true" : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="site-header__actions">
            <a href="#contact" className="btn btn--navy btn--sm header-cta">
              مشاوره رایگان
            </a>
            <button
              type="button"
              className="nav-toggle"
              aria-label={open ? "بستن منو" : "باز کردن منو"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((value) => !value)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        className={`mobile-menu ${open ? "is-open" : ""}`}
        aria-hidden={!open}
      >
        <nav aria-label="ناوبری موبایل">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="mobile-menu__link"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
            >
              {link.label}
              <span>{link.index}</span>
            </a>
          ))}
        </nav>
        <a
          href="#contact"
          className="btn btn--gold btn--block mobile-menu__cta"
          tabIndex={open ? 0 : -1}
          onClick={() => setOpen(false)}
        >
          دریافت مشاوره رایگان
          <span className="btn__arrow" aria-hidden="true">
            ←
          </span>
        </a>
      </div>
    </>
  );
}
