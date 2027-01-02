import Link from "next/link";
import ProfileMenu from "./ProfileMenu";
import ThemeToggle from "./ThemeToggle";

// Navbar of the admin pages
export default function AdminNavbar() {
  return (
    <header className="border-b border-border">
      <nav className="mx-auto flex items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-accent">
          mauriMarket
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <ProfileMenu />
        </div>
      </nav>
    </header>
  );
}
