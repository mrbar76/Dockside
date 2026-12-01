import Link from "next/link";
import { requireClub } from "@/lib/core/clubs";
import { fmtMoney, membershipRules } from "@/lib/core/applications";
import { Flash } from "@/components/Flash";
import { ApplyForm } from "@/components/ApplyForm";
import { submitApplication } from "../../apply-actions";

export const metadata = { title: "Apply to join" };

export default async function Page({ params, searchParams }: PageProps<"/[club]/join/apply">) {
  const club = await requireClub((await params).club);
  const slug = club.slug;
  const r = membershipRules(club);
  return (
    <div className="wrap stack" style={{ "--gap": "1.25rem" } as React.CSSProperties}>
      <p><Link href={`/${slug}/join`}>Joining</Link></p>
      <h1>Apply to join</h1>
      <p className="lede">About five minutes. You get a link to see where your application stands.</p>
      <Flash sp={await searchParams} />
      <ApplyForm action={submitApplication.bind(null, slug)} committees={r.committees} residency={r.residency}
        proofsRequired={r.proofsRequired} sponsorRequired={r.sponsorRequired} slipNote={r.slipNote}
        footer={<p className="small muted">What the club does with this information: <Link href={`/${slug}/privacy`}>privacy</Link>.</p>}>
        {r.fees && (
          <section className="note stack">
            <p><b>Due with your application: {fmtMoney(r.fees.initiation + r.fees.dues)}</b> ({fmtMoney(r.fees.initiation)} initiation and {fmtMoney(r.fees.dues)} annual dues).</p>
            <p>Mail a check payable to {r.fees.payTo ?? club.shortName}{r.fees.mailTo ? ` to ${r.fees.mailTo}` : ""}. We will email you these details too.</p>
          </section>
        )}
      </ApplyForm>
    </div>
  );
}
