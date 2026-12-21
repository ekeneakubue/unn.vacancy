import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 border-t border-white/10 px-5 py-4 text-xs text-white/50 sm:px-8">
      <p>&copy; 2026 Office of the Registrar, University of Nigeria</p>
      <p className="hidden font-display italic text-unn-300/80 sm:block">
        &ldquo;To restore the dignity of man&rdquo;
      </p>
      <Link href="/login" className="transition-colors hover:text-white">
        Admin
      </Link>
    </footer>
  );
}
