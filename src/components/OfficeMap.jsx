const OFFICE_MAP_EMBED = "https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3680.2478200324203!2d75.90328597530477!3d22.719028479387777!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMjLCsDQzJzA4LjUiTiA3NcKwNTQnMjEuMSJF!5e0!3m2!1sen!2sin!4v1797696937674!5m2!1sen!2sin";

export default function OfficeMap({ brandName }) {
  return (
    <div className="office-map">
      <iframe
        src={OFFICE_MAP_EMBED}
        title={`${brandName} office location on Google Maps`}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}
