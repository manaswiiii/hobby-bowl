import Link from "next/link";

export function Header({ sub, nav }: { sub?: string; nav?: React.ReactNode }) {
  return (
    <header className="mb-[22px] text-center">
      {nav && <nav className="mb-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm font-bold text-muted">{nav}</nav>}
      <h1 className="m-0 font-display text-[2.4rem] leading-tight font-extrabold tracking-[-.5px]">
        <Link href="/" className="no-underline">
          🥣 Hobby Bowl
        </Link>
      </h1>
      {sub && <p className="mt-1.5 text-muted">{sub}</p>}
    </header>
  );
}
