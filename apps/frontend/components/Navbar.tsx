"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
// import ThemeToggle from "@/components/ThemeToggle";
import ThemeToggle from "./ThemeToggle";
import ProfileMenu from "./ProfileMenu";
import { useSession } from "@/lib/auth";

const links = [
  { href: "/", label: "Home" },
  { href: "/stores", label: "Stores" },
  { href: "/categories", label: "Categories" },
  { href: "/cart", label: "Cart" },
  { href: "/login", label: "Log in" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const session = useSession();
  const loggedIn = session !== null;
  const visibleLinks = links.filter((link) => link.href !== "/login");
  if (session?.user.role === "STORE_OWNER") visibleLinks.push({ href: "/dashboard", label: "Dashboard" });

  // "/stores/3" must still highlight "Stores"
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="border-b border-border">
      <nav className="mx-auto flex flex-wrap items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-accent" onClick={() => setOpen(false)}>
          mauriMarket
        </Link>

        {/* Visible on mobile and desktop; placed after the links on desktop */}
        <div className="flex items-center gap-2 sm:order-last sm:ml-6">
          <ThemeToggle />
          <ProfileMenu />
          {!loggedIn && (
            <Link href="/login" className="order-last ml-4 py-1 hover:text-accent" onClick={() => setOpen(false)}>
              Log in
            </Link>
          )}
          <button
            type="button"
            className="rounded border border-border px-3 py-1 sm:hidden"
            aria-expanded={open}
            aria-controls="main-menu"
            onClick={() => setOpen(!open)}
          >
            Menu
          </button>
        </div>

        <ul
          id="main-menu"
          className={`${open ? "flex" : "hidden"} w-full flex-col gap-1 pt-3 sm:ml-auto sm:flex sm:w-auto sm:flex-row sm:gap-6 sm:pt-0`}
        >
          {visibleLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`block py-1 hover:text-accent ${isActive(link.href) ? "font-semibold text-accent" : ""}`}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
