import { useEffect, useMemo, useState } from "react";
import {
  FiActivity, FiArrowLeft, FiAward, FiBox, FiCheck, FiChevronRight, FiGrid,
  FiImage, FiLayers, FiLogOut, FiPlus, FiSave, FiSettings, FiShield,
  FiTrash2, FiUploadCloud, FiX,
} from "react-icons/fi";
import { adminRequest, refreshAdminCsrf } from "../api.js";
import "../dashboard.css";

const DASHBOARD_PATH = "/gh-ventures/dashboard/";

const resources = [
  {
    key: "sites", endpoint: "/admin/sites/", title: "Websites", singular: "website", icon: FiGrid,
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
    key: "categories", endpoint: "/admin/categories/", title: "Categories", singular: "category", icon: FiLayers,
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
    key: "subcategories", endpoint: "/admin/subcategories/", title: "Subcategories", singular: "subcategory", icon: FiLayers,
    description: "Nest service groups as deeply as your catalog needs.", columns: ["name", "category", "parent", "is_active"],
    fields: [
      ["category", "Category", "relation:categories", true], ["parent", "Parent group (optional)", "relation:parents"],
      ["name", "Group name", "text", true], ["slug", "URL slug", "text"], ["description", "Description", "textarea"],
      ["image", "Group image", "image", false, "image_url"], ["image_alt", "Image description", "text"],
      ["sort_order", "Display order", "number"], ["is_active", "Visible on the website", "boolean"],
    ],
  },
  {
    key: "services", endpoint: "/admin/services/", title: "Services & products", singular: "service", icon: FiBox,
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
    key: "banners", endpoint: "/admin/banners/", title: "Banners", singular: "banner", icon: FiImage,
    description: "Manage homepage slides and category banners.", columns: ["title", "site", "category", "show_on_homepage", "is_active"],
    fields: [
      ["site", "Website", "relation:sites", true], ["category", "Category (optional)", "relation:categories"],
      ["title", "Banner heading", "text", true], ["body", "Banner text", "textarea"],
      ["image", "Banner image", "image", false, "image_url"], ["image_alt", "Image description", "text"],
      ["button_label", "Button label", "text"], ["button_url", "Button destination", "text"],
      ["show_on_homepage", "Show on homepage", "boolean"], ["sort_order", "Slide order", "number"],
      ["is_active", "Visible on the website", "boolean"],
    ],
  },
  {
    key: "sections", endpoint: "/admin/sections/", title: "Page content", singular: "content section", icon: FiActivity,
    description: "Manage About, policies, contact and other editable page sections.", columns: ["title", "site", "section_key", "is_active"],
    fields: [
      ["site", "Website", "relation:sites", true], ["section_key", "Section key", "text", true],
      ["title", "Section heading", "text", true], ["body", "Section content", "textarea"],
      ["image", "Section image", "image", false, "image_url"], ["image_alt", "Image description", "text"],
      ["sort_order", "Display order", "number"], ["is_active", "Visible on the website", "boolean"],
    ],
  },
  {
    key: "partners", endpoint: "/admin/partners/", title: "Brands & partners", singular: "brand or partner", icon: FiAward,
    description: "Maintain the brand and partner strip shown on the website.", columns: ["name", "site", "kind", "is_active"],
    fields: [
      ["site", "Website", "relation:sites", true], ["name", "Name", "text", true],
      ["kind", "Type", "choice:repair,service,other", true], ["image", "Logo or image", "image", false, "image_url"],
      ["image_alt", "Image description", "text"], ["website_url", "Website URL", "url"],
      ["sort_order", "Display order", "number"], ["is_active", "Visible on the website", "boolean"],
    ],
  },
];

const navItems = [
  { key: "overview", label: "Overview", icon: FiGrid },
  ...resources.map(({ key, title, icon }) => ({ key, label: title, icon })),
];

function displayName(type, item, data) {
  if (!item) return "—";
  if (type === "sites") return item.name;
  if (type === "categories") return `${data.sites?.find((site) => site.id === item.site)?.name || "Website"} / ${item.name}`;
  if (type === "subcategories") return `${displayName("categories", data.categories?.find((category) => category.id === item.category), data)} / ${item.name}`;
  if (type === "services") return `${displayName("subcategories", data.subcategories?.find((group) => group.id === item.subcategory), data)} / ${item.title}`;
  return item.name || item.title || item.section_key || "Untitled";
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

function initialValues(resource, item) {
  return Object.fromEntries(resource.fields.map(([name, , type]) => {
    const value = item?.[name];
    if (type === "image") return [name, null];
    if (type === "boolean") return [name, item ? Boolean(value) : ["is_active", "is_published"].includes(name)];
    if (name === "sort_order") return [name, value ?? 0];
    return [name, value ?? ""];
  }));
}

function DashboardLogin({ onAuthenticated }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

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
          <img src="/brands/gh-ventures.png" alt="G&H Ventures" />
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

function RecordEditor({ resource, item, data, onClose, onSaved }) {
  const [values, setValues] = useState(() => initialValues(resource, item));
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

  function relationOptions(type) {
    if (type === "relation:sites") return data.sites || [];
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
            <span className="dashboard-upload-control"><FiUploadCloud /> Choose image<input id={common.id} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => update(name, event.target.files?.[0] || null)} /></span>
            <small>Upload a JPG, PNG or WebP image up to 5 MB. Leave empty to keep the current image.</small>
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
            <button className="dashboard-primary-button" type="submit" disabled={saving}><FiSave /> {saving ? "Saving…" : editing ? "Save changes" : "Create"}</button>
          </footer>
        </form>
      </section>
    </div>
  );
}

function DashboardHome({ data, onSelect }) {
  const visibleCounts = [
    ["sites", "Websites", FiGrid], ["categories", "Categories", FiLayers],
    ["subcategories", "Service groups", FiLayers], ["services", "Services & products", FiBox],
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
          {resources.slice(0, 5).map(({ key, title, description, icon: Icon }) => <button className="dashboard-quick-card" type="button" key={key} onClick={() => onSelect(key)}><span><Icon /></span><strong>{title}</strong><small>{description}</small><FiChevronRight className="dashboard-quick-arrow" /></button>)}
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
        <a className="dashboard-side-brand" href="/" aria-label="G&H Ventures home"><img src="/brands/gh-ventures.png" alt="G&H Ventures" /><span><strong>G&amp;H VENTURES</strong><small>CONTENT DASHBOARD</small></span></a>
        <div className="dashboard-side-label">WORKSPACE</div>
        <nav className="dashboard-side-nav" aria-label="Dashboard sections">
          {navItems.map(({ key, label, icon: Icon }) => <button type="button" key={key} className={currentPage === key ? "is-active" : ""} onClick={() => { setCurrentPage(key); setSearchText(""); }}><Icon /><span>{label}</span>{currentPage === key && <FiChevronRight className="dashboard-nav-chevron" />}</button>)}
        </nav>
        <div className="dashboard-sidebar-footer"><span className="dashboard-user-avatar">{username.slice(0, 1).toUpperCase()}</span><span className="dashboard-user-name"><strong>{username}</strong><small>Superuser</small></span><button type="button" onClick={signOut} aria-label="Sign out"><FiLogOut /></button></div>
      </aside>
      <section className="dashboard-main">
        <header className="dashboard-topbar"><div><span>G&amp;H VENTURES</span><FiChevronRight /><strong>{resource?.title || "Overview"}</strong></div><div className="dashboard-topbar-actions"><a href="/" target="_blank" rel="noreferrer"><FiArrowLeft /> View website</a><span className="dashboard-secure-badge"><FiShield /> Superuser</span></div></header>
        <div className="dashboard-content">
          {loadError && <div className="dashboard-alert" role="alert">{loadError}<button type="button" onClick={() => setLoadError("")} aria-label="Dismiss"><FiX /></button></div>}
          {currentPage === "overview" ? <DashboardHome data={data} onSelect={setCurrentPage} /> : (
            <>
              <div className="dashboard-page-heading"><div><p className="dashboard-eyebrow">CONTENT LIBRARY</p><h1>{resource.title}</h1><p>{resource.description}</p></div><button className="dashboard-primary-button" type="button" onClick={() => setEditor({ resource, item: null })}><FiPlus /> Add {resource.singular}</button></div>
              <section className="dashboard-table-panel">
                <div className="dashboard-table-toolbar"><div><strong>{visibleItems.length} {visibleItems.length === 1 ? "record" : "records"}</strong><span>Changes appear on the public website.</span></div><label className="dashboard-table-search"><span>Filter records</span><input type="search" placeholder="Search this list…" value={searchText} onChange={(event) => setSearchText(event.target.value)} /></label></div>
                {loadingData ? <div className="dashboard-empty"><span />Loading records…</div> : visibleItems.length ? (
                  <div className="dashboard-table-scroll"><table><thead><tr>{resource.columns.map((column) => <th key={column}>{column.replaceAll("_", " ")}</th>)}<th className="dashboard-actions-heading">Actions</th></tr></thead><tbody>
                    {visibleItems.map((item) => <tr key={item.id}>{resource.columns.map((column) => <td key={column}>{typeof item[column] === "boolean" ? <span className={`dashboard-status${item[column] ? " is-live" : ""}`}><i />{getCellValue(column, item, data)}</span> : <span className={column === "name" || column === "title" ? "dashboard-cell-strong" : ""}>{getCellValue(column, item, data)}</span>}</td>)}<td><div className="dashboard-row-actions"><button type="button" onClick={() => setEditor({ resource, item })}><FiSettings /> Edit</button><button className="is-delete" type="button" onClick={() => deleteItem(item)} disabled={busyDelete === item.id} aria-label={`Delete ${item.name || item.title || "record"}`}><FiTrash2 /></button></div></td></tr>)}
                  </tbody></table></div>
                ) : <div className="dashboard-empty"><FiCheck />No records yet. Use “Add {resource.singular}” to create the first one.</div>}
              </section>
            </>
          )}
        </div>
      </section>
      {editor && <RecordEditor resource={editor.resource} item={editor.item} data={data} onClose={() => setEditor(null)} onSaved={loadData} />}
    </main>
  );
}
