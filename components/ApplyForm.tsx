"use client";
// The membership application. When the club cannot take it as sent, the
// answers come back filled in and the reason shows at the button, with focus
// on it, so nobody retypes the form or hunts for what went wrong.
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { ProofPicker } from "./ProofPicker";
import { SubmitButton } from "./SubmitButton";

export type ApplyState = { error: string; values: Record<string, string>; interests: string[]; tries: number };
const fresh: ApplyState = { error: "", values: {}, interests: [], tries: 0 };

type Props = {
  action: (prev: ApplyState, f: FormData) => Promise<ApplyState>;
  committees: string[];
  residency: string | null;
  proofsRequired: number;
  sponsorRequired: boolean;
  slipNote: string | null;
  children?: ReactNode; // what is due with the application, drawn by the page
  footer?: ReactNode; // the privacy line under the button
};

export function ApplyForm({ action, committees, residency, proofsRequired, sponsorRequired, slipNote, children, footer }: Props) {
  const [state, formAction] = useActionState(action, fresh);
  const [noSponsor, setNoSponsor] = useState(false);
  const alert = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state.error) alert.current?.focus(); }, [state]);
  const v = (k: string) => state.values[k] ?? "";
  const half = { flex: 1, minWidth: "11rem" } as React.CSSProperties;
  return (
    <form className="form stack" action={formAction}>
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
        <label>Leave this empty <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <fieldset className="field">
        <legend>You</legend>
        <div className="inline">
          <label className="field" style={half}><span>First name</span><input name="firstName" required maxLength={60} autoComplete="given-name" defaultValue={v("firstName")} /></label>
          <label className="field" style={half}><span>Last name</span><input name="lastName" required maxLength={60} autoComplete="family-name" defaultValue={v("lastName")} /></label>
        </div>
        <label className="field"><span>Email</span><input name="email" type="email" required autoComplete="email" defaultValue={v("email")} /></label>
        <div className="inline">
          <label className="field" style={half}><span>Phone</span><input name="phone" type="tel" required autoComplete="tel" defaultValue={v("phone")} /></label>
          <label className="field" style={half}><span>Business phone <i className="muted">optional</i></span><input name="businessPhone" type="tel" defaultValue={v("businessPhone")} /></label>
        </div>
        <div className="inline">
          <label className="field" style={{ flex: 3, minWidth: "13rem" }}><span>Street address</span><input name="address" required autoComplete="street-address" defaultValue={v("address")} /></label>
          <label className="field" style={{ flex: 1, minWidth: "7rem" }}><span>Zip</span><input name="zip" required inputMode="numeric" maxLength={10} autoComplete="postal-code" defaultValue={v("zip")} /></label>
        </div>
        <label className="field"><span>Occupation <i className="muted">optional</i></span><input name="occupation" maxLength={100} defaultValue={v("occupation")} /></label>
      </fieldset>

      <fieldset className="field">
        <legend>Family</legend>
        <label className="field"><span>Spouse or partner <i className="muted">optional</i></span><input name="spouseName" maxLength={100} placeholder="Full name" defaultValue={v("spouseName")} /><small>They become a member with you and can sign in with the same email.</small></label>
        <label className="field"><span>Children <i className="muted">optional</i></span><input name="children" maxLength={300} placeholder="Name and age, e.g. Sam 9, Lily 6" defaultValue={v("children")} /></label>
      </fieldset>

      <fieldset className="field">
        <legend>Boat <i className="muted">if you have one</i></legend>
        <div className="inline">
          <label className="field" style={half}><span>Name</span><input name="boatName" maxLength={60} defaultValue={v("boatName")} /></label>
          <label className="field" style={half}><span>Type</span><input name="boatType" maxLength={40} placeholder="Sail, power, kayak…" defaultValue={v("boatType")} /></label>
        </div>
        <div className="inline">
          <label className="field" style={{ width: "8rem" }}><span>Length (ft)</span><input name="boatLength" inputMode="decimal" maxLength={12} defaultValue={v("boatLength")} /></label>
          <label className="field" style={{ width: "8rem" }}><span>Beam (ft)</span><input name="boatBeam" inputMode="decimal" maxLength={12} defaultValue={v("boatBeam")} /></label>
        </div>
        {slipNote && <p className="note">{slipNote}</p>}
      </fieldset>

      <fieldset className="field">
        <legend>Sponsor</legend>
        <p className="small muted">A current member who knows you. If you give their email and they are on the club&apos;s list, they can sign off online.</p>
        <div className="inline">
          <label className="field" style={half}><span>Name</span><input name="sponsorName" maxLength={100} required={sponsorRequired && !noSponsor} defaultValue={v("sponsorName")} /></label>
          <label className="field" style={half}><span>Phone</span><input name="sponsorPhone" type="tel" maxLength={40} defaultValue={v("sponsorPhone")} /></label>
        </div>
        <label className="field"><span>Email <i className="muted">optional</i></span><input name="sponsorEmail" type="email" maxLength={120} defaultValue={v("sponsorEmail")} /></label>
        <label className="check"><input type="checkbox" name="noSponsor" defaultChecked={v("noSponsor") === "on"} onChange={(e) => setNoSponsor(e.currentTarget.checked)} /><span>I don&apos;t know a member yet. Please put me in touch with one.</span></label>
      </fieldset>

      <fieldset className="field">
        <legend>Pitching in</legend>
        <p className="small muted">The club runs on volunteers. Tick anything you would enjoy.</p>
        <div className="checks">
          {committees.map((c) => <label className="check" key={c}><input type="checkbox" name="interests" value={c} defaultChecked={state.interests.includes(c)} /><span>{c}</span></label>)}
        </div>
        <label className="field"><span>Anything else: skills, hobbies, special interests</span><input name="interestsOther" maxLength={300} defaultValue={v("interestsOther")} /></label>
      </fieldset>

      {residency && (
        <fieldset className="field">
          <legend>Residency</legend>
          <ProofPicker key={state.tries} count={proofsRequired} />
          <label className="check"><input type="checkbox" name="residency" required defaultChecked={v("residency") === "on"} /><span>I confirm this information is correct, and I understand that residency in {residency} is required to join.</span></label>
        </fieldset>
      )}

      {children}
      {state.error && (
        <p className="flash bad" role="alert" tabIndex={-1} ref={alert}>
          {state.error} Your answers are still here.{proofsRequired > 0 && ` Please pick your ${proofsRequired} proofs of residency again: a browser cannot keep chosen files.`}
        </p>
      )}
      <SubmitButton className="btn go" busy="Sending…">Send my application</SubmitButton>
      {footer}
    </form>
  );
}
