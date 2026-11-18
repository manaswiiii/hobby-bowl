import Link from "next/link";
import { DrawStage } from "@/components/DrawStage";
import { AccountLink } from "@/components/AccountLink";
import { Header } from "@/components/Header";
import { WhenReady } from "./redirect";

export default function BowlPage() {
  return (
    <main className="mx-auto max-w-[720px] px-4 pt-7 pb-16 sm:px-[18px]">
      <Header
        sub="Pick how much time you've got, then draw a chit and do it."
        nav={
          <>
            <Link href="/" className="hover:text-ink">
              ← Home
            </Link>
            <Link href="/bowl/manage" className="hover:text-ink">
              📜 My chits
            </Link>
            <AccountLink />
          </>
        }
      />
      <WhenReady>
        <DrawStage />
      </WhenReady>
    </main>
  );
}
