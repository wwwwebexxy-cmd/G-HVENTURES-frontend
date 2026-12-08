import {
  FiBox,
  FiDroplet,
  FiHome,
  FiMonitor,
  FiScissors,
  FiTool,
  FiTv,
  FiWind,
  FiZap,
} from "react-icons/fi";

const categoryVisuals = {
  appliance: {
    icon: FiWind,
    image: "/images/generated/alexa/appliance-care.webp",
    alt: "A technician servicing an outdoor air conditioning unit",
  },
  beauty: {
    icon: FiScissors,
    image: "/images/generated/alexa/beauty-care.webp",
    alt: "A beautician providing a facial treatment",
  },
  home: {
    icon: FiHome,
    image: "/images/generated/alexa/home-care.webp",
    alt: "A professional cleaning a sofa at home",
  },
  handyman: {
    icon: FiTool,
    image: "/images/generated/alexa/handyman.webp",
    alt: "A technician installing a pendant light",
  },
  digital: {
    icon: FiMonitor,
    image: "/images/generated/bharat/digital-services.webp",
    alt: "A local digital service professional helping a customer with an online form",
  },
  point: {
    icon: FiBox,
    image: "/images/generated/bharat/digital-point.webp",
    alt: "A welcoming neighborhood digital service counter",
  },
  business: { icon: FiMonitor, image: "/images/generated/bharat/business-tax.webp", alt: "A business owner speaking with a local services advisor" },
  loans: { icon: FiBox, image: "/images/generated/bharat/loans.webp", alt: "A customer reviewing a business plan with a financial advisor" },
  recharge: { icon: FiMonitor, image: "/images/generated/bharat/recharge.webp", alt: "A customer receiving help with a mobile payment" },
  travel: { icon: FiBox, image: "/images/generated/bharat/travel.webp", alt: "A couple planning a trip with a local travel advisor" },
  banking: { icon: FiMonitor, image: "/images/generated/bharat/banking.webp", alt: "A customer using a neighborhood banking service" },
  education: { icon: FiBox, image: "/images/generated/bharat/education.webp", alt: "A tutor helping a student study at home" },
};

export function getCategoryVisual(category) {
  return categoryVisuals[category?.icon_key] || categoryVisuals[category?.slug] || { icon: FiTool };
}

export function getCategoryImage(category) {
  return category?.image_url || getCategoryVisual(category).image || null;
}

export function getSubcategoryIcon(name = "") {
  const value = name.toLowerCase();
  if (/air conditioner|\bac\b|cooling/.test(value)) return FiWind;
  if (/water|purifier|plumb|geyser/.test(value)) return FiDroplet;
  if (/tv|television|screen/.test(value)) return FiTv;
  if (/electrical|electric|wiring/.test(value)) return FiZap;
  if (/beauty|salon|bridal|makeup|hair/.test(value)) return FiScissors;
  if (/refrigerator|washing|microwave|chimney|vacuum/.test(value)) return FiBox;
  if (/clean|home|pest/.test(value)) return FiHome;
  return FiTool;
}
