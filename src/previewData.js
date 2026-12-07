const service = (title, description = "Contact us on WhatsApp to confirm availability and details.") => ({
  title,
  description,
  whatsapp_message: `Hello, I would like to enquire about ${title}.`,
});

const subcategory = (name, titles, children = []) => ({
  name,
  slug: name.toLowerCase().replaceAll(" ", "-"),
  services: titles.map((title) => service(title)),
  children,
});

const category = (name, icon_key, children) => ({
  name,
  slug: name.toLowerCase().replaceAll(" ", "-"),
  icon_key,
  subcategories: children,
});

const companySections = [
  {
    section_key: "about",
    title: "About G&H VENTURES",
    body: "G&H VENTURES is a multi-service business venture committed to providing convenient, reliable and affordable solutions under one roof. Through our brands GH FixKart and GH Bharat Digital Point, we bring together home appliance repair, handyman services, beauty care, annual maintenance contracts and digital services. Our objective is to simplify everyday customer needs by making essential services easier to access.",
  },
  {
    section_key: "vision",
    title: "Our Vision",
    body: "To become a trusted and preferred multi-service brand in India by making essential home and digital services easily accessible to every customer.",
  },
  {
    section_key: "mission",
    title: "Our Mission",
    body: "Deliver reliable and affordable services.\nProvide convenient online booking.\nConnect customers with skilled professionals.\nMaintain transparency and service quality.\nBuild long-term customer relationships.",
  },
  { section_key: "privacy-policy", title: "Privacy Policy", body: "Customer data protection." },
  { section_key: "terms-conditions", title: "Terms & Conditions", body: "Service rules." },
  { section_key: "cancellation-refund", title: "Cancellation & Refund", body: "Cancellation and refund rules." },
  { section_key: "warranty-policy", title: "Warranty Policy", body: "Applicable service warranty." },
];

const sharedContact = {
  phone: "+91 9180288250",
  whatsapp_number: "+91 8111237398",
  email: "ghventure.office@gmail.com",
  office_address: "Akshaya Colony, Shirur Park Road, near IBMR College, Hubballi, Karnataka – 580021, India.",
  map_embed_url: "",
};

export const previewSites = {
  "gh-ventures": {
    slug: "gh-ventures",
    name: "G&H VENTURES",
    tagline: "Convenient services, all under one roof",
    logo_url: "/brands/gh-ventures.png",
    logo_alt: "G&H Ventures logo",
    primary_color: "#183E73",
    accent_color: "#C92635",
    hero_title: "Everyday services, brought together.",
    hero_copy: "Explore trusted home and digital services from G&H VENTURES.",
    categories: [],
    sections: companySections,
    partner_brands: [],
    ...sharedContact,
  },
  alexa: {
    slug: "alexa",
    name: "GH Alexa Home Appliances",
    tagline: "Book online doorstep services",
    logo_url: "/brands/alexa.png",
    logo_alt: "GH Alexa Home Appliances logo",
    primary_color: "#0C3C75",
    accent_color: "#D52B35",
    hero_title: "Home care, made easier.",
    hero_copy: "Browse appliance, beauty, home care and handyman services near you.",
    categories: [
      category("Appliance Care", "appliance", [
        subcategory("Air Conditioner", ["AC service and repair", "AC installation", "AC gas refill", "AC maintenance"]),
        subcategory("Refrigerator", [], [
          subcategory("Refrigeration", ["Refrigerator repair", "Refrigerator maintenance", "Fridge cooling enquiry"]),
          subcategory("Installation", ["Refrigerator installation"]),
        ]),
        subcategory("Washing Machine", ["Washing machine repair", "Washing machine installation", "Washer maintenance"]),
        subcategory("Television", ["LED TV repair", "TV installation", "Wall mount installation"]),
        subcategory("Water Purifier", ["RO service and repair", "RO filter replacement", "Water purifier installation"]),
        subcategory("Microwave", ["Microwave oven repair", "Microwave maintenance"]),
        subcategory("Kitchen Chimney", ["Chimney repair and service", "Kitchen chimney cleaning"]),
        subcategory("Geyser", ["Geyser repair and service", "Geyser installation"]),
        subcategory("Air Purifier", ["Air purifier service", "Air purifier filter replacement"]),
        subcategory("Vacuum Cleaner", ["Vacuum cleaner repair", "Vacuum cleaner service"]),
        subcategory("Annual Maintenance", ["Appliance maintenance enquiry", "Annual maintenance plan enquiry"]),
      ]),
      category("Beauty Care", "beauty", [
        subcategory("Salon at Home", ["At-home beauty service enquiry", "Hair care service enquiry"]),
        subcategory("Bridal and Makeup", ["Makeup service enquiry", "Bridal service enquiry"]),
        subcategory("Facial and Skin Care", ["Facial service enquiry", "Skin care service enquiry"]),
        subcategory("Manicure and Pedicure", ["Manicure service enquiry", "Pedicure service enquiry"]),
      ]),
      category("Home Care", "home", [
        subcategory("Home Cleaning", ["Home cleaning enquiry", "Deep cleaning enquiry"]),
        subcategory("Pest Control", ["Pest control service enquiry"]),
        subcategory("Sofa and Carpet Care", ["Sofa cleaning enquiry", "Carpet cleaning enquiry"]),
        subcategory("Kitchen and Bathroom", ["Kitchen cleaning enquiry", "Bathroom cleaning enquiry"]),
      ]),
      category("Handyman", "handyman", [
        subcategory("Electrical", ["Electrician service enquiry"]),
        subcategory("Plumbing", ["Plumber service enquiry"]),
        subcategory("Carpentry", ["Carpenter service enquiry"]),
        subcategory("Painting", ["Home painting enquiry"]),
        subcategory("General Home Repairs", ["Minor home repair enquiry", "Installation assistance enquiry"]),
      ]),
    ],
    sections: [
      { section_key: "about", title: "About GH Alexa", body: "Home appliance repair, home care and handyman services for Hubballi–Dharwad. Contact us on WhatsApp to ask about availability and service details." },
      { section_key: "franchise", title: "Become a Franchise Partner", body: "Interested in joining our service network? Contact our team on WhatsApp to discuss franchise opportunities." },
    ],
    partner_brands: [],
    ...sharedContact,
  },
  bharat: {
    slug: "bharat",
    name: "GH Bharat Digital Point",
    tagline: "Your smart digital services",
    logo_url: "/brands/bharat.png",
    logo_alt: "GH Bharat Digital Point logo",
    primary_color: "#0C3C75",
    accent_color: "#EF741E",
    hero_title: "Digital services, made accessible.",
    hero_copy: "Get convenient assistance with everyday digital service needs.",
    categories: [
      category("Digital Services", "digital", [
        subcategory("GST Suvidha", ["GST registration assistance", "GST return filing assistance"]),
        subcategory("Ayushman Bharat", ["Ayushman Bharat service enquiry"]),
        subcategory("Government Forms", ["Online form filling assistance"]),
        subcategory("Utility Services", ["Bill payment and recharge enquiry"]),
      ]),
      category("Digital Point", "point", [
        subcategory("Digital Center", ["Digital Center service enquiry"]),
        subcategory("Digital Kendra", ["Digital Kendra service enquiry"]),
        subcategory("Digital Store", ["Digital Store product enquiry"]),
        subcategory("Ayurvedic Center", ["Ayurvedic Center service enquiry"]),
        subcategory("Jan Aushadhi Kendra", ["Jan Aushadhi service enquiry"]),
      ]),
    ],
    sections: [
      { section_key: "about", title: "About GH Bharat Digital Point", body: "A convenient local point for everyday digital service assistance in Hubballi–Dharwad. Contact us to confirm the service and documents required for your request." },
      { section_key: "franchise", title: "Become a Franchise Partner", body: "Interested in becoming a partner? Contact our team on WhatsApp to discuss the next steps." },
    ],
    partner_brands: [],
    ...sharedContact,
  },
};
