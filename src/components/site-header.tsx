"use client";

import { useEffect, useRef, useState } from "react";
import { liveStatus } from "@/lib/exams/catalog";
import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { PREDICTORS } from "@/data/tools";
import "./site-chrome.css";

/** Planning pages for a Class 12 student, grouped under one menu (the old /resources hub now redirects to the first). */
const PLAN_ITEMS = [
  { href: "/exams/after-class-12", title: "Exams after Class 12", subtitle: "Options beyond JEE and NEET, by stream" },
  { href: "/exams/compare", title: "Compare the four exams", subtitle: "Questions, time and marking side by side" },
  { href: "/exams/eligibility", title: "Eligibility checker", subtitle: "Marks, subjects and passing-year rules" },
  { href: "/colleges", title: "Colleges by exam", subtitle: "Where each exam leads, with NIRF 2025 ranks" },
  { href: "/blog", title: "Guides", subtitle: "Explainers that cite the official bulletins" },
];

/** The predictors bring most search visitors, so they get their own menu instead of a vague "Free tools" link. */
const TOOL_ITEMS = [
  ...PREDICTORS,
  { href: "/tools/score-calculator", title: "Score calculator", subtitle: "Your score under each exam's official marking" },
  { href: "/tools", title: "All free tools", subtitle: "Every predictor and calculator in one place" },
];

type MenuItem = { href: string; title: string; subtitle: string };

const isPlanPath = (path: string) =>
  PLAN_ITEMS.some((item) => path === item.href || path.startsWith(`${item.href}/`));

/** A desktop dropdown: opens on click, closes on Escape, outside click, focus leaving it, or choosing an item. */
function DropMenu({ id, label, items, active, pathname }: { id: string; label: string; items: MenuItem[]; active: boolean; pathname: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!wrap.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  return (
    <div
      ref={wrap}
      className="sh-menu"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={toggle}
        type="button"
        className="sh-menu-toggle"
        data-active={active || undefined}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        {label} <ChevronDown size={16} aria-hidden="true" />
      </button>
      <ul id={id} className="sh-menu-panel" hidden={!open}>
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} aria-current={pathname === item.href ? "page" : undefined} onClick={() => setOpen(false)}>
              <strong>{item.title}</strong>
              <span>{item.subtitle}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const mobileMenu = useRef<HTMLDetailsElement>(null);

  const closeMobile = () => {
    if (mobileMenu.current) mobileMenu.current.open = false;
  };
  const current = (match: boolean) => (match ? "page" : undefined);
  const planActive = isPlanPath(pathname);
  const examsActive = pathname === "/exams" || (pathname.startsWith("/exams/") && !planActive);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <p className="announcement">
        Test 1 is free for every exam we cover. {liveStatus()}
      </p>
      <header className="site-header">
        <div className="page-shell header-inner">
          <Logo />
          <nav className="desktop-nav sh-nav" aria-label="Main navigation">
            <Link href="/exams" aria-current={current(examsActive)}>
              Explore exams
            </Link>

            <DropMenu id="sh-plan-menu" label="After Class 12" items={PLAN_ITEMS} active={planActive} pathname={pathname} />

            <DropMenu
              id="sh-tools-menu"
              label="JEE & NEET predictors"
              items={TOOL_ITEMS}
              active={pathname.startsWith("/tools")}
              pathname={pathname}
            />
            <Link href="/test-series" aria-current={current(pathname.startsWith("/test-series"))}>
              Test series
            </Link>
            <Link href="/notes" aria-current={current(pathname.startsWith("/notes"))}>
              Notes ₹149
            </Link>
            <Link href="/student" aria-current={current(pathname.startsWith("/student"))}>
              Student login
            </Link>
            <Link href="/free-diagnostic" className="sh-cta" aria-current={current(pathname === "/free-diagnostic")}>
              Free Test 1
            </Link>
          </nav>

          <details
            ref={mobileMenu}
            className="mobile-nav"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                closeMobile();
                mobileMenu.current?.querySelector("summary")?.focus();
              }
            }}
          >
            <summary aria-label="Menu">
              <Menu aria-hidden="true" size={22} />
              <X className="close-menu" aria-hidden="true" size={22} />
            </summary>
            <nav aria-label="Mobile navigation" className="sh-mobile">
              <Link href="/free-diagnostic" onClick={closeMobile} className="sh-cta sh-mobile-cta">
                Free Test 1
              </Link>
              <Link href="/exams" onClick={closeMobile} aria-current={current(pathname === "/exams")}>
                Explore exams
              </Link>
              <p className="sh-mobile-label" id="sh-mobile-plan">
                After Class 12
              </p>
              <ul aria-labelledby="sh-mobile-plan" className="sh-mobile-group">
                {PLAN_ITEMS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={closeMobile} aria-current={current(pathname === item.href)}>
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="sh-mobile-label" id="sh-mobile-tools">
                JEE and NEET predictors
              </p>
              <ul aria-labelledby="sh-mobile-tools" className="sh-mobile-group">
                {TOOL_ITEMS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={closeMobile} aria-current={current(pathname === item.href)}>
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/test-series" onClick={closeMobile} aria-current={current(pathname.startsWith("/test-series"))}>
                Test series
              </Link>
              <Link href="/notes" onClick={closeMobile} aria-current={current(pathname.startsWith("/notes"))}>
                Notes ₹149
              </Link>
              <Link href="/about" onClick={closeMobile} aria-current={current(pathname === "/about")}>
                About OurMocks
              </Link>
              <Link href="/student" onClick={closeMobile} aria-current={current(pathname.startsWith("/student"))}>
                Student login
              </Link>
            </nav>
          </details>
        </div>
      </header>
    </>
  );
}
