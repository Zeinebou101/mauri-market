"use client";

import { usePathname } from "next/navigation";
import AdminNavbar from "./AdminNavbar";
import Navbar from "./Navbar";

// Picks the navbar that matches the page
export default function Header() {
  const pathname = usePathname();
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  return isAdminPage ? <AdminNavbar /> : <Navbar />;
}
