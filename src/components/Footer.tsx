import Link from "next/link";

/** Small links at the bottom of every page. */
export function Footer() {
  return (
    <footer className="mx-auto max-w-[720px] px-4 pb-8 text-center text-[.8rem] text-muted">
      <Link href="/privacy" className="hover:text-ink hover:underline">
        Privacy
      </Link>
      <span aria-hidden className="mx-2">
        ·
      </span>
      <Link href="/terms" className="hover:text-ink hover:underline">
        Terms
      </Link>
    </footer>
  );
}
