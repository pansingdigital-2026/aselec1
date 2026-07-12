const fs = require("node:fs");
const path = require("node:path");

const img = name => `/assets/images/as-electricals/${name}`;

const colors = {
  navy950: "#063047",
  navy900: "#07445B",
  navy800: "#0B6174",
  navy700: "#087C89",
  steel700: "#355565",
  steel500: "#6A8790",
  steel300: "#BFD6DA",
  steel200: "#DCEBEC",
  steel100: "#F1F8F7",
  paper: "#F7FBFC",
  white: "#FFFFFF",
  accent: "#17A773",
  accentDark: "#0E7B60",
  teal: "#0A9AA6"
};

const nav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Products", href: "/products" },
  { label: "Project Supply", href: "/project-supply" },
  { label: "Brands", href: "/brands" },
  { label: "Quality", href: "/quality" },
  { label: "Articles", href: "/articles" },
  { label: "Contact", href: "/contact" }
];

const button = (label, href, style = "primary") => ({ label, href, style });
const card = (title, text, image, href = "") => ({ title, text, image, href });
const step = (title, text, image) => ({ title, text, image });

const site = {
  settings: {
    siteName: "A S Electricals & Contractors",
    siteUrl: "https://as-electricals.com",
    descriptor: "Electrical Supplies & Project Sourcing",
    logoMark: "AS",
    logoImage: "",
    faviconImage: "",
    logoDisplayHeight: "54px",
    logoHideText: false,
    googleSiteVerification: "",
    googleTagId: "",
    adminNotice: "This admin controls the full A S Electricals & Contractors website. Update product categories, brands, claims, images, contact details, and project-supply text before launch.",
    colors,
    header: {
      sticky: true,
      backgroundColor: "#FFFFFF",
      linkColor: "#063047",
      activeColor: "#0E7B60",
      borderColor: "#DCEBEC",
      cta: { label: "Request Quote", href: "/contact" },
      nav
    },
    contact: {
      phone: "+91 00000 00000",
      whatsapp: "+91 00000 00000",
      email: "sales@example.com",
      address: "Add shop, warehouse, or office address from the admin panel.",
      mapUrl: "",
      formIntro: "Share your item list, BOQ, brand preference, or project requirement and the team will respond with availability and quotation support."
    },
    footer: {
      overview: "A S Electricals & Contractors supplies electrical materials for homes, shops, offices, contractors, and construction projects. The website is enquiry-led and is not an ecommerce checkout.",
      copyright: "© A S Electricals & Contractors. All rights reserved.",
      columns: [
        {
          title: "Products",
          links: [
            { label: "LED Lighting", href: "/products" },
            { label: "Fans", href: "/products" },
            { label: "Wires & Cables", href: "/products" },
            { label: "Switches & Sockets", href: "/products" }
          ]
        },
        {
          title: "For Projects",
          links: [
            { label: "Project Supply", href: "/project-supply" },
            { label: "Brands & Ranges", href: "/brands" },
            { label: "Quality & Support", href: "/quality" },
            { label: "Send Requirement", href: "/contact" }
          ]
        }
      ]
    }
  },
  articles: [
    {
      slug: "home-renovation-electrical-checklist",
      title: "Electrical Material Checklist Before Starting a Home Renovation",
      category: "Buying Guide",
      excerpt: "A practical list for lights, fans, switches, sockets, wires, DBs, and accessories before renovation work begins.",
      body: [
        "Before ordering electrical material, confirm the room-wise points for lighting, fans, sockets, appliance loads, inverter points, data points, and outdoor requirements.",
        "A clear list helps the supplier suggest the right product range, plate style, wire size, protection device, and quantity without repeated site changes."
      ]
    },
    {
      slug: "contractor-boq-sharing-guide",
      title: "How Contractors Can Share a Clear Electrical BOQ",
      category: "Project Supply",
      excerpt: "The information that makes quotation and supply coordination faster for construction and commercial projects.",
      body: [
        "A useful electrical BOQ should include item descriptions, brand preference, ratings, quantities, delivery location, required timeline, and whether equivalent alternatives can be considered.",
        "For protection devices, DBs, switches, sockets, lighting, and wires, even small rating or finish changes can affect availability and pricing."
      ]
    },
    {
      slug: "selecting-fans-lights-wiring-accessories",
      title: "Choosing Fans, Lighting and Wiring Accessories for New Projects",
      category: "Product Selection",
      excerpt: "A simple way to compare comfort, efficiency, finish, warranty, and long-term maintenance before purchase.",
      body: [
        "For homes and offices, the right product is a balance of performance, appearance, safety, warranty, and service support.",
        "BLDC fans, LED lighting, modular switches, branded wires, and reliable protection devices can reduce operating issues when selected with the actual site requirement in mind."
      ]
    }
  ],
  pages: [
    {
      slug: "home",
      path: "/",
      title: "Home",
      metaTitle: "A S Electricals & Contractors | Electrical Supplies for Homes and Projects",
      metaDescription: "A S Electricals & Contractors supplies lighting, fans, wires, switches, sockets, switchgear, DBs, and project electrical materials for consumers and construction requirements.",
      sections: [
        {
          id: "home-hero",
          type: "hero",
          enabled: true,
          minHeight: "72vh",
          eyebrow: "Electrical Supplies & Contractor Support",
          title: "Electrical Materials for Homes, Shops and Construction Projects",
          text: "A S Electricals & Contractors helps consumers, electricians, builders, and project teams source reliable electrical products without turning the website into an ecommerce checkout.",
          image: img("linear-wall-light.png"),
          buttons: [button("Request a Quote", "/contact"), button("View Product Ranges", "/products", "secondary")],
          stats: [
            { title: "Retail", text: "Home and shop supplies" },
            { title: "Projects", text: "BOQ and bulk sourcing" },
            { title: "Support", text: "Product guidance" }
          ]
        },
        {
          id: "home-overview",
          type: "cards",
          enabled: true,
          theme: "white",
          eyebrow: "What We Supply",
          title: "A Practical Electrical Supply Partner",
          text: "From everyday replacement items to planned project supply, the site is built for enquiry, consultation, and quotation.",
          cards: [
            card("Consumer Electricals", "Lights, fans, switches, sockets, wires, and everyday electrical materials.", img("finolex-inverter-bulb.png"), "/products"),
            card("Contractor Requirements", "Share BOQs, item lists, ratings, brands, and quantities for project quotation.", img("legrand-switch-socket.jpg"), "/project-supply"),
            card("Lighting & Fans", "LED panels, battens, decorative lighting, ceiling fans, wall fans, and exhaust options.", img("ceiling-fan-wood.webp"), "/products"),
            card("Protection & Distribution", "MCBs, DBs, protection gear, boxes, wiring accessories, and related project supplies.", img("eikon-evo-switches.jpg"), "/project-supply")
          ]
        },
        {
          id: "home-split",
          type: "split",
          enabled: true,
          theme: "steel",
          eyebrow: "Retail Plus Project Supply",
          title: "Built for Walk-in Buyers, Electricians and Construction Teams",
          text: "The business serves both direct consumers and project buyers, so the website focuses on clear categories, brand/range guidance, and fast enquiry flow.",
          image: img("legrand-switch-socket.jpg"),
          paragraphs: [
            "Customers can ask for a single home requirement, a room-wise renovation list, or a full contractor BOQ.",
            "Product availability, brand selection, technical ratings, and quotation details can be finalized after checking the actual requirement."
          ],
          bullets: [
            "Electrical products for homes, offices, shops, and sites",
            "Catalogue-led range discussion without online checkout complexity",
            "Admin-editable product categories, images, and claims"
          ]
        },
        {
          id: "home-categories",
          type: "cards",
          enabled: true,
          theme: "white",
          eyebrow: "Product Categories",
          title: "Popular Electrical Product Lines",
          text: "The categories below are based on the supplied catalogues and product images. Edit or remove any range in admin depending on actual stock.",
          cards: [
            card("LED Lighting", "Panel lights, battens, linear lights, bulbs, downlights, and decorative lighting.", img("led-panel-light.jpeg"), "/products"),
            card("Fans", "BLDC ceiling fans, designer fans, wall fans, exhaust fans, and regular utility fans.", img("ceiling-fan-wood.webp"), "/products"),
            card("Wires & Cables", "House wires, flexible wires, power cables, and brand-led wire selections.", img("rr-kabel-wire.jpg"), "/products"),
            card("Switches & Sockets", "Modular switches, sockets, plates, dimmers, regulators, USB and data points.", img("eikon-evo-switches.jpg"), "/products"),
            card("Switchgear & DBs", "MCBs, RCCBs, MCCBs, distribution boards, enclosures, meters, and accessories.", img("legrand-switch-socket.jpg"), "/project-supply"),
            card("Project Accessories", "Boxes, conduits, connectors, protection, control, signalling, and site materials.", img("finolex-wire.jpeg"), "/project-supply")
          ],
          actions: [button("Send Product List", "/contact")]
        },
        {
          id: "home-trust",
          type: "trust",
          enabled: true,
          theme: "dark",
          eyebrow: "Why Buyers Contact Us",
          title: "Simple, Responsive Supply Coordination",
          text: "A clear way to discuss electrical requirements before ordering.",
          items: [
            "Suitable for consumers, electricians, contractors, and builders",
            "Support for brand and equivalent-product discussion",
            "Quotation-led approach instead of anonymous checkout",
            "Images and catalogues help customers explain requirements",
            "Admin can remove any product range not currently served"
          ]
        },
        {
          id: "home-process",
          type: "process",
          enabled: true,
          theme: "white",
          eyebrow: "How It Works",
          title: "From Requirement to Quote",
          text: "A straightforward flow for consumer and project enquiries.",
          steps: [
            step("Share the Requirement", "Send photos, item list, room list, or project BOQ.", img("led-batten-light.jpeg")),
            step("Confirm Brands and Ratings", "Discuss preferred brands, finishes, wattage, ratings, and alternatives.", img("eikon-evo-switches.jpg")),
            step("Get Availability and Quote", "Receive practical quotation support based on quantity and timeline.", img("finolex-wire.jpeg")),
            step("Coordinate Supply", "Finalize pickup, delivery, or project supply sequence as required.", img("wall-fan-havells.webp"))
          ],
          actions: [button("Start an Enquiry", "/contact")]
        },
        {
          id: "home-featured-ranges",
          type: "cards",
          enabled: true,
          theme: "steel",
          eyebrow: "Catalogue-led Selection",
          title: "Featured Ranges Customers Ask About",
          text: "These examples reflect the supplied images and catalogues. They are editable from admin.",
          cards: [
            card("Architectural LED Lighting", "Track, linear, panel and decorative LED options for clean interiors.", img("linear-wall-light.png"), "/products"),
            card("Energy-saving Fans", "BLDC, designer, wall, table and exhaust fan enquiries for homes and offices.", img("ceiling-fan-wood.webp"), "/products"),
            card("House Wires", "Branded wires and cables for safe residential and commercial wiring.", img("finolex-wire.jpeg"), "/products"),
            card("Modular Plates", "Switch and socket ranges for modern homes, shops and hospitality spaces.", img("legrand-switch-socket.jpg"), "/products"),
            card("Distribution Boards", "DBs, enclosures, protection devices and accessories for project supply.", img("eikon-evo-switches.jpg"), "/project-supply"),
            card("LED Bulbs and Battens", "Common replacement and project lighting items for fast enquiry.", img("finolex-inverter-bulb.png"), "/products")
          ]
        },
        {
          id: "home-requirements",
          type: "projects",
          enabled: true,
          theme: "white",
          eyebrow: "Use Cases",
          title: "Typical Requirements We Can Discuss",
          text: "The website is not a checkout cart. It is designed to collect context and help the team quote accurately.",
          items: [
            {
              title: "Home Renovation Supply",
              industry: "Consumer",
              requirement: "Room-wise list of lights, fans, modular switches, sockets, wires, and DB accessories.",
              role: "Product matching, brand/range options, quantity review, and quotation.",
              challenge: "Balancing budget, appearance, safety, and availability.",
              outcome: "Cleaner material planning before electrician work starts.",
              image: img("linear-wall-light.png")
            },
            {
              title: "Contractor BOQ Quotation",
              industry: "Construction",
              requirement: "Bulk item list with ratings, quantities, delivery timeline, and brand preferences.",
              role: "Availability checks, equivalent suggestions, and staged supply discussion.",
              challenge: "Multiple product categories need quick coordination.",
              outcome: "Faster quotation and clearer project purchasing decisions.",
              image: img("rr-kabel-wire.jpg")
            },
            {
              title: "Commercial Fit-out Materials",
              industry: "Commercial",
              requirement: "Lighting, wiring accessories, switchgear, fans, sockets, and finishing products.",
              role: "Catalogue-led product selection for offices, shops, and small commercial spaces.",
              challenge: "Finishes and ratings must match actual use conditions.",
              outcome: "Better product clarity before purchase and installation.",
              image: img("legrand-switch-socket.jpg")
            }
          ]
        },
        {
          id: "home-articles",
          type: "articles",
          enabled: true,
          theme: "steel",
          eyebrow: "Guides",
          title: "Helpful Electrical Buying Notes",
          text: "Short articles can answer common buyer and contractor questions.",
          limit: 3,
          actions: [button("Read Articles", "/articles", "outline")]
        },
        {
          id: "home-cta",
          type: "cta",
          enabled: true,
          title: "Have an electrical material list or project BOQ?",
          text: "Send the requirement and the team can help with availability, product selection, and quotation support.",
          buttons: [button("Send Requirement", "/contact"), button("View Products", "/products", "secondary")]
        }
      ]
    },
    {
      slug: "about",
      path: "/about",
      title: "About",
      metaTitle: "About A S Electricals & Contractors",
      metaDescription: "A S Electricals & Contractors supplies electrical products for consumers, electricians, contractors, builders, offices, shops, and construction projects.",
      sections: [
        {
          id: "about-hero",
          type: "pageHero",
          enabled: true,
          minHeight: "42vh",
          eyebrow: "About",
          title: "Electrical Supply Support for Everyday Buyers and Project Teams",
          text: "A S Electricals & Contractors connects product selection, catalogue guidance, and quotation support for electrical requirements."
        },
        {
          id: "about-split",
          type: "split",
          enabled: true,
          theme: "white",
          eyebrow: "Business Focus",
          title: "Not Ecommerce. A Better Enquiry-led Electrical Website.",
          text: "Electrical purchases often need ratings, brand preference, finish selection, compatibility, quantity review, and site context. The website is designed to collect that context.",
          image: img("eikon-evo-switches.jpg"),
          paragraphs: [
            "The business can support consumers looking for common electrical items as well as contractors and builders who need coordinated supply.",
            "Admin can change every page, section, image, color, and claim as the served product range changes."
          ],
          bullets: [
            "Lighting, fans, wires, cables, switches, sockets, and accessories",
            "Switchgear, DBs, protection, metering, and project materials",
            "Product ranges inspired by supplied catalogues and editable from admin"
          ]
        },
        {
          id: "about-values",
          type: "cards",
          enabled: true,
          theme: "steel",
          eyebrow: "How We Help",
          title: "Practical Support Before Purchase",
          text: "Customers should know what to ask for and what information is needed.",
          cards: [
            card("Requirement Clarity", "Convert photos, lists, and BOQs into clear product discussions.", img("led-batten-light.jpeg")),
            card("Brand and Range Matching", "Discuss preferred brands, equivalent options, finishes, ratings, and availability.", img("legrand-switch-socket.jpg")),
            card("Project Coordination", "Support quantity review and staged purchase discussion for sites.", img("finolex-wire.jpeg")),
            card("Editable Claims", "Admin can update every product line as stock and served categories change.", img("finolex-inverter-bulb.png"))
          ]
        }
      ]
    },
    {
      slug: "products",
      path: "/products",
      title: "Products",
      metaTitle: "Electrical Product Ranges | A S Electricals & Contractors",
      metaDescription: "Explore enquiry-led ranges for LED lighting, fans, wires, cables, switches, sockets, DBs, protection devices, and project electrical materials.",
      sections: [
        {
          id: "products-hero",
          type: "pageHero",
          enabled: true,
          minHeight: "42vh",
          eyebrow: "Products",
          title: "Electrical Product Ranges",
          text: "Browse the main product categories, then send your list or BOQ for availability and quotation."
        },
        {
          id: "products-split",
          type: "split",
          enabled: true,
          theme: "white",
          eyebrow: "Selection Support",
          title: "Product Choice Depends on the Actual Application",
          text: "A light, fan, switch, wire, or protection device should be selected by use case, rating, finish, and availability.",
          image: img("led-panel-light.jpeg"),
          paragraphs: [
            "The supplied catalogues cover premium lighting, BLDC fan ranges, wiring accessories, distribution boards, switchgear, meters, and protection devices.",
            "Use this page as a starting point; final range and pricing can be confirmed after enquiry."
          ],
          bullets: [
            "Retail replacement products and new-home material lists",
            "Project quantities for contractors and builders",
            "Brand-specific or equivalent-product discussion"
          ]
        },
        {
          id: "products-grid",
          type: "cards",
          enabled: true,
          theme: "steel",
          eyebrow: "Categories",
          title: "Main Product Categories",
          text: "Each card can be edited, duplicated, or removed from the admin backend.",
          cards: [
            card("LED Panel and Downlights", "Recessed, surface, panel, downlight, spot and decorative lighting options.", img("led-panel-light.jpeg")),
            card("LED Battens and Linear Lights", "Tube-style battens, linear lighting, wall lights, and indoor lighting products.", img("led-batten-light.jpeg")),
            card("Ceiling and Wall Fans", "BLDC fans, designer fans, wall fans, exhaust fans, and utility fans.", img("wall-fan-havells.webp")),
            card("Designer Fans", "Decorative and premium fan options for homes, offices, and interiors.", img("decorative-ceiling-fan.jpeg")),
            card("House Wires and Cables", "Branded wire and cable options for safe electrical installations.", img("rr-kabel-wire.jpg")),
            card("Switches and Sockets", "Modular plates, sockets, switches, regulators, dimmers, USB and data points.", img("legrand-switch-socket.jpg")),
            card("Inverter and Utility Lighting", "LED bulbs, inverter bulbs, and common replacement lighting items.", img("finolex-inverter-bulb.png")),
            card("DBs and Protection Gear", "Distribution boards, enclosures, MCBs, RCCBs, MCCBs, meters, and accessories.", img("eikon-evo-switches.jpg"))
          ],
          actions: [button("Request Product Quote", "/contact")]
        }
      ]
    },
    {
      slug: "project-supply",
      path: "/project-supply",
      title: "Project Supply",
      metaTitle: "Electrical Project Supply for Contractors and Construction | A S Electricals",
      metaDescription: "Send electrical BOQs, project item lists, brand preferences, ratings, and timelines for quotation and supply coordination.",
      sections: [
        {
          id: "project-hero",
          type: "pageHero",
          enabled: true,
          minHeight: "42vh",
          eyebrow: "Project Supply",
          title: "Electrical Materials for Contractors, Builders and Sites",
          text: "Share your BOQ or item list for quotation-led supply support across major electrical categories."
        },
        {
          id: "project-grid",
          type: "cards",
          enabled: true,
          theme: "white",
          eyebrow: "Project Categories",
          title: "What Project Buyers Can Discuss",
          text: "The product mix can be edited as actual project scope changes.",
          cards: [
            card("Wiring and Cables", "House wires, flexible wires, cables, conduits, and related wiring material.", img("finolex-wire.jpeg")),
            card("Distribution Boards", "SPN, TPN, ETPN, VTPN, boxes, enclosures, and project accessories.", img("eikon-evo-switches.jpg")),
            card("Protection Devices", "MCBs, RCCBs, MCCBs, changeover, isolators, SPD, and control accessories.", img("legrand-switch-socket.jpg")),
            card("Lighting Packages", "LED lights, panels, battens, track or linear systems and commercial lighting.", img("linear-wall-light.png")),
            card("Fans and Ventilation", "Ceiling, wall, exhaust, designer and utility fans for project supply.", img("ceiling-fan-wood.webp")),
            card("Switches and Wiring Accessories", "Modular plates, switches, sockets, regulators, USB, data, TV and RJ points.", img("eikon-evo-switches.jpg"))
          ],
          actions: [button("Send BOQ", "/contact")]
        },
        {
          id: "project-details",
          type: "content",
          enabled: true,
          theme: "steel",
          eyebrow: "What to Send",
          title: "For Faster Quotation, Share Ratings, Quantities and Brand Preferences",
          text: "Useful details include project location, required timeline, item descriptions, ratings, quantities, finish/color preference, brand preference, and whether equivalent alternatives are acceptable."
        }
      ]
    },
    {
      slug: "brands",
      path: "/brands",
      title: "Brands",
      metaTitle: "Brands and Product Ranges | A S Electricals & Contractors",
      metaDescription: "Catalogue-inspired electrical product ranges including fans, lighting, wires, modular switches, sockets, distribution boards, and protection devices.",
      sections: [
        {
          id: "brands-hero",
          type: "pageHero",
          enabled: true,
          minHeight: "42vh",
          eyebrow: "Brands & Ranges",
          title: "Catalogue-led Brand and Product Range Discussion",
          text: "Availability and authorization status should be confirmed by the business before launch. Admin can edit or remove any brand reference."
        },
        {
          id: "brands-projects",
          type: "projects",
          enabled: true,
          theme: "white",
          eyebrow: "Examples",
          title: "Ranges Customers Commonly Ask About",
          text: "Use these as enquiry examples, not as fixed stock promises.",
          items: [
            {
              title: "BLDC and Designer Fans",
              industry: "Fans",
              requirement: "Energy-saving fans, designer fans, wall fans and exhaust fans for homes and offices.",
              role: "Range selection, design discussion, and quotation support.",
              challenge: "Matching size, air delivery, finish, warranty, and budget.",
              outcome: "Better product choice before ordering.",
              image: img("ceiling-fan-wood.webp")
            },
            {
              title: "Architectural LED Lighting",
              industry: "Lighting",
              requirement: "Panel, batten, linear, decorative, track and premium lighting concepts.",
              role: "Help customers explain lighting style, wattage, and room requirement.",
              challenge: "Lighting output and fixture style must suit the interior.",
              outcome: "Clearer quotation and product discussion.",
              image: img("linear-wall-light.png")
            },
            {
              title: "Wires and Cables",
              industry: "Wiring",
              requirement: "House wires, project cables, color coding, and common wiring material.",
              role: "Support brand, size, quantity and application discussion.",
              challenge: "Safety depends on correct sizing and application.",
              outcome: "Safer, clearer purchasing decisions.",
              image: img("rr-kabel-wire.jpg")
            },
            {
              title: "Modular Switches and Sockets",
              industry: "Wiring Accessories",
              requirement: "Switches, sockets, plates, dimmers, regulators, USB, data, TV and telephone points.",
              role: "Discuss finish, module size, plate style, and quantity.",
              challenge: "Finish and module planning should match room design.",
              outcome: "Cleaner interiors and fewer rework issues.",
              image: img("legrand-switch-socket.jpg")
            },
            {
              title: "DBs and Switchgear",
              industry: "Protection",
              requirement: "Distribution boards, MCBs, RCCBs, MCCBs, isolators, control and signalling products.",
              role: "Quote based on rating, phase, pole, quantity, and project use.",
              challenge: "Ratings and standards must match the electrical design.",
              outcome: "More accurate project material planning.",
              image: img("eikon-evo-switches.jpg")
            },
            {
              title: "Utility LED Products",
              industry: "Lighting",
              requirement: "LED bulbs, inverter bulbs, battens and common replacement products.",
              role: "Fast enquiry support for retail and site requirements.",
              challenge: "Customers need quick clarity on wattage and availability.",
              outcome: "Simple, practical purchase support.",
              image: img("finolex-inverter-bulb.png")
            }
          ],
          actions: [button("Ask About a Brand", "/contact")]
        }
      ]
    },
    {
      slug: "quality",
      path: "/quality",
      title: "Quality & Support",
      metaTitle: "Quality and Supply Process | A S Electricals & Contractors",
      metaDescription: "How A S Electricals & Contractors supports product selection, quotation, availability, and electrical project supply coordination.",
      sections: [
        {
          id: "quality-hero",
          type: "pageHero",
          enabled: true,
          minHeight: "42vh",
          eyebrow: "Quality & Support",
          title: "A Clear Process for Electrical Product Enquiries",
          text: "Electrical material decisions should be based on rating, application, brand range, availability, and site context."
        },
        {
          id: "quality-split",
          type: "split",
          enabled: true,
          theme: "white",
          eyebrow: "Selection Care",
          title: "The Right Product Is More Than a Picture",
          text: "For electrical materials, product images help but ratings, specifications, finish, compatibility, and installation context matter.",
          image: img("finolex-wire.jpeg"),
          paragraphs: [
            "The admin can update product claims and categories whenever the business changes its served range.",
            "Customers are encouraged to share photos, drawings, BOQs, or product codes to reduce confusion."
          ],
          bullets: [
            "Check product rating and intended application",
            "Confirm brand/range and acceptable alternatives",
            "Review quantities, timeline, and delivery expectations"
          ]
        },
        {
          id: "quality-process",
          type: "process",
          enabled: true,
          theme: "steel",
          eyebrow: "Process",
          title: "Quotation and Supply Workflow",
          text: "A clean 3 + 3 process layout keeps the section symmetrical on desktop.",
          steps: [
            step("Receive Requirement", "Product list, BOQ, photos, or room-wise electrical plan.", img("led-panel-light.jpeg")),
            step("Clarify Specifications", "Confirm ratings, wattage, finish, brand, size and quantity.", img("legrand-switch-socket.jpg")),
            step("Check Availability", "Review stock or sourcing options before confirming quote.", img("wall-fan-havells.webp")),
            step("Prepare Quotation", "Share category-wise pricing and equivalent options where needed.", img("rr-kabel-wire.jpg")),
            step("Coordinate Supply", "Plan pickup, delivery, or staged supply for project material.", img("eikon-evo-switches.jpg")),
            step("Post-sale Support", "Assist with product clarification, warranty direction, or replacement queries.", img("finolex-inverter-bulb.png"))
          ],
          actions: [button("Send Requirement", "/contact")]
        }
      ]
    },
    {
      slug: "articles",
      path: "/articles",
      title: "Articles",
      metaTitle: "Electrical Buying Guides | A S Electricals & Contractors",
      metaDescription: "Helpful guides for electrical material planning, contractor BOQs, fans, lighting, wires, switches, sockets, and project supply.",
      sections: [
        {
          id: "articles-hero",
          type: "pageHero",
          enabled: true,
          minHeight: "38vh",
          eyebrow: "Articles",
          title: "Electrical Buying Guides",
          text: "Short notes for consumers, electricians, contractors, and project buyers."
        },
        {
          id: "articles-list",
          type: "articles",
          enabled: true,
          theme: "white",
          eyebrow: "Guides",
          title: "Latest Notes",
          text: "Use admin to rewrite, add, or remove articles.",
          limit: 6,
          actions: [button("Contact for Quote", "/contact")]
        }
      ]
    },
    {
      slug: "contact",
      path: "/contact",
      title: "Contact",
      metaTitle: "Contact A S Electricals & Contractors",
      metaDescription: "Send your electrical material list, product enquiry, or project BOQ to A S Electricals & Contractors for quotation support.",
      sections: [
        {
          id: "contact-hero",
          type: "pageHero",
          enabled: true,
          minHeight: "38vh",
          eyebrow: "Contact",
          title: "Send Your Electrical Requirement",
          text: "Attach or describe your item list, BOQ, brand preference, ratings, quantity and timeline."
        },
        {
          id: "contact-form",
          type: "contact",
          enabled: true,
          theme: "white",
          eyebrow: "Enquiry",
          title: "Request Availability or Quotation",
          text: "For faster response, include product category, brand preference, quantity, site location and required timeline.",
          requirementTypes: [
            "LED Lighting",
            "Fans",
            "Wires and Cables",
            "Switches and Sockets",
            "MCB / DB / Switchgear",
            "Project BOQ",
            "Contractor Supply",
            "Other Electrical Requirement"
          ]
        }
      ]
    }
  ]
};

const target = path.join(__dirname, "..", "data", "site.json");
fs.writeFileSync(target, `${JSON.stringify(site, null, 2)}\n`);
console.log(`Wrote ${target}`);
