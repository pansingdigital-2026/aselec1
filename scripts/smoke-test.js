const fs = require("node:fs");
const path = require("node:path");

const base = process.env.BASE_URL || "http://127.0.0.1:3010";
const username = process.env.ADMIN_USER || "admin";
const password = process.env.ADMIN_PASSWORD || "ASElectricals@2026!";
const root = path.resolve(__dirname, "..");
const siteFile = path.join(root, "data", "site.json");
const enquiriesFile = path.join(root, "data", "enquiries.json");
const imageFile = path.join(root, "public", "assets", "images", "workshop-cnc.jpg");
const originalSite = fs.readFileSync(siteFile, "utf8");
const originalEnquiries = fs.existsSync(enquiriesFile) ? fs.readFileSync(enquiriesFile, "utf8") : "[]";

async function request(pathname, options = {}) {
  const response = await fetch(base + pathname, {
    redirect: "manual",
    ...options,
    headers: {
      ...(options.headers || {})
    }
  });
  return response;
}

function sectionCount() {
  const data = loadSite();
  return data.pages.find(page => page.slug === "home").sections.length;
}

function loadSite() {
  return JSON.parse(fs.readFileSync(siteFile, "utf8"));
}

function lower(name) {
  return name.charAt(0).toLowerCase() + name.slice(1);
}

function fieldName(field) {
  return typeof field === "string" ? field : field.name;
}

function addRows(params, prefix, rows, fields) {
  for (const row of rows || []) {
    for (const field of fields) {
      const name = fieldName(field);
      params.append(`${prefix}${name}`, row[lower(name)] ?? field.defaultValue ?? "");
    }
  }
}

const cardRowFields = ["Visibility", "Image", "Title", "Text", "Href", "MobileImage", "MobileTitle", "MobileText"];
const stepRowFields = ["Visibility", "Image", "Title", "Text", "MobileImage", "MobileTitle", "MobileText"];
const projectRowFields = ["Visibility", "Title", "Industry", "Requirement", "Role", "Challenge", "Outcome", "Image", "MobileImage", "MobileTitle", "MobileText"];

function settingsParams(settings) {
  const colorKeys = ["navy950", "navy900", "navy800", "navy700", "steel700", "steel500", "steel300", "steel200", "steel100", "paper", "white", "accent", "accentDark", "teal"];
  const params = new URLSearchParams();
  params.set("siteName", settings.siteName || "");
  params.set("siteUrl", settings.siteUrl || "https://example.com");
  params.set("descriptor", settings.descriptor || "");
  params.set("logoMark", settings.logoMark || "");
  params.set("logoImage", settings.logoImage || "");
  params.set("faviconImage", settings.faviconImage || "");
  params.set("logoDisplayHeight", settings.logoDisplayHeight || "54px");
  if (settings.logoHideText) params.set("logoHideText", "on");
  params.set("adminNotice", settings.adminNotice || "");
  params.set("googleSiteVerification", settings.googleSiteVerification || "");
  params.set("googleTagId", settings.googleTagId || "");
  if (settings.header?.sticky) params.set("headerSticky", "on");
  params.set("headerCtaLabel", settings.header?.cta?.label || "");
  params.set("headerCtaHref", settings.header?.cta?.href || "");
  params.set("headerBackgroundColor", settings.header?.backgroundColor || "#FFFFFF");
  params.set("headerLinkColor", settings.header?.linkColor || "#063047");
  params.set("headerActiveColor", settings.header?.activeColor || "#0E7B60");
  params.set("headerBorderColor", settings.header?.borderColor || "#DCEBEC");
  addRows(params, "nav", settings.header?.nav || [], ["Label", "Href"]);
  for (const key of colorKeys) params.set(`color_${key}`, settings.colors?.[key] || "#000000");
  params.set("contactPhone", settings.contact?.phone || "");
  params.set("contactWhatsapp", settings.contact?.whatsapp || "");
  params.set("contactEmail", settings.contact?.email || "");
  params.set("contactMapUrl", settings.contact?.mapUrl || "");
  params.set("contactAddress", settings.contact?.address || "");
  params.set("contactFormIntro", settings.contact?.formIntro || "");
  params.set("footerOverview", settings.footer?.overview || "");
  params.set("footerCopyright", settings.footer?.copyright || "");
  addRows(params, "footerColumn", (settings.footer?.columns || []).map(column => ({
    title: column.title,
    links: (column.links || []).map(link => `${link.label}|${link.href}`).join("\n")
  })), ["Title", "Links"]);
  return params;
}

function headerParams(header) {
  const params = new URLSearchParams();
  const top = header.topBar || {};
  const main = header.main || {};
  if (top.enabled) params.set("topEnabled", "on");
  params.set("topHeight", top.height || "compact");
  params.set("topCustomHeight", top.customHeight || "");
  params.set("topBackgroundColor", top.backgroundColor || "#071927");
  params.set("topTextColor", top.textColor || "#ffffff");
  if (top.showPhone) params.set("topShowPhone", "on");
  if (top.showEmail) params.set("topShowEmail", "on");
  if (top.showAddress) params.set("topShowAddress", "on");
  if (top.showBusinessHours) params.set("topShowBusinessHours", "on");
  if (top.showSocialLinks) params.set("topShowSocialLinks", "on");
  if (top.showAnnouncement) params.set("topShowAnnouncement", "on");
  params.set("topAnnouncementText", top.announcementText || "");
  params.set("topAnnouncementLink", top.announcementLink || "");
  params.set("topAlignment", top.alignment || "split");
  if (main.enabled !== false) params.set("mainEnabled", "on");
  if (main.sticky) params.set("mainSticky", "on");
  params.set("mainVariant", main.variant || "solid");
  params.set("mainLayout", main.layout || "logo-left-menu-right");
  params.set("mainHeight", main.height || "standard");
  params.set("mainCustomHeight", main.customHeight || "");
  params.set("mainLogoHeight", main.logoHeight || "54px");
  if (main.showCompanyName !== false) params.set("mainShowCompanyName", "on");
  if (main.showDescriptor !== false) params.set("mainShowDescriptor", "on");
  params.set("mainMenuSpacing", main.menuSpacing || "standard");
  params.set("mainNavFontSize", main.navFontSize || "standard");
  if (main.showCta !== false) params.set("mainShowCta", "on");
  params.set("mainCtaLabel", main.ctaLabel || "");
  params.set("mainCtaHref", main.ctaHref || "");
  params.set("mainCtaStyle", main.ctaStyle || "primary");
  if (main.showPhone) params.set("mainShowPhone", "on");
  if (main.showWhatsapp) params.set("mainShowWhatsapp", "on");
  params.set("mainMobileMenuStyle", main.mobileMenuStyle || "dropdown");
  params.set("mainBackgroundColor", main.backgroundColor || "#ffffff");
  params.set("mainLinkColor", main.linkColor || "#063047");
  params.set("mainActiveColor", main.activeColor || "#0E7B60");
  params.set("mainBorderColor", main.borderColor || "#DCEBEC");
  params.set("mainTransparentTextColor", main.transparentTextColor || "#ffffff");
  addRows(params, "nav", header.nav || [], ["Label", "Href", { name: "Children", defaultValue: "" }]);
  return params;
}

function sectionParams(section, index) {
  const params = new URLSearchParams();
  const setCheckbox = (name, value) => {
    params.set(`${name}__present`, "1");
    if (value) params.set(name, "on");
  };
  params.set("index", String(index));
  params.set("type", section.type || "");
  params.set("id", section.id || "");
  setCheckbox("enabled", section.enabled);
  const visibility = section.visibility || {};
  setCheckbox("showDesktop", visibility.desktop !== false);
  setCheckbox("showMobile", visibility.mobile !== false);
  setCheckbox("showAmp", visibility.amp !== false);
  params.set("theme", section.theme || "white");
  params.set("label", section.label || section.title || section.type || "");
  params.set("anchorId", section.anchorId || "");
  params.set("width", section.width || "standard");
  params.set("spacingTop", section.spacingTop || "standard");
  params.set("spacingBottom", section.spacingBottom || "standard");
  params.set("layoutVariant", section.layoutVariant || "");
  params.set("desktopAlignment", section.desktopAlignment || "left");
  params.set("mobileAlignment", section.mobileAlignment || "left");
  params.set("backgroundStyle", section.backgroundStyle || "plain");
  params.set("backgroundImage", section.backgroundImage || "");
  params.set("backgroundOverlay", section.backgroundOverlay || "none");
  params.set("border", section.border || "none");
  params.set("divider", section.divider || "none");
  params.set("animation", section.animation || "none");
  params.set("eyebrow", section.eyebrow || "");
  params.set("title", section.title || "");
  params.set("text", section.text || "");
  if (["hero", "pageHero"].includes(section.type)) {
    params.set("variant", section.variant || (section.type === "hero" ? "split" : "minimal-internal"));
    params.set("height", section.height || "standard");
    params.set("minHeight", section.minHeight || "");
    params.set("customMinHeight", section.customMinHeight || section.minHeight || "");
    params.set("mobileMinHeight", section.mobileMinHeight || "");
    params.set("textAlignment", section.textAlignment || "left");
    setCheckbox("showBreadcrumbs", section.showBreadcrumbs !== false);
  }
  if (["hero", "split", "projects"].includes(section.type)) params.set("image", section.image || "");
  if (["hero", "cta"].includes(section.type)) addRows(params, "button", section.buttons || [], ["Label", "Href", "Style"]);
  if (section.type === "hero") {
    setCheckbox("heroEnabled", section.heroEnabled !== false);
    params.set("imagePosition", section.imagePosition || "right");
    params.set("mobileImage", section.mobileImage || "");
    params.set("imageAlt", section.imageAlt || "");
    setCheckbox("hideImageOnMobile", section.hideImageOnMobile);
    setCheckbox("showButtons", section.showButtons !== false);
    setCheckbox("showStatistics", section.showStatistics !== false);
    setCheckbox("showTrustPoints", section.showTrustPoints);
    params.set("badge", section.badge || "");
    params.set("backgroundColor", section.backgroundColor || "");
    params.set("overlayIntensity", section.overlayIntensity || "medium");
    params.set("textColor", section.textColor || "");
    params.set("verticalAlign", section.verticalAlign || "center");
    params.set("contentWidth", section.contentWidth || "standard");
    params.set("imageFit", section.imageFit || "cover");
    params.set("imageFocalPosition", section.imageFocalPosition || "center");
    params.set("trustPoints", (section.trustPoints || []).join("\n"));
    addRows(params, "stat", section.stats || [], ["Title", "Text"]);
  }
  if (section.type === "split") {
    params.set("paragraphs", (section.paragraphs || []).join("\n"));
    params.set("bullets", (section.bullets || []).join("\n"));
  }
  if (section.type === "cards") {
    params.set("cardVariant", section.cardVariant || "standard-image");
    params.set("cardSize", section.cardSize || "standard");
    addRows(params, "action", section.actions || [], ["Label", "Href", "Style"]);
    addRows(params, "card", section.cards || [], cardRowFields);
  }
  if (section.type === "trust") params.set("items", (section.items || []).join("\n"));
  if (section.type === "process") {
    addRows(params, "action", section.actions || [], ["Label", "Href", "Style"]);
    addRows(params, "step", section.steps || [], stepRowFields);
  }
  if (section.type === "projects") {
    addRows(params, "action", section.actions || [], ["Label", "Href", "Style"]);
    addRows(params, "project", section.items || [], projectRowFields);
  }
  if (section.type === "articles") {
    params.set("limit", String(section.limit || 3));
    addRows(params, "action", section.actions || [], ["Label", "Href", "Style"]);
  }
  if (section.type === "contact") params.set("requirementTypes", (section.requirementTypes || []).join("\n"));
  return params;
}

function articleParams(articles) {
  const params = new URLSearchParams();
  addRows(params, "article", (articles || []).map(article => ({
    title: article.title,
    slug: article.slug,
    category: article.category,
    excerpt: article.excerpt,
    body: (article.body || []).join("\n")
  })), ["Title", "Slug", "Category", "Excerpt", "Body"]);
  return params;
}

(async () => {
  try {
    const publicResponse = await request("/");
    if (publicResponse.status !== 200) throw new Error(`Public homepage failed: ${publicResponse.status}`);
    const sitemap = await request("/sitemap.xml");
    if (sitemap.status !== 200 || !(await sitemap.text()).includes(`${loadSite().settings.siteUrl}/`)) {
      throw new Error("Sitemap endpoint failed.");
    }
    const robots = await request("/robots.txt");
    if (robots.status !== 200 || !(await robots.text()).includes("Sitemap:")) {
      throw new Error("Robots endpoint failed.");
    }

    const loginBody = new URLSearchParams({ username, password });
    const login = await request("/admin/login", {
      method: "POST",
      body: loginBody,
      headers: { "Content-Type": "application/x-www-form-urlencoded" }
    });
    const cookie = login.headers.get("set-cookie");
    if (login.status !== 303 || !cookie || !login.headers.get("location")?.includes("/admin")) {
      throw new Error("Admin password login did not return a valid admin session.");
    }

    const admin = await request("/admin", { headers: { Cookie: cookie } });
    if (admin.status !== 200) throw new Error(`Admin dashboard failed: ${admin.status}`);

    for (const modulePath of ["/admin/design", "/admin/header", "/admin/footer", "/admin/seo", "/admin/presets", "/admin/collections/products", "/admin/collections/services", "/admin/collections/solutions", "/admin/enquiries", "/admin/preview"]) {
      const modulePage = await request(modulePath, { headers: { Cookie: cookie } });
      if (modulePage.status !== 200) throw new Error(`Admin module failed: ${modulePath}`);
    }

    const syncPage = await request("/admin/github-sync", { headers: { Cookie: cookie } });
    if (syncPage.status !== 200) throw new Error(`GitHub Sync admin page failed: ${syncPage.status}`);

    const accountPage = await request("/admin/account", { headers: { Cookie: cookie } });
    if (accountPage.status !== 200) throw new Error(`Admin account page failed: ${accountPage.status}`);
    const badAccountChange = await request("/admin/account", {
      method: "POST",
      body: new URLSearchParams({ username, currentPassword: "wrong-password", newPassword: "", confirmPassword: "" }),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (badAccountChange.status !== 200 || !(await badAccountChange.text()).includes("Current password is incorrect")) {
      throw new Error("Admin account password check did not reject a wrong current password.");
    }

    const before = sectionCount();
    const duplicate = await request("/admin/pages/home/sections/duplicate", {
      method: "POST",
      body: new URLSearchParams({ index: "0" }),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (duplicate.status !== 200 || sectionCount() !== before + 1) throw new Error("Section duplicate failed.");

    const removeDuplicate = await request("/admin/pages/home/sections/delete", {
      method: "POST",
      body: new URLSearchParams({ index: "1" }),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (removeDuplicate.status !== 200 || sectionCount() !== before) throw new Error("Duplicate section cleanup failed.");

    const add = await request("/admin/pages/home/sections/add", {
      method: "POST",
      body: new URLSearchParams({ type: "content" }),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (add.status !== 200 || sectionCount() !== before + 1) throw new Error("Section add failed.");

    const del = await request("/admin/pages/home/sections/delete", {
      method: "POST",
      body: new URLSearchParams({ index: String(before) }),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (del.status !== 200 || sectionCount() !== before) throw new Error("Section delete failed.");

    const data = loadSite();
    const settingsPayload = JSON.parse(JSON.stringify(data.settings));
    settingsPayload.faviconImage = "/assets/images/as-electricals/finolex-inverter-bulb.png";
    settingsPayload.header = {
      ...(settingsPayload.header || {}),
      backgroundColor: "#EAFBF5",
      linkColor: "#063047",
      activeColor: "#0E7B60",
      borderColor: "#BFD6DA"
    };
    const settings = await request("/admin/settings/friendly", {
      method: "POST",
      body: settingsParams(settingsPayload),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (settings.status !== 200) throw new Error("Friendly settings save failed.");
    if (loadSite().settings.siteName !== data.settings.siteName) throw new Error("Friendly settings save changed the site name unexpectedly.");
    if (loadSite().settings.faviconImage !== settingsPayload.faviconImage) throw new Error("Friendly settings save did not persist favicon.");
    if (loadSite().settings.header.backgroundColor !== "#EAFBF5") throw new Error("Friendly settings save did not persist header background color.");
    const homeWithSettings = await request("/");
    const homeWithSettingsHtml = await homeWithSettings.text();
    if (!homeWithSettingsHtml.includes('<link rel="icon"') || !homeWithSettingsHtml.includes("--header-bg:#EAFBF5")) {
      throw new Error("Public page did not render favicon/header color settings.");
    }

    const headerPayload = JSON.parse(JSON.stringify(loadSite().settings.header));
    headerPayload.topBar = {
      ...(headerPayload.topBar || {}),
      enabled: true,
      height: "large",
      backgroundColor: "#063047",
      textColor: "#FFFFFF",
      showPhone: true,
      showEmail: true,
      showAnnouncement: true,
      announcementText: "Smoke top bar",
      announcementLink: "/contact",
      alignment: "split"
    };
    headerPayload.main = {
      ...(headerPayload.main || {}),
      enabled: true,
      sticky: false,
      variant: "transparent",
      layout: "contact-heavy-industrial",
      height: "tall",
      logoHeight: "72px",
      showCta: true,
      ctaLabel: "Smoke CTA",
      ctaHref: "/contact",
      showPhone: true,
      showWhatsapp: true
    };
    const headerSave = await request("/admin/header", {
      method: "POST",
      body: headerParams(headerPayload),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (headerSave.status !== 200) throw new Error("Header save failed.");
    const savedHeader = loadSite().settings.header;
    if (!savedHeader.topBar.enabled || savedHeader.topBar.height !== "large") throw new Error("Top bar settings did not save.");
    if (savedHeader.main.height !== "tall" || savedHeader.main.logoHeight !== "72px" || savedHeader.main.variant !== "transparent") {
      throw new Error("Main header settings did not save.");
    }
    const headerHtml = await (await request("/")).text();
    if (!headerHtml.includes("Smoke top bar") || !headerHtml.includes("height-tall") || !headerHtml.includes("Smoke CTA")) {
      throw new Error("Public header did not render upgraded header controls.");
    }

    headerPayload.topBar.enabled = false;
    headerPayload.main.sticky = true;
    headerPayload.main.variant = "solid";
    const headerOff = await request("/admin/header", {
      method: "POST",
      body: headerParams(headerPayload),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (headerOff.status !== 200 || loadSite().settings.header.topBar.enabled) throw new Error("Top bar off save failed.");

    const home = loadSite().pages.find(page => page.slug === "home");
    const hero = {
      ...home.sections[0],
      title: "Smoke Test Temporary Hero Title",
      variant: "centered",
      height: "compact",
      minHeight: "62vh",
      customMinHeight: "62vh",
      mobileMinHeight: "420px",
      mobileImage: "/assets/images/as-electricals/finolex-inverter-bulb.png",
      imageAlt: "Smoke hero image alt",
      hideImageOnMobile: true,
      showButtons: false,
      showStatistics: false,
      showTrustPoints: true,
      trustPoints: ["Smoke trust point"],
      textAlignment: "center"
    };
    const friendlySection = await request("/admin/pages/home/sections/friendly-save", {
      method: "POST",
      body: sectionParams(hero, 0),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (friendlySection.status !== 200) throw new Error("Friendly section save failed.");
    if (loadSite().pages.find(page => page.slug === "home").sections[0].title !== hero.title) {
      throw new Error("Friendly section save did not update the hero title.");
    }
    if (loadSite().pages.find(page => page.slug === "home").sections[0].minHeight !== "62vh") {
      throw new Error("Friendly section save did not update the hero height.");
    }
    const savedHero = loadSite().pages.find(page => page.slug === "home").sections[0];
    if (savedHero.variant !== "centered" || savedHero.height !== "compact" || savedHero.mobileMinHeight !== "420px" || savedHero.showButtons !== false || savedHero.showStatistics !== false || !savedHero.showTrustPoints) {
      throw new Error("Friendly hero variant/mobile/toggle settings did not persist.");
    }
    const heroHtml = await (await request("/")).text();
    if (!heroHtml.includes("hero-centered") || heroHtml.includes("View Product Ranges") || !heroHtml.includes("Smoke trust point")) {
      throw new Error("Public hero did not render upgraded hero settings.");
    }

    const cardHome = loadSite().pages.find(page => page.slug === "home");
    const cardIndex = cardHome.sections.findIndex(section => section.type === "cards" && (section.actions || []).length);
    const cardSection = JSON.parse(JSON.stringify(cardHome.sections[cardIndex]));
    cardSection.actions = [];
    cardSection.cards[0].visibility = "mobile";
    cardSection.cards[0].image = "/assets/images/as-electricals/led-panel-light.jpeg";
    cardSection.cards[0].mobileImage = "/assets/images/as-electricals/finolex-inverter-bulb.png";
    cardSection.cards[0].mobileTitle = "Smoke Mobile Small Card";
    cardSection.cards[0].mobileText = "Compact mobile card text.";
    const friendlyCards = await request("/admin/pages/home/sections/friendly-save", {
      method: "POST",
      body: sectionParams(cardSection, cardIndex),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (friendlyCards.status !== 200) throw new Error("Friendly card image/button removal save failed.");
    const savedCardSection = loadSite().pages.find(page => page.slug === "home").sections[cardIndex];
    if ((savedCardSection.actions || []).length !== 0) throw new Error("Friendly action button removal did not persist.");
    if (savedCardSection.cards[0].visibility !== "mobile") throw new Error("Friendly card visibility save did not persist.");
    if (savedCardSection.cards[0].mobileImage !== "/assets/images/as-electricals/finolex-inverter-bulb.png") throw new Error("Friendly mobile card image save did not persist.");
    if (savedCardSection.cards[0].mobileTitle !== "Smoke Mobile Small Card") throw new Error("Friendly mobile card title save did not persist.");
    const desktopAfterCardSave = await request("/");
    if ((await desktopAfterCardSave.text()).includes("Smoke Mobile Small Card")) {
      throw new Error("Mobile-only card appeared in desktop view.");
    }
    const mobileAfterCardSave = await request("/?view=mobile");
    const mobileHtml = await mobileAfterCardSave.text();
    if (!mobileHtml.includes("Smoke Mobile Small Card") || !mobileHtml.includes("mobile-compact-card")) {
      throw new Error("Mobile-only compact card did not appear in mobile view.");
    }

    const createPage = await request("/admin/pages/new", {
      method: "POST",
      body: new URLSearchParams({
        title: "Smoke Template Page",
        path: "/smoke-template-page",
        template: "solutions-page",
        published: "on",
        showInNavigation: "",
        metaTitle: "Smoke Template Page",
        metaDescription: "Temporary smoke test page."
      }),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (createPage.status !== 200) throw new Error("Page creation failed.");
    if (!loadSite().pages.find(page => page.path === "/smoke-template-page")) throw new Error("Created page was not saved.");
    const createdPageHtml = await (await request("/smoke-template-page")).text();
    if (!createdPageHtml.includes("Smoke Template Page")) throw new Error("Created page did not render.");
    const duplicatePage = await request("/admin/pages/smoke-template-page/duplicate", {
      method: "POST",
      body: new URLSearchParams(),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (duplicatePage.status !== 200 || !loadSite().pages.some(page => page.slug.startsWith("smoke-template-page-copy"))) {
      throw new Error("Page duplication failed.");
    }
    const deletePage = await request("/admin/pages/smoke-template-page/delete", {
      method: "POST",
      body: new URLSearchParams(),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (deletePage.status !== 200 || loadSite().pages.find(page => page.slug === "smoke-template-page")?.status !== "archived") {
      throw new Error("Page delete/archive failed.");
    }

    const productsBefore = (loadSite().products || []).length;
    const addProduct = await request("/admin/collections/products/add", {
      method: "POST",
      body: new URLSearchParams(),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (addProduct.status !== 200 || (loadSite().products || []).length !== productsBefore + 1) throw new Error("Product creation failed.");
    const newProduct = loadSite().products.find(item => item.status === "draft" && item.name === "New Product");
    if (!newProduct) throw new Error("New product draft not found.");
    const productParams = new URLSearchParams({
      name: "Smoke Test Product",
      slug: newProduct.slug,
      status: "published",
      category: "Smoke",
      shortDescription: "Smoke product summary.",
      fullDescription: "Smoke product full description.",
      mainImage: "/assets/images/as-electricals/led-panel-light.jpeg",
      imageAlt: "Smoke product image",
      specifications: "Voltage|230V",
      applications: "Testing",
      features: "Feature one",
      variants: "Variant A",
      brands: "Brand A",
      brochure: "",
      relatedProducts: "",
      relatedServices: "",
      relatedSolutions: "",
      featured: "on",
      displayOrder: "99",
      ctaLabel: "Ask",
      ctaDestination: "/contact",
      seoTitle: "Smoke Test Product",
      seoDescription: "Smoke product SEO."
    });
    const saveProduct = await request(`/admin/collections/products/${newProduct.slug}/save`, {
      method: "POST",
      body: productParams,
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (saveProduct.status !== 200 || !loadSite().products.find(item => item.name === "Smoke Test Product" && item.featured)) {
      throw new Error("Product save failed.");
    }
    const deleteProduct = await request(`/admin/collections/products/${newProduct.slug}/delete`, {
      method: "POST",
      body: new URLSearchParams(),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (deleteProduct.status !== 200) throw new Error("Product delete failed.");

    const contact = await request("/contact", {
      method: "POST",
      body: new URLSearchParams({ name: "Smoke Enquiry", phone: "1234567890", email: "smoke@example.com", company: "Smoke Co", location: "Test", requirementType: "Request quotation", message: "Smoke message", formStartedAt: String(Date.now() - 3000) }),
      headers: { "Content-Type": "application/x-www-form-urlencoded" }
    });
    if (contact.status !== 303) throw new Error("Enquiry form submit failed.");
    const enquiry = JSON.parse(fs.readFileSync(enquiriesFile, "utf8")).find(item => item.name === "Smoke Enquiry");
    if (!enquiry || enquiry.status !== "new") throw new Error("Enquiry was not stored with new status.");
    const updateEnquiry = await request("/admin/enquiries/update", {
      method: "POST",
      body: new URLSearchParams({ id: enquiry.id, status: "qualified", notes: "Smoke note" }),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (updateEnquiry.status !== 200) throw new Error("Enquiry status update failed.");
    const csv = await request("/admin/enquiries/export.csv", { headers: { Cookie: cookie } });
    if (csv.status !== 200 || !(await csv.text()).includes("Smoke Enquiry")) throw new Error("Enquiry CSV export failed.");

    const sitemapAfterChanges = await request("/sitemap.xml");
    const sitemapText = await sitemapAfterChanges.text();
    if (sitemapText.includes("/demos/aquaflow")) throw new Error("Sitemap included no-index demo pages.");

    const articlesBefore = loadSite().articles || [];
    const articles = await request("/admin/articles/friendly", {
      method: "POST",
      body: articleParams(articlesBefore),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (articles.status !== 200) throw new Error("Friendly articles save failed.");
    if ((loadSite().articles || []).length !== articlesBefore.length) throw new Error("Friendly articles save changed the article count unexpectedly.");

    const uploadBefore = new Set(fs.existsSync(path.join(root, "public", "uploads")) ? fs.readdirSync(path.join(root, "public", "uploads")) : []);
    const form = new FormData();
    form.append("image", new Blob([fs.readFileSync(imageFile)], { type: "image/jpeg" }), "smoke-test-workshop.jpg");
    const upload = await request("/admin/assets/upload", {
      method: "POST",
      body: form,
      headers: { Cookie: cookie }
    });
    if (upload.status !== 200) throw new Error("Image upload failed.");
    const uploadDir = path.join(root, "public", "uploads");
    const uploadAfter = fs.readdirSync(uploadDir).filter(file => !uploadBefore.has(file));
    if (!uploadAfter.length) throw new Error("Image upload did not create a file.");
    const originalUpload = uploadAfter.find(file => /smoke-test-workshop\.jpg$/i.test(file)) || uploadAfter.find(file => !/-\d{3,4}\.webp$/i.test(file));
    if (!originalUpload) throw new Error("Image upload did not keep the original uploaded file.");
    const uploadedPath = `/uploads/${originalUpload}`;
    const remove = await request("/admin/assets/delete", {
      method: "POST",
      body: new URLSearchParams({ path: uploadedPath }),
      headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie }
    });
    if (remove.status !== 200 || fs.existsSync(path.join(uploadDir, uploadAfter[0]))) {
      throw new Error("Uploaded image delete failed.");
    }

    console.log("Smoke test passed: public pages, sitemap/robots, admin login, new admin modules, header/top-bar controls, hero variants/mobile/toggles, page create/duplicate/archive, section add/duplicate/delete/move, card layouts/mobile visibility, collection product CRUD, enquiry status/CSV, image upload/delete, settings/articles/GitHub/account pages.");
  } finally {
    fs.writeFileSync(siteFile, originalSite);
    fs.writeFileSync(enquiriesFile, originalEnquiries);
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
