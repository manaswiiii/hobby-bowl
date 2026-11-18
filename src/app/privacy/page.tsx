import type { Metadata } from "next";
import { CONTACT_EMAIL, LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy · Hobby Bowl" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy">
      <p className="mt-4">
        Hobby Bowl is a small hobby project. It collects as little as it can, never sells your data, and shows no ads.
        Here&apos;s exactly what happens with your information.
      </p>

      <h2>If you don&apos;t sign in</h2>
      <p>
        Your bowl (your hobbies, levels, chits and what you&apos;ve marked done) is saved only in your browser&apos;s
        local storage on that device. It isn&apos;t sent to us.
      </p>
      <p>
        One exception: when you type a hobby that isn&apos;t in our curated library, the name of that hobby (for example
        &ldquo;birdwatching&rdquo;) is sent to our server so new chits can be written for it. More on that below.
      </p>

      <h2>If you sign in</h2>
      <p>When you sign in with an email link or with Google, we store:</p>
      <ul>
        <li>your email address, and if you use Google, the name and profile picture Google shares with us;</li>
        <li>your bowl: hobbies, levels, chits (including ones you wrote or edited) and your current draw;</li>
        <li>your &ldquo;Did it!&rdquo; history, including any notes you add.</li>
      </ul>
      <p>
        This is what lets your bowl sync between your devices. Each account can only read and change its own data. A
        copy is also kept in your browser so the app opens quickly and works offline.
      </p>

      <h2>AI-written chits</h2>
      <p>
        For a hobby we don&apos;t have yet, we send <b>only the hobby name you typed</b> to Anthropic&apos;s Claude API,
        which writes the chits and a short &ldquo;how to start&rdquo; guide. Nothing else about you is included. The
        result is saved in a shared library, not linked to your account, so the next person who types that hobby gets it
        instantly.
      </p>
      <p>
        To prevent abuse, we keep a log of these requests with the hobby name and a scrambled (hashed) version of your
        IP address, never the address itself.
      </p>

      <h2>Who helps us run Hobby Bowl</h2>
      <ul>
        <li>
          <b>Supabase</b> stores accounts and synced bowls.
        </li>
        <li>
          <b>Vercel</b> hosts the website and, like any web host, keeps standard technical logs of requests.
        </li>
        <li>
          <b>Anthropic</b> writes chits for new hobbies (hobby names only).
        </li>
        <li>
          <b>Google</b>, only if you choose &ldquo;Continue with Google&rdquo;.
        </li>
      </ul>
      <p>We don&apos;t use advertising or analytics trackers, and we don&apos;t sell or rent your information.</p>

      <h2>Cookies and local storage</h2>
      <p>
        We use your browser&apos;s local storage to keep your bowl and, if you sign in, to keep you signed in. There are
        no advertising or tracking cookies.
      </p>

      <h2>Deleting your data</h2>
      <ul>
        <li>
          <b>Your bowl and history:</b> open <i>My chits</i> → <i>Reset</i> → <i>Start over</i>. When you&apos;re signed
          in, this deletes them from your account on every device.
        </li>
        <li>
          <b>This device only:</b> sign out, or clear this site&apos;s data in your browser.
        </li>
        <li>
          <b>Your whole account:</b> email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> from the address you
          signed in with, and we&apos;ll delete it.
        </li>
      </ul>

      <h2>Children</h2>
      <p>Hobby Bowl isn&apos;t meant for children under 13, and we don&apos;t knowingly collect their information.</p>

      <h2>Changes</h2>
      <p>If this page changes, the date at the top changes too. Big changes will be pointed out in the app.</p>

      <h2>Questions</h2>
      <p>
        Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </LegalPage>
  );
}
