import { FaPhone, FaWhatsapp } from "react-icons/fa6";

function whatsappHref(site, message = "Hello, I would like to know more about your services.") {
  const number = (site.whatsapp_number || "+918111237398").replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export default function FloatingContact({ site, showCall = true }) {
  const brandName = site.name || "G&H VENTURES";
  const phoneLink = (site.phone || "+919180288250").replace(/[^\d+]/g, "");
  return (
    <aside className="floating-contact" aria-label={`Contact ${brandName}`}>
      <a className="floating-contact-link whatsapp-float" aria-label="Enquire on WhatsApp" href={whatsappHref(site)} target="_blank" rel="noreferrer">
        <FaWhatsapp aria-hidden="true" />
        <span>WhatsApp</span>
      </a>
      {showCall && <a className="floating-contact-link call-float" aria-label={`Call ${brandName}`} href={`tel:${phoneLink}`}>
          <FaPhone aria-hidden="true" />
          <span>Call</span>
        </a>}
    </aside>
  );
}
