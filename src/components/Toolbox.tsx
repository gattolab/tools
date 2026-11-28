"use client";

import {
  ArrowLeftRight,
  Binary,
  Braces,
  CaseSensitive,
  ChevronLeft,
  ChevronRight,
  Command,
  FileJson,
  KeyRound,
  LockKeyhole,
  Menu,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import HeroForm from "@/components/HeroForm";
import ToolPanels, { type ToolId } from "@/components/ToolPanels";

const tools: { id: ToolId; label: string; description: string; icon: typeof Braces }[] = [
  { id: "shortener", label: "URL Shortener", description: "Create a short link and QR code.", icon: ArrowLeftRight },
  { id: "json", label: "JSON Formatter", description: "Format, minify, and validate JSON.", icon: Braces },
  { id: "diff", label: "JSON Diff", description: "Compare JSON documents by value.", icon: FileJson },
  { id: "password", label: "Password Generator", description: "Generate secure passwords in your browser.", icon: LockKeyhole },
  { id: "base64", label: "Base64", description: "Encode or decode UTF-8 text locally.", icon: Binary },
  { id: "jwt", label: "JWT Decoder", description: "Inspect JWT claims without verifying signatures.", icon: KeyRound },
  { id: "case", label: "Case Converter", description: "Convert text between common naming styles.", icon: CaseSensitive },
  { id: "yaml", label: "YAML Validator", description: "Validate YAML and convert between YAML and JSON.", icon: ShieldAlert },
];

const sidebarPreferenceEvent = "toolbox-sidebar-preference";

function subscribeSidebarPreference(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(sidebarPreferenceEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(sidebarPreferenceEvent, onChange);
  };
}

function getSidebarPreference() {
  return localStorage.getItem("toolbox-sidebar-collapsed") === "true";
}

export default function Toolbox({ redirectBase }: { redirectBase?: string }) {
  const [activeTool, setActiveTool] = useState<ToolId>("shortener");
  const collapsed = useSyncExternalStore(subscribeSidebarPreference, getSidebarPreference, () => false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const workspaceRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (paletteOpen) {
      requestAnimationFrame(() => searchRef.current?.focus());
    }
  }, [paletteOpen]);

  const showPalette = useCallback(() => {
    setQuery("");
    setHighlighted(0);
    setPaletteOpen(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const modifier = event.metaKey || event.ctrlKey;
      if (modifier && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (paletteOpen) setPaletteOpen(false);
        else showPalette();
      } else if (event.key === "Escape") {
        setPaletteOpen(false);
        setMobileOpen(false);
      } else if (modifier && event.key === "Enter") {
        const target = event.target as HTMLElement;
        if (target.closest("[data-toolbox-workspace]")) {
          event.preventDefault();
          workspaceRef.current?.querySelector<HTMLButtonElement>("[data-primary-action]")?.click();
        }
      } else if (modifier && event.shiftKey && event.key.toLowerCase() === "c") {
        if (document.activeElement?.closest("[data-toolbox-workspace]")) {
          event.preventDefault();
          workspaceRef.current?.querySelector<HTMLButtonElement>("[data-copy-output]")?.click();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [paletteOpen, showPalette]);

  const matches = tools.filter((tool) => tool.label.toLowerCase().includes(query.toLowerCase()));
  const chooseTool = (id: ToolId) => {
    setActiveTool(id);
    setPaletteOpen(false);
    setMobileOpen(false);
  };
  const toggleSidebar = () => {
    localStorage.setItem("toolbox-sidebar-collapsed", String(!collapsed));
    window.dispatchEvent(new Event(sidebarPreferenceEvent));
  };

  return (
    <div className="toolbox-shell">
      {mobileOpen && <button className="toolbox-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`toolbox-sidebar ${collapsed ? "is-collapsed" : ""} ${mobileOpen ? "is-mobile-open" : ""}`}>
        <div className="toolbox-brand">
          <div className="toolbox-brand-mark"><Command size={18} /></div>
          {!collapsed && <span>DevKit <small>TOOLS</small></span>}
          <button className="toolbox-icon-button toolbox-mobile-close" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={18} /></button>
        </div>
        <div className="toolbox-nav-label">{!collapsed && "WORKSPACE"}</div>
        <nav aria-label="Developer tools" className="toolbox-nav">
          {tools.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => chooseTool(id)}
              className={`toolbox-nav-item ${activeTool === id ? "is-active" : ""}`}
              title={collapsed ? label : undefined}
              aria-current={activeTool === id ? "page" : undefined}
            >
              <Icon size={18} strokeWidth={1.8} />
              {!collapsed && <span>{label}</span>}
            </button>
          ))}
        </nav>
        <div className="toolbox-sidebar-footer">
          <button type="button" className="toolbox-collapse-button" onClick={toggleSidebar} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : undefined}>
            {collapsed ? <ChevronRight size={17} /> : <><ChevronLeft size={17} /><span>Collapse</span></>}
          </button>
        </div>
      </aside>

      <main className="toolbox-main">
        <header className="toolbox-topbar">
          <button className="toolbox-icon-button toolbox-mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={19} /></button>
          <div className="toolbox-breadcrumb"><span>Tools</span><span className="toolbox-breadcrumb-divider">/</span><strong>{tools.find((tool) => tool.id === activeTool)?.label}</strong></div>
          <button type="button" className="toolbox-search-trigger" onClick={showPalette}><Search size={16} /><span>Search tools...</span><kbd>⌘ K</kbd></button>
        </header>

        <section className="toolbox-workspace" data-toolbox-workspace ref={workspaceRef}>
          {tools.map(({ id, label, description }) => (
            <div key={id} hidden={activeTool !== id} aria-hidden={activeTool !== id}>
              <div className="toolbox-page-heading">
                <h1>{label}</h1>
                <p>{description}</p>
              </div>
              {id === "shortener" ? <HeroForm redirectBase={redirectBase} /> : <ToolPanels id={id} />}
            </div>
          ))}
        </section>
      </main>

      {paletteOpen && (
        <div className="toolbox-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setPaletteOpen(false); }}>
          <section className="toolbox-command-dialog" role="dialog" aria-modal="true" aria-label="Search tools">
            <div className="toolbox-command-search"><Search size={18} /><input ref={searchRef} value={query} onChange={(event) => { setQuery(event.target.value); setHighlighted(0); }} onKeyDown={(event) => {
              if (event.key === "ArrowDown") { event.preventDefault(); setHighlighted((index) => Math.min(index + 1, matches.length - 1)); }
              if (event.key === "ArrowUp") { event.preventDefault(); setHighlighted((index) => Math.max(index - 1, 0)); }
              if (event.key === "Enter" && matches[highlighted]) chooseTool(matches[highlighted].id);
            }} placeholder="Find a tool..." aria-label="Search tools" /><kbd>ESC</kbd></div>
            <div className="toolbox-command-results">
              {matches.length ? matches.map(({ id, label, icon: Icon }, index) => (
                <button key={id} type="button" className={`toolbox-command-result ${highlighted === index ? "is-highlighted" : ""}`} onMouseEnter={() => setHighlighted(index)} onClick={() => chooseTool(id)}>
                  <Icon size={17} /><span>{label}</span><span className="toolbox-command-enter">Enter ↵</span>
                </button>
              )) : <p className="toolbox-command-empty">No tools found.</p>}
            </div>
            <footer className="toolbox-command-footer"><span>↑↓ to navigate</span><span>↵ to open</span><span>ESC to close</span></footer>
          </section>
        </div>
      )}
    </div>
  );
}
