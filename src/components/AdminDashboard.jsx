import { useEffect, useMemo, useState } from "react";
import {
  FiActivity, FiArrowLeft, FiAward, FiBox, FiCheck, FiChevronRight, FiGrid,
  FiEye, FiImage, FiLayers, FiLogOut, FiPlus, FiSave, FiSettings, FiShield,
  FiTrash2, FiUploadCloud, FiX,
} from "react-icons/fi";
import { adminRequest, fetchSites, refreshAdminCsrf } from "../api.js";
import "../dashboard.css";

const DASHBOARD_PATH = "/gh-ventures/dashboard/";

const resources = [
  {
    key: "sites", endpoint: "/admin/sites/", title: "Websites", singular: "website", icon: FiGrid, preview: "logo_url",
    description: "Brand pages, contact details, colors and hero content.", columns: ["name", "slug", "tagline", "is_published"],
    fields: [
      ["name", "Website name", "text", true], ["slug", "URL slug", "text", true], ["tagline", "Tagline", "text"],
      ["logo", "Brand logo", "image", false, "logo_url"], ["logo_alt", "Logo description", "text"],
      ["primary_color", "Primary color", "color"], ["accent_color", "Accent color", "color"],
      ["hero_title", "Hero heading", "text"], ["hero_copy", "Hero introduction", "textarea"],
      ["hero_image", "Hero image", "image", false, "hero_image_url"], ["hero_image_alt", "Hero image description", "text"],
      ["phone", "Phone", "tel"], ["whatsapp_number", "WhatsApp number", "tel"], ["email", "Email", "email"],
      ["office_address", "Office address", "textarea"], ["map_embed_url", "Map embed URL", "url"],
      ["is_published", "Visible on the website", "boolean"], ["sort_order", "Display order", "number"],
    ],
  },
  {
    key: "categories", endpoint: "/admin/categories/", title: "Categories", singular: "category", icon: FiLayers, preview: "image_url",
    description: "Top-level sections for Alexa and Bharat.", columns: ["name", "site", "slug", "is_active"],
    fields: [
      ["site", "Website", "relation:sites", true], ["name", "Category name", "text", true], ["slug", "URL slug", "text"],
      ["description", "Short description", "textarea"], ["hero_title", "Category heading", "text"],
      ["hero_copy", "Category introduction", "textarea"], ["image", "Category image", "image", false, "image_url"],
      ["image_alt", "Image description", "text"], ["icon_key", "Icon key (optional)", "text"],
      ["sort_order", "Display order", "number"], ["is_active", "Visible on the website", "boolean"],
    ],
  },
  {
    key: "subcategories", endpoint: "/admin/subcategories/", title: "Subcategories", singular: "subcategory", icon: FiLayers, preview: "image_url",
    description: "Nest service groups as deeply as your catalog needs.", columns: ["name", "category", "parent", "is_active"],
    fields: [
      ["category", "Category", "relation:categories", true], ["parent", "Parent group (optional)", "relation:parents"],
      ["name", "Group name", "text", true], ["slug", "URL slug", "text"], ["description", "Description", "textarea"],
      ["image", "Group image", "image", false, "image_url"], ["image_alt", "Image description", "text"],
      ["sort_order", "Display order", "number"], ["is_active", "Visible on the website", "boolean"],
    ],
  },
  {
    key: "services", endpoint: "/admin/services/", title: "Services & products", singular: "service", icon: FiBox, preview: "image_url",
    description: "Add service photos, prices, enquiry text and customer-facing details.", columns: ["title", "subcategory", "price", "is_active"],
    fields: [
      ["subcategory", "Service group", "relation:subcategories", true], ["title", "Service or product name", "text", true],
      ["slug", "URL slug", "text"], ["description", "Short description", "textarea"],
      ["detail_points", "Details (one point per line)", "textarea"], ["price", "Price (leave blank if not fixed)", "number"],
      ["image", "Service image", "image", false, "image_url"], ["image_alt", "Image description", "text"],
      ["whatsapp_message", "WhatsApp enquiry message", "textarea"], ["is_featured", "Feature this service", "boolean"],
      ["sort_order", "Display order", "number"], ["is_active", "Visible on the website", "boolean"],
    ],
  },
  {
    key: "banners", endpoint: "/admin/banners/", title: "Banners", singular: "banner", icon: FiImage, preview: "image_url",
    description: "Hero shows in the first carousel; Promotion shows below it; Category shows above that service grid. Tick Show on homepage for Hero or Promotion.", columns: ["title", "site", "placement", "category", "is_active"],
    fields: [
      ["site", "Website", "relation:sites", true], ["category", "Category banner (optional)", "relation:categories"],
      ["placement", "Where to show it", "choice:hero,promo,category", true],
      ["title", "Banner heading", "text", true], ["body", "Banner text", "textarea"],
      ["image", "Banner image", "image", false, "image_url"], ["image_alt", "Image description", "text"],
      ["button_label", "Button label", "text"], ["button_url", "Button destination", "text"],
      ["show_on_homepage", "Show on homepage", "boolean"], ["sort_order", "Slide order", "number"],
      ["is_active", "Visible on the website", "boolean"],
    ],
  },
  {
    key: "sections", endpoint: "/admin/sections/", title: "Page content", singular: "content section", icon: FiActivity, preview: "image_url",
    description: "Manage About, policies, contact and other editable page sections.", columns: ["title", "site", "section_key", "is_active"],
    fields: [
      ["site", "Website", "relation:sites", true], ["section_key", "Section key", "text", true],
      ["title", "Section heading", "text", true], ["body", "Section content", "textarea"],
      ["image", "Section image", "image", false, "image_url"], ["image_alt", "Image description", "text"],
      ["sort_order", "Display order", "number"], ["is_active", "Visible on the website", "boolean"],
    ],
  },
  {
    key: "partners", endpoint: "/admin/partners/", title: "Brands & partners", singular: "brand or partner", icon: FiAward, preview: "image_url",
    description: "Maintain the brand and partner strip shown on the website.", columns: ["name", "site", "kind", "is_active"],
    fields: [
      ["site", "Website", "relation:sites", true], ["name", "Name", "text", true],
      ["kind", "Type", "choice:repair,service,other", true], ["image", "Logo or image", "image", false, "image_url"],
      ["image_alt", "Image description", "text"], ["website_url", "Website URL", "url"],
      ["sort_order", "Display order", "number"], ["is_active", "Visible on the website", "boolean"],
    ],
  },
  {
    key: "reviews", endpoint: "/admin/reviews/", title: "Client reviews", singular: "review", icon: FiAward, preview: "image_url",
    description: "Publish genuine customer reviews on the Alexa homepage.", columns: ["customer_name", "site", "service_name", "rating", "is_active"],
    fields: [
      ["site", "Website", "relation:sites", true], ["customer_name", "Customer name", "text", true],
      ["service_name", "Service", "text"], ["location", "Location", "text"],
      ["quote", "Review", "textarea", true], ["rating", "Rating (1 to 5)", "number", true],
      ["image", "Customer image (optional)", "image", false, "image_url"], ["image_alt", "Image description", "text"],
      ["sort_order", "Display order", "number"], ["is_active", "Visible on the website", "boolean"],
    ],
  },
];

const disabledSections = new Set(["sections"]);

const navItems = [
  { key: "overview", label: "Overview", icon: FiGrid },
  ...resources.filter(({ key }) => key !== "sites").map(({ key, title, icon }) => ({ key, label: title, icon, disabled: disabledSections.has(key) })),
];

function displayName(type, item, data) {
  if (!item) return "—";
  if (type === "sites") return item.name;
  if (type === "categories") return `${data.sites?.find((site) => site.id === item.site)?.name || "Website"} / ${item.name}`;
  if (type === "subcategories") return `${displayName("categories", data.categories?.find((category) => category.id === item.category), data)} / ${item.name}`;
  if (type === "services") return `${displayName("subcategories", data.subcategories?.find((group) => group.id === item.subcategory), data)} / ${item.title}`;
  return item.name || item.title || item.customer_name || item.section_key || "Untitled";
}

function groupPath(group, groups, categories) {
  const names = [];
  let current = group;
  const seen = new Set();
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    names.unshift(current.name);
    current = groups.find((candidate) => candidate.id === current.parent);
  }
  const category = categories.find((candidate) => candidate.id === group?.category);
  return [category?.name, ...names].filter(Boolean).join(" / ");
}

function getCellValue(key, item, data) {
  const value = item[key];
  if (key === "site") return data.sites?.find((site) => site.id === value)?.name || "—";
  if (key === "category") return data.categories?.find((category) => category.id === value)?.name || "—";
  if (key === "parent") return data.subcategories?.find((group) => group.id === value)?.name || "Root";
  if (key === "subcategory") return data.subcategories?.find((group) => group.id === value)?.name || "—";
  if (typeof value === "boolean") return value ? "Active" : "Hidden";
  if (value === null || value === undefined || value === "") return "—";
  return value;
}

function viewFieldValue(key, item, data) {
  const value = item[key];
  if (key === "site") return data.sites?.find((site) => site.id === value)?.name || "—";
  if (key === "category") return data.categories?.find((category) => category.id === value)?.name || "—";
  if (key === "parent") return data.subcategories?.find((group) => group.id === value)?.name || "Root group";
  if (key === "subcategory") return groupPath(data.subcategories?.find((group) => group.id === value), data.subcategories || [], data.categories || []) || "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return value || "—";
}

function initialValues(resource, item) {
  return Object.fromEntries(resource.fields.map(([name, , type]) => {
    const value = item?.[name];
    if (type === "image") return [name, null];
    if (type === "boolean") return [name, item ? Boolean(value) : ["is_active", "is_published"].includes(name)];
    if (type.startsWith("choice:")) return [name, value ?? type.slice(7).split(",")[0]];
    if (name === "rating") return [name, value ?? 5];
    if (name === "sort_order") return [name, value ?? 0];
    return [name, value ?? ""];
  }));
}

async function optimizeImageUpload(file) {
  if (!file || typeof createImageBitmap !== "function") return file;
  if (file.size > 32 * 1024 * 1024) throw new Error("Choose an image smaller than 32 MB before compression.");
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This image could not be opened. Try a JPG, PNG or WebP file.");
  }
  const largestSide = Math.max(bitmap.width, bitmap.height);
  if (largestSide <= 1600 && file.size <= 350 * 1024) {
    bitmap.close();
    return file;
  }
  const scale = Math.min(1, 1600 / largestSide);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) {
    bitmap.close();
    throw new Error("Image compression is unavailable in this browser.");
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.82));
  if (!blob) throw new Error("The image could not be compressed. Please try another file.");
  if (blob.size > 5 * 1024 * 1024) throw new Error("The compressed image is still over 5 MB. Choose a smaller image.");
  if (blob.size >= file.size && largestSide <= 1600) return file;
  const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
  return new File([blob], `${baseName}.webp`, { type: "image/webp", lastModified: Date.now() });
}

function DashboardImage({ src, alt, className, placeholderClassName, showMessage = false, loading = "lazy" }) {
  const [failedSource, setFailedSource] = useState(null);
  const failed = Boolean(src && failedSource === src);

  if (!src || failed) {
    const message = src ? "Stored image could not be loaded" : "No image saved for this record";
    return (
      <span className={placeholderClassName} role="status" aria-label={message} title={message}>
        <FiImage aria-hidden="true" />
        {showMessage && <small>{message}</small>}
      </span>
    );
  }

  return <img className={className} src={src} alt={alt || ""} loading={loading} onError={() => setFailedSource(src)} />;
}

function DashboardLogin({ onAuthenticated }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [ventureLogo, setVentureLogo] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchSites(controller.signal)
      .then((sites) => setVentureLogo(sites.find((site) => site.slug === "gh-ventures")?.logo_url || null))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await refreshAdminCsrf();
      const result = await adminRequest("/admin/auth/login/", {
        method: "POST",
        body: { username, password },
      });
      await refreshAdminCsrf();
      onAuthenticated(result.username);
      window.location.assign(DASHBOARD_PATH);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="dashboard-login-page">
      <div className="dashboard-login-card">
        <a className="dashboard-login-brand" href="/" aria-label="G&H Ventures home">
          {ventureLogo ? <DashboardImage src={ventureLogo} alt="G&H Ventures" className="dashboard-login-logo" loading="eager" /> : <strong>G&amp;H VENTURES</strong>}
        </a>
        <span className="dashboard-login-icon"><FiShield /></span>
        <p className="dashboard-eyebrow">PRIVATE ADMIN ACCESS</p>
        <h1>G&amp;H Ventures Dashboard</h1>
        <p className="dashboard-login-copy">Sign in with the superuser account created for this project.</p>
        <form onSubmit={submit} className="dashboard-login-form">
          <label>Username<input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required /></label>
          <label>Password<input autoComplete="current-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          {error && <p className="dashboard-form-error" role="alert">{error}</p>}
          <button className="dashboard-primary-button" type="submit" disabled={saving}>{saving ? "Signing in…" : "Sign in to dashboard"}</button>
        </form>
        <a className="dashboard-back-link" href="/"><FiArrowLeft /> Return to the public website</a>
      </div>
    </main>
  );
}

function RecordViewer({ resource, item, data, onClose }) {
  return (
    <div className="dashboard-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dashboard-viewer" role="dialog" aria-modal="true" aria-labelledby="viewer-title">
        <header className="dashboard-editor-header">
          <div><p className="dashboard-eyebrow">RECORD DETAILS</p><h2 id="viewer-title">{item.name || item.title || item.section_key || resource.singular}</h2></div>
          <button className="dashboard-icon-button" type="button" onClick={onClose} aria-label="Close details"><FiX /></button>
        </header>
        <div className="dashboard-viewer-content">
          {resource.fields.filter(([, , type]) => type === "image").map(([name, label, , , previewKey]) => {
            const imageUrl = item[previewKey || "image_url"] || (name === "logo" ? item.logo_url : name === "hero_image" ? item.hero_image_url : null);
            const imageAlt = item[`${name}_alt`] || item.logo_alt || item.title || item.name || label;
            return (
              <figure className="dashboard-view-image" key={name}>
                <DashboardImage
                  src={imageUrl}
                  alt={imageAlt}
                  className="dashboard-view-image-preview"
                  placeholderClassName="dashboard-view-image-placeholder"
                  showMessage
                  loading="eager"
                />
                <figcaption>{label}</figcaption>
                {imageUrl && <a href={imageUrl} target="_blank" rel="noreferrer">Open original image</a>}
              </figure>
            );
          })}
          <dl className="dashboard-view-fields">
            {resource.fields.filter(([, , type]) => type !== "image").map(([name, label, type]) => (
              <div className={type === "textarea" ? "is-wide" : ""} key={name}><dt>{label}</dt><dd className={name === "detail_points" || type === "textarea" ? "preserve-lines" : ""}>{viewFieldValue(name, item, data)}</dd></div>
            ))}
          </dl>
        </div>
        <footer className="dashboard-editor-footer"><button className="dashboard-secondary-button" type="button" onClick={onClose}>Close</button></footer>
      </section>
    </div>
  );
}

function RecordEditor({ resource, item, data, onClose, onSaved }) {
  const [values, setValues] = useState(() => initialValues(resource, item));
  const [compressing, setCompressing] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const editing = Boolean(item);

  function update(name, value) {
    setValues((previous) => ({ ...previous, [name]: value }));
    if (name === "site") {
      setValues((previous) => ({ ...previous, site: value, category: "" }));
    }
    if (name === "category") {
      setValues((previous) => ({ ...previous, category: value, parent: "" }));
    }
  }

  async function chooseImage(name, file) {
    if (!file) {
      update(name, null);
      return;
    }
    setCompressing((previous) => ({ ...previous, [name]: true }));
    setError("");
    try {
      update(name, await optimizeImageUpload(file));
    } catch (compressionError) {
      update(name, null);
      setError(compressionError.message);
    } finally {
      setCompressing((previous) => ({ ...previous, [name]: false }));
    }
  }

  function relationOptions(type) {
    if (type === "relation:sites") {
      const sites = data.sites || [];
      return ["categories", "banners"].includes(resource.key) ? sites.filter((site) => site.slug !== "gh-ventures") : sites;
    }
    if (type === "relation:categories") {
      const selectedSite = Number(values.site);
      return (data.categories || []).filter((category) => !selectedSite || category.site === selectedSite);
    }
    if (type === "relation:subcategories") return data.subcategories || [];
    if (type === "relation:parents") {
      const categoryId = Number(values.category);
      return (data.subcategories || []).filter((group) => group.category === categoryId && group.id !== item?.id);
    }
    return [];
  }

  function optionLabel(type, option) {
    if (type === "relation:sites") return option.name;
    if (type === "relation:categories") return `${data.sites?.find((site) => site.id === option.site)?.name || "Website"} / ${option.name}`;
    if (type === "relation:subcategories") return groupPath(option, data.subcategories || [], data.categories || []);
    if (type === "relation:parents") return groupPath(option, data.subcategories || [], data.categories || []);
    return option.name;
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const payload = new FormData();
    resource.fields.forEach(([name, , type]) => {
      const value = values[name];
      if (type === "image") {
        if (value instanceof File) payload.append(name, value);
      } else if (type === "boolean") {
        payload.append(name, value ? "true" : "false");
      } else {
        payload.append(name, value === null ? "" : String(value));
      }
    });
    try {
      await adminRequest(`${resource.endpoint}${editing ? `${item.id}/` : ""}`, {
        method: editing ? "PATCH" : "POST",
        body: payload,
      });
      await onSaved();
      onClose();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  function fieldControl([name, label, type, required, previewKey]) {
    const common = {
      id: `record-${name}`,
      name,
      required: Boolean(required),
      value: values[name] ?? "",
      onChange: (event) => update(name, event.target.value),
    };
    const relation = type.startsWith("relation:");
    const isImage = type === "image";
    const currentImage = previewKey ? item?.[previewKey] : item?.image_url;
    return (
      <label className={`dashboard-field${type === "textarea" ? " is-wide" : ""}${type === "boolean" ? " is-checkbox" : ""}`} key={name} htmlFor={common.id}>
        {type === "boolean" ? (
          <><input id={common.id} type="checkbox" checked={Boolean(values[name])} onChange={(event) => update(name, event.target.checked)} /><span>{label}</span></>
        ) : isImage ? (
          <>
            <span>{label}</span>
            {currentImage && !values[name] && <img className="dashboard-image-preview" src={currentImage} alt="Current upload" />}
            {values[name] instanceof File && <small>Selected: {values[name].name}</small>}
            <span className="dashboard-upload-control"><FiUploadCloud /> {compressing[name] ? "Preparing image…" : "Choose image"}<input id={common.id} type="file" accept="image/jpeg,image/png,image/webp" disabled={compressing[name]} onChange={(event) => chooseImage(name, event.target.files?.[0] || null)} /></span>
            {values[name] instanceof File && <small>Ready: {values[name].name} · {(values[name].size / 1024).toFixed(0)} KB</small>}
            <small>Large images are resized to max 1600 px and compressed before upload. JPG, PNG or WebP; leave empty to keep the current image.</small>
          </>
        ) : type === "textarea" ? (
          <><span>{label}</span><textarea {...common} rows={name === "detail_points" ? 5 : 3} placeholder={name === "detail_points" ? "One point per line" : "Write the content shown on the website"} /></>
        ) : relation ? (
          <><span>{label}</span><select {...common}><option value="">{required ? "Choose one" : "None"}</option>{relationOptions(type).map((option) => <option key={option.id} value={option.id}>{optionLabel(type, option)}</option>)}</select></>
        ) : type.startsWith("choice:") ? (
          <><span>{label}</span><select {...common}>{type.slice(7).split(",").map((choice) => <option key={choice} value={choice}>{choice.replaceAll("_", " ")}</option>)}</select></>
        ) : (
          <><span>{label}</span><input {...common} type={type === "number" ? "number" : type} step={type === "number" ? "any" : undefined} /></>
        )}
      </label>
    );
  }

  return (
    <div className="dashboard-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dashboard-editor" role="dialog" aria-modal="true" aria-labelledby="editor-title">
        <header className="dashboard-editor-header">
          <div><p className="dashboard-eyebrow">{editing ? "EDIT EXISTING" : "ADD TO CATALOG"}</p><h2 id="editor-title">{editing ? `Edit ${resource.singular}` : `New ${resource.singular}`}</h2></div>
          <button className="dashboard-icon-button" type="button" onClick={onClose} aria-label="Close editor"><FiX /></button>
        </header>
        <form onSubmit={submit}>
          <div className="dashboard-form-grid">{resource.fields.map(fieldControl)}</div>
          {error && <p className="dashboard-form-error" role="alert">{error}</p>}
          <footer className="dashboard-editor-footer">
            <button className="dashboard-secondary-button" type="button" onClick={onClose}>Cancel</button>
            <button className="dashboard-primary-button" type="submit" disabled={saving || Object.values(compressing).some(Boolean)}><FiSave /> {saving ? "Saving…" : Object.values(compressing).some(Boolean) ? "Preparing image…" : editing ? "Save changes" : "Create"}</button>
          </footer>
        </form>
      </section>
    </div>
  );
}

function DashboardHome({ data, onSelect }) {
  const visibleCounts = [
    ["categories", "Categories", FiLayers], ["subcategories", "Service groups", FiLayers],
    ["services", "Services & products", FiBox],
    ["banners", "Banners", FiImage],
  ];
  return (
    <>
      <div className="dashboard-welcome">
        <div><p className="dashboard-eyebrow">CONTENT MANAGEMENT</p><h1>Good to see you.</h1><p>Manage the Alexa and Bharat websites, service catalog, images and page content from one place.</p></div>
        <span className="dashboard-welcome-mark"><FiShield /></span>
      </div>
      <div className="dashboard-stat-grid">
        {visibleCounts.map(([key, label, Icon]) => <article className="dashboard-stat-card" key={key}><span><Icon /></span><small>{label}</small><strong>{data[key]?.length ?? 0}</strong></article>)}
      </div>
      <section className="dashboard-home-panel">
        <div className="dashboard-panel-heading"><div><p className="dashboard-eyebrow">QUICK ACCESS</p><h2>Manage your websites</h2></div></div>
        <div className="dashboard-quick-grid">
          {resources.filter(({ key }) => key !== "sites").slice(0, 5).map(({ key, title, description, icon: Icon }) => <button className="dashboard-quick-card" type="button" key={key} disabled={disabledSections.has(key)} onClick={() => onSelect(key)}><span><Icon /></span><strong>{title}</strong><small>{description}</small><FiChevronRight className="dashboard-quick-arrow" /></button>)}
        </div>
      </section>
      <p className="dashboard-superuser-note"><FiShield /> This dashboard is restricted to active superuser accounts.</p>
    </>
  );
}

export default function AdminDashboard() {
  const loginOnly = window.location.pathname.replace(/\/+$/, "") === `${DASHBOARD_PATH.replace(/\/+$/, "")}/login`;
  const [checkingSession, setCheckingSession] = useState(true);
  const [username, setUsername] = useState("");
  const [currentPage, setCurrentPage] = useState("overview");
  const [data, setData] = useState({});
  const [loadError, setLoadError] = useState("");
  const [loadingData, setLoadingData] = useState(false);
  const [editor, setEditor] = useState(null);
  const [viewer, setViewer] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [busyDelete, setBusyDelete] = useState(null);

  useEffect(() => {
    adminRequest("/admin/auth/session/")
      .then((session) => {
        if (session.authenticated) {
          setUsername(session.username);
          if (loginOnly) window.location.replace(DASHBOARD_PATH);
        } else if (!loginOnly) {
          window.location.replace(`${DASHBOARD_PATH}login/`);
        }
      })
      .catch(() => {
        if (!loginOnly) window.location.replace(`${DASHBOARD_PATH}login/`);
      })
      .finally(() => setCheckingSession(false));
  }, [loginOnly]);

  async function loadData() {
    setLoadingData(true);
    setLoadError("");
    try {
      const records = await Promise.all(resources.map(async (resource) => [
        resource.key,
        await adminRequest(resource.endpoint),
      ]));
      setData(Object.fromEntries(records));
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoadingData(false);
    }
  }

  useEffect(() => {
    if (!checkingSession && username && !loginOnly) loadData();
  }, [checkingSession, username, loginOnly]);

  const resource = resources.find((entry) => entry.key === currentPage);
  const selectPage = (key) => {
    if (disabledSections.has(key)) return;
    setCurrentPage(key);
    setSearchText("");
  };
  const visibleItems = useMemo(() => {
    const rows = data[resource?.key] || [];
    const query = searchText.trim().toLowerCase();
    if (!query) return rows;
    return rows.filter((item) => JSON.stringify(item).toLowerCase().includes(query));
  }, [data, resource, searchText]);

  async function deleteItem(item) {
    if (!window.confirm(`Delete “${item.name || item.title || item.section_key}”? Related catalog content may also be removed.`)) return;
    setBusyDelete(item.id);
    try {
      await adminRequest(`${resource.endpoint}${item.id}/`, { method: "DELETE" });
      await loadData();
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setBusyDelete(null);
    }
  }

  async function signOut() {
    try { await adminRequest("/admin/auth/logout/", { method: "POST" }); } catch { /* Session can already be expired. */ }
    window.location.assign(`${DASHBOARD_PATH}login/`);
  }

  if (checkingSession) return <main className="dashboard-loading"><span />Checking admin access…</main>;
  if (!username && loginOnly) return <DashboardLogin onAuthenticated={setUsername} />;
  if (!username) return <main className="dashboard-loading"><span />Opening secure sign in…</main>;

  return (
    <main className="dashboard-app">
      <aside className="dashboard-sidebar">
        <a className="dashboard-side-brand" href="/" aria-label="G&H Ventures home">
          <DashboardImage
            src={data.sites?.find((site) => site.slug === "gh-ventures")?.logo_url}
            alt="G&H Ventures"
            className="dashboard-side-logo"
            placeholderClassName="dashboard-side-logo-placeholder"
            loading="eager"
          />
          <span><strong>G&amp;H VENTURES</strong><small>CONTENT DASHBOARD</small></span>
        </a>
        <div className="dashboard-side-label">WORKSPACE</div>
        <nav className="dashboard-side-nav" aria-label="Dashboard sections">
          {navItems.map(({ key, label, icon: Icon, disabled }) => <button type="button" key={key} className={currentPage === key ? "is-active" : ""} disabled={disabled} onClick={() => selectPage(key)}><Icon /><span>{label}</span>{currentPage === key && <FiChevronRight className="dashboard-nav-chevron" />}</button>)}
        </nav>
        <div className="dashboard-sidebar-footer"><span className="dashboard-user-avatar">{username.slice(0, 1).toUpperCase()}</span><span className="dashboard-user-name"><strong>{username}</strong><small>Superuser</small></span><button type="button" onClick={signOut} aria-label="Sign out"><FiLogOut /></button></div>
      </aside>
      <section className="dashboard-main">
        <header className="dashboard-topbar"><div><span>G&amp;H VENTURES</span><FiChevronRight /><strong>{resource?.title || "Overview"}</strong></div><div className="dashboard-topbar-actions"><a href="/" target="_blank" rel="noreferrer"><FiArrowLeft /> View website</a><span className="dashboard-secure-badge"><FiShield /> Superuser</span></div></header>
        <div className="dashboard-content">
          {loadError && <div className="dashboard-alert" role="alert">{loadError}<button type="button" onClick={() => setLoadError("")} aria-label="Dismiss"><FiX /></button></div>}
          {currentPage === "overview" ? <DashboardHome data={data} onSelect={selectPage} /> : (
            <>
              <div className="dashboard-page-heading"><div><p className="dashboard-eyebrow">CONTENT LIBRARY</p><h1>{resource.title}</h1><p>{resource.description}</p></div>{resource.key !== "sites" && <button className="dashboard-primary-button" type="button" onClick={() => setEditor({ resource, item: null })}><FiPlus /> Add {resource.singular}</button>}</div>
              <section className="dashboard-table-panel">
                <div className="dashboard-table-toolbar"><div><strong>{data[resource.key]?.length ?? 0} {resource.key === "banners" ? "banners" : "records"}</strong><span>{searchText ? `Showing ${visibleItems.length} matching records.` : `All ${resource.title.toLowerCase()} are listed below.`}</span></div><label className="dashboard-table-search"><span>Filter records</span><input type="search" placeholder="Search this list…" value={searchText} onChange={(event) => setSearchText(event.target.value)} /></label></div>
                {loadingData ? <div className="dashboard-empty"><span />Loading records…</div> : visibleItems.length ? (
                  <div className="dashboard-table-scroll"><table><thead><tr>{resource.preview && <th>Image</th>}{resource.columns.map((column) => <th key={column}>{column.replaceAll("_", " ")}</th>)}<th className="dashboard-actions-heading">Actions</th></tr></thead><tbody>
                    {visibleItems.map((item) => {
                      const imageUrl = item[resource.preview] || (resource.key === "sites" ? item.hero_image_url : null);
                      const imageAlt = item.image_alt || item.logo_alt || item.title || item.name || "Uploaded image";
                      return (
                        <tr key={item.id}>
                          {resource.preview && <td>
                            {imageUrl ? (
                              <a href={imageUrl} target="_blank" rel="noreferrer">
                                <DashboardImage src={imageUrl} alt={imageAlt} className="dashboard-record-thumbnail" placeholderClassName="dashboard-no-thumbnail" />
                              </a>
                            ) : <DashboardImage src={null} alt={imageAlt} placeholderClassName="dashboard-no-thumbnail" />}
                          </td>}
                          {resource.columns.map((column) => <td key={column}>{typeof item[column] === "boolean" ? <span className={`dashboard-status${item[column] ? " is-live" : ""}`}><i />{getCellValue(column, item, data)}</span> : <span className={column === "name" || column === "title" ? "dashboard-cell-strong" : ""}>{getCellValue(column, item, data)}</span>}</td>)}
                          <td><div className="dashboard-row-actions"><button type="button" onClick={() => setViewer({ resource, item })}><FiEye /> View</button>{resource.key !== "sites" && <><button type="button" onClick={() => setEditor({ resource, item })}><FiSettings /> Edit</button><button className="is-delete" type="button" onClick={() => deleteItem(item)} disabled={busyDelete === item.id} aria-label={`Delete ${item.name || item.title || "record"}`}><FiTrash2 /></button></>}</div></td>
                        </tr>
                      );
                    })}
                  </tbody></table></div>
                ) : <div className="dashboard-empty"><FiCheck />No records yet. Use “Add {resource.singular}” to create the first one.</div>}
              </section>
            </>
          )}
        </div>
      </section>
      {editor && <RecordEditor resource={editor.resource} item={editor.item} data={data} onClose={() => setEditor(null)} onSaved={loadData} />}
      {viewer && <RecordViewer resource={viewer.resource} item={viewer.item} data={data} onClose={() => setViewer(null)} />}
    </main>
  );
}
