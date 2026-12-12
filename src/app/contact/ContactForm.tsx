"use client";

import { useState } from "react";
import { WhatsAppIcon } from "@/components/site/Buttons";
import { site, whatsappLink } from "@/lib/site";

const siteTypes = ["Factory or warehouse", "Office or IT park", "College or school", "Apartment or gated community", "Shop or showroom", "Hospital or clinic", "Other"];

/**
 * No backend yet: the form composes a WhatsApp message (or an email) with the
 * details filled in. Swap the submit handler for a webhook when the CRM is ready.
 */
export function ContactForm() {
  const [form, setForm] = useState({ name: "", phone: "", siteType: siteTypes[0]!, location: "", needs: "" });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const message = `Hello ${site.name}, I would like a site visit.\nName: ${form.name}\nPhone: ${form.phone}\nSite: ${form.siteType}\nLocation: ${form.location}\nNeeds: ${form.needs}`;
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent("Site visit request")}&body=${encodeURIComponent(message)}`;

  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" id="name">
          <input id="name" required value={form.name} onChange={set("name")} className={input} autoComplete="name" />
        </Field>
        <Field label="Phone" id="phone">
          <input id="phone" required type="tel" value={form.phone} onChange={set("phone")} className={input} autoComplete="tel" inputMode="tel" />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Type of site" id="siteType">
          <select id="siteType" value={form.siteType} onChange={set("siteType")} className={input}>
            {siteTypes.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Location" id="location">
          <input id="location" value={form.location} onChange={set("location")} className={input} placeholder="Town or area" />
        </Field>
      </div>
      <Field label="What do you need?" id="needs">
        <textarea id="needs" rows={4} value={form.needs} onChange={set("needs")} className={input} placeholder="For example: attendance for 120 staff across two shifts, and cameras for the loading bay." />
      </Field>
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="inline-flex h-11 items-center gap-2 rounded-full bg-beacon px-5 text-sm font-medium text-onbeacon hover:bg-beacon-deep">
          <WhatsAppIcon /> Send on WhatsApp
        </button>
        <a href={mailto} className="inline-flex h-11 items-center rounded-full border border-line-strong px-5 text-sm font-medium hover:border-white">
          Send by email instead
        </a>
      </div>
      <p className="text-xs text-mist-2">Sending opens WhatsApp or your email app with the message filled in. Nothing is stored on this site.</p>
    </form>
  );
}

const input = "h-11 w-full rounded-md border border-line bg-ink-2 px-3.5 text-[15px] outline-none focus:border-beacon [&[rows]]:h-auto [&[rows]]:py-3";

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <label htmlFor={id} className="grid gap-1.5 text-sm font-medium">
      {label}
      {children}
    </label>
  );
}
