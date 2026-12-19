import { FiArrowUpRight } from "react-icons/fi";
import { VENTURES_LOGO } from "../brandLogos.js";

function isGoogleMapsEmbed(value) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "www.google.com" && url.pathname.startsWith("/maps/embed");
  } catch {
    return false;
  }
}

const policyLinks = [
  ["Privacy Policy", "privacy-policy"],
  ["Terms & Conditions", "terms-conditions"],
  ["Cancellation & Refund", "cancellation-refund"],
  ["Warranty Policy", "warranty-policy"],
];

export default function SiteFooter({ site, brandSites }) {
  const mapUrl = !["alexa", "gh-ventures"].includes(site.slug) && isGoogleMapsEmbed(site.map_embed_url) ? site.map_embed_url : null;
  const phoneLink = (site.phone || "+919180288250").replace(/[^\d+]/g, "");
  return (
    <footer className="site-footer">
      <div className="footer-main page-container">
        <div className="footer-about">
          <a href="/" className="footer-brand" aria-label="G&H Ventures home"><img src={brandSites?.["gh-ventures"]?.logo_url || (site.slug === "gh-ventures" ? site.logo_url : null) || VENTURES_LOGO} alt="G&H Ventures" /></a>
          <p>Convenient, reliable and affordable home and digital services for everyday needs.</p>
          <a className="footer-brand-link" href="/alexa">GH Alexa <span aria-hidden="true"><FiArrowUpRight /></span></a>
          <a className="footer-brand-link" href="/bharat">GH Bharat Digital Point <span aria-hidden="true"><FiArrowUpRight /></span></a>
        </div>
        <div className="footer-contact">
          <p className="eyebrow">CONTACT</p>
          <a href={`tel:${phoneLink}`}>{site.phone || "+91 9180288250"}</a>
          <a href={`mailto:${site.email || "ghventure.office@gmail.com"}`}>{site.email || "ghventure.office@gmail.com"}</a>
          <p>{site.office_address || "Hubballi–Dharwad, Karnataka, India"}</p>
          {mapUrl && (
            <>
              <a className="map-link" href={mapUrl} target="_blank" rel="noreferrer">View verified location <span aria-hidden="true"><FiArrowUpRight /></span></a>
              <iframe
                className="footer-map"
                src={mapUrl}
                title="G&H VENTURES office location map"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </>
          )}
        </div>
        <div className="footer-links">
          <p className="eyebrow">POLICIES</p>
          {policyLinks.map(([label, key]) => <a href={`/#${key}`} key={key}>{label}</a>)}
        </div>
      </div>
      <div className="footer-bottom page-container">
        <span>© {new Date().getFullYear()} G&amp;H VENTURES</span>
        <span>Hubballi–Dharwad, Karnataka</span>
      </div>
    </footer>
  );
}
