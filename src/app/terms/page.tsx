import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms · Hobby Bowl" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms">
      <p className="mt-4">
        Hobby Bowl is a free hobby project for picking something fun to do. By using it, you agree to these simple terms.
      </p>

      <h2>Chits are suggestions</h2>
      <p>
        Every chit is an idea, not an instruction. Use your own judgment: skip anything that isn&apos;t safe for you,
        follow local rules, ask before using other people&apos;s things or spaces, and take care with tools, heat, heights
        and the outdoors.
      </p>
      <p>
        Some chits and guides are written by AI. They can be wrong, out of date or not right for you. Links go to other
        websites we don&apos;t control.
      </p>

      <h2>Your account</h2>
      <p>
        Keep access to your email or Google account secure, since that&apos;s how you sign in. You&apos;re responsible
        for what you add to your bowl, like your own chits and notes. You can delete your data at any time, as described
        in our <Link href="/privacy">Privacy</Link> page.
      </p>

      <h2>Please don&apos;t</h2>
      <ul>
        <li>try to get around the limits on generating new hobbies, or overload the service;</li>
        <li>try to access other people&apos;s data or break the site&apos;s security;</li>
        <li>use Hobby Bowl to create harmful, illegal or hateful content.</li>
      </ul>
      <p>We may block access for anyone who does.</p>

      <h2>No guarantees</h2>
      <p>
        Hobby Bowl is provided as is, for free. It may have bugs, go offline, change, or shut down, and we can&apos;t
        promise your data will always be available, so don&apos;t keep anything irreplaceable only here. To the extent the
        law allows, we aren&apos;t liable for losses from using it or from doing an activity it suggests.
      </p>

      <h2>Changes</h2>
      <p>We may update these terms; the date at the top shows when. Using Hobby Bowl after a change means you accept it.</p>

      <h2>Contact</h2>
      <p>
        Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </LegalPage>
  );
}
