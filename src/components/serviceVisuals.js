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
    image: "/images/alexa/appliance-care.jpg",
    alt: "A technician servicing an outdoor air conditioning unit",
  },
  beauty: {
    icon: FiScissors,
    image: "/images/alexa/beauty-care.jpg",
    alt: "A beautician providing a facial treatment",
  },
  home: {
    icon: FiHome,
    image: "/images/alexa/home-care.jpg",
    alt: "A professional cleaning a sofa at home",
  },
  handyman: {
    icon: FiTool,
    image: "/images/alexa/handyman-color.jpg",
    alt: "A technician installing a pendant light",
  },
  digital: { icon: FiMonitor },
  point: { icon: FiBox },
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
