export function whatsappUrl(site, message) {
  const phone = (site?.whatsapp_number || "").replace(/\D/g, "");
  if (!phone) return null;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function serviceWhatsAppMessage(service, path = []) {
  const title = (service?.title || "this service").trim();
  const customMessage = (service?.whatsapp_message || "").trim();
  const includesServiceName = customMessage.toLocaleLowerCase().includes(title.toLocaleLowerCase());

  if (includesServiceName) return customMessage;
  if (customMessage) return `${customMessage}\nService: ${title}`;

  const group = path.map((node) => node.name).filter(Boolean).join(" / ");
  return `Hello, I would like to enquire about ${title}${group ? ` (${group})` : ""}.`;
}

export function serviceWhatsAppUrl(site, service, path = []) {
  return whatsappUrl(site, serviceWhatsAppMessage(service, path));
}
