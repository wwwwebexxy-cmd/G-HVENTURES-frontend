import { useState } from "react";
import { FiCheck, FiMapPin, FiMessageCircle, FiShield } from "react-icons/fi";
import { whatsappUrl } from "../whatsapp.js";
import OfficeMap from "./OfficeMap.jsx";

export function AlexaWhyChooseUs({ site }) {
  const section = site.sections?.find((item) => item.section_key === "why-choose-us");
  const reasons = section?.body?.split(/\r?\n/).map((line) => line.trim().replace(/^[-*•\d.)\s]+/, "")).filter(Boolean);
  const items = reasons?.length ? reasons : [
    "Browse service details before you enquire.",
    "Speak directly with the GH Alexa team on WhatsApp.",
    "Confirm availability and next steps before a visit.",
  ];
  const icons = [FiShield, FiMessageCircle, FiCheck];
  return (
    <section className="alexa-why-section page-container content-section" id="why-choose-us" aria-labelledby="alexa-why-title">
      <p className="eyebrow">GH ALEXA</p>
      <h2 id="alexa-why-title">{section?.title || "Why Choose Us"}</h2>
      <ul className="alexa-why-grid">{items.map((reason, index) => {
        const Icon = icons[index % icons.length];
        return <li key={`${reason}-${index}`}><span><Icon aria-hidden="true" /></span><p>{reason}</p></li>;
      })}</ul>
    </section>
  );
}

export function AlexaContact({ site }) {
  const [enquiryLink, setEnquiryLink] = useState("");
  const canEnquire = Boolean(whatsappUrl(site, ""));

  function prepareEnquiry(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    for (const field of ["name", "message"]) {
      if (!data.get(field).trim()) {
        const input = form.elements.namedItem(field);
        input.setCustomValidity("Please enter a value.");
        input.reportValidity();
        return;
      }
    }
    const message = [
      "Hello GH Alexa, I would like to make an enquiry.",
      `Name: ${data.get("name").trim()}`,
      data.get("phone").trim() && `Phone: ${data.get("phone").trim()}`,
      data.get("service") && `Service: ${data.get("service")}`,
      `Enquiry: ${data.get("message").trim()}`,
    ].filter(Boolean).join("\n");
    const href = whatsappUrl(site, message);
    if (!href) return;
    setEnquiryLink(href);
    window.open(href, "_blank", "noopener,noreferrer");
  }

  return (
    <section className="alexa-contact-section" id="contact" aria-labelledby="alexa-contact-title">
      <div className="page-container alexa-contact-layout">
        <div className="alexa-contact-intro">
          <p className="eyebrow">CONTACT US</p>
          <h2 id="alexa-contact-title">Send an enquiry.</h2>
          <p>Tell us what you need and continue to WhatsApp to send your message to the GH Alexa team.</p>
          <OfficeMap brandName="GH Alexa" />
          {site.office_address && <p className="alexa-contact-location"><FiMapPin aria-hidden="true" />{site.office_address}</p>}
        </div>
        {canEnquire ? <form className="alexa-enquiry-form" onSubmit={prepareEnquiry} onChange={(event) => { event.target.setCustomValidity(""); setEnquiryLink(""); }}>
          <label>Your name<input name="name" autoComplete="name" required maxLength={100} /></label>
          <label>Phone number (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={30} /></label>
          <label>Service (optional)<select name="service" defaultValue=""><option value="">Select a service area</option>{(site.categories || []).map((category) => <option value={category.name} key={category.slug}>{category.name}</option>)}</select></label>
          <label>Your enquiry<textarea name="message" rows={4} required maxLength={1500} /></label>
          <button type="submit" className="button button-primary"><FiMessageCircle aria-hidden="true" /> Continue to WhatsApp</button>
          {enquiryLink && <p role="status">Your message is ready. <a href={enquiryLink} target="_blank" rel="noreferrer">Open WhatsApp again</a> if it did not open.</p>}
        </form> : <p>WhatsApp enquiries are currently unavailable.</p>}
      </div>
    </section>
  );
}
