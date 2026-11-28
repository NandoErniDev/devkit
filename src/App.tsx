import { useCallback, useEffect, useState } from "react";
import { categories, categoryName, getTool, tools, type ToolDefinition } from "./registry";
import { Overview } from "./components/Overview";
import { CommandPalette } from "./components/CommandPalette";
import { ShortcutHelp } from "./components/ShortcutHelp";
import {
  KeyboardIcon,
  MenuIcon,
  MonitorIcon,
  MoonIcon,
  PlusIcon,
  SearchIcon,
  SunIcon,
  XIcon,
} from "./components/Icons";
import { FavoriteButton, IconButton, cn, copyText } from "./components/ui";
import { readStored, writeStored } from "./lib/storage";

type Theme = "light" | "dark" | "system";

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
const modKey = isMac ? "⌘" : "Ctrl";

function hashTool(): string | null {
  const hash = window.location.hash.replace(/^#\/?/, "");
  return getTool(hash) ? hash : null;
}

function isTool(tool: ToolDefinition | undefined): tool is ToolDefinition {
  return tool !== undefined;
}

function isEditable(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null;
  if (!element) return false;
  return (
    element.tagName === "INPUT" ||
    element.tagName === "TEXTAREA" ||
    element.tagName === "SELECT" ||
    element.isContentEditable
  );
}

export default function App() {
  const [favorites, setFavorites] = useState<string[]>(() =>
    readStored<string[]>("favorites", []).filter((id) => Boolean(getTool(id))),
  );
  const [recents, setRecents] = useState<string[]>(() =>
    readStored<string[]>("recents", []).filter((id) => Boolean(getTool(id))),
  );
  const [tabs, setTabs] = useState<string[]>(() => {
    const stored = readStored<string[]>("tabs", []).filter((id) => Boolean(getTool(id)));
    const initial = hashTool();
    return initial && !stored.includes(initial) ? [...stored, initial] : stored;
  });
  const [active, setActive] = useState<string | null>(() => hashTool());
  const [theme, setTheme] = useState<Theme>(() => readStored<Theme>("theme", "system"));
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeTool = active ? getTool(active) : undefined;

  const navigate = useCallback((id: string | null, replace = false) => {
    const url = id ? `#/${id}` : `${window.location.pathname}${window.location.search}`;
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
    setActive(id);
  }, []);

  const openTool = useCallback(
    (id: string) => {
      if (!getTool(id)) return;
      setTabs((current) => (current.includes(id) ? current : [...current, id]));
      setRecents((current) => [id, ...current.filter((entry) => entry !== id)].slice(0, 6));
      navigate(id);
      setSidebarOpen(false);
    },
    [navigate],
  );

  const closeTab = useCallback(
    (id: string) => {
      const index = tabs.indexOf(id);
      const remaining = tabs.filter((entry) => entry !== id);
      setTabs(remaining);
      if (active === id) {
        const next = remaining[index] ?? remaining[index - 1] ?? null;
        navigate(next);
      }
    },
    [active, navigate, tabs],
  );

  const toggleFavorite = (id: string) => {
    setFavorites((current) =>
      current.includes(id) ? current.filter((entry) => entry !== id) : [id, ...current],
    );
  };

  const goHome = () => {
    navigate(null);
    setSidebarOpen(false);
  };

  /* persistence */
  useEffect(() => writeStored("favorites", favorites), [favorites]);
  useEffect(() => writeStored("recents", recents), [recents]);
  useEffect(() => writeStored("tabs", tabs), [tabs]);

  /* record the deep-linked tool once */
  useEffect(() => {
    const initial = hashTool();
    if (initial) {
      setRecents((current) => [initial, ...current.filter((entry) => entry !== initial)].slice(0, 6));
    }
  }, []);

  /* theme */
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme =
        theme === "system" ? (media.matches ? "dark" : "light") : theme;
    };
    apply();
    writeStored("theme", theme);
    if (theme !== "system") return;
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  /* browser history */
  useEffect(() => {
    const onPop = () => setActive(hashTool());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  /* document title */
  useEffect(() => {
    document.title = activeTool ? `${activeTool.name} — DEVKIT` : "DEVKIT — Developer utilities";
  }, [activeTool]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [active]);

  /* keyboard shortcuts */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const modifier = event.metaKey || event.ctrlKey;
      if (modifier && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(true);
        return;
      }
      if (modifier && event.shiftKey && event.key.toLowerCase() === "c") {
        const output = document.querySelector<HTMLElement>("[data-primary-output]");
        if (output) {
          event.preventDefault();
          void copyText(output.textContent ?? "");
        }
        return;
      }
      if (event.key === "Escape") {
        setPaletteOpen(false);
        setHelpOpen(false);
        setSidebarOpen(false);
        return;
      }
      if (event.key === "?" && !isEditable(event.target)) {
        event.preventDefault();
        setHelpOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const cycleTheme = () => {
    setTheme((current) => (current === "light" ? "dark" : current === "dark" ? "system" : "light"));
  };

  const favoriteTools = favorites.map(getTool).filter(isTool);
  const recentTools = recents.map(getTool).filter(isTool);
  const ThemeIcon = theme === "light" ? SunIcon : theme === "dark" ? MoonIcon : MonitorIcon;

  return (
    <div className="app">
      <aside className={cn("sidebar", sidebarOpen && "is-open")} aria-label="Tool navigation">
        <div className="sidebar__top">
          <button type="button" className="brand" onClick={goHome} aria-label="DEVKIT overview">
            <span className="brand__mark">/D</span>
            <span className="brand__name">DEVKIT</span>
            <span className="brand__domain">naerdev.ch</span>
          </button>
          <button type="button" className="search-trigger" onClick={() => setPaletteOpen(true)}>
            <SearchIcon className="icon icon--sm" />
            <span>Search tools</span>
            <kbd>{modKey} K</kbd>
          </button>
        </div>
        <nav className="sidebar__nav">
          {favoriteTools.length > 0 && (
            <div className="nav__section">
              <p className="nav__label">Favorites</p>
              {favoriteTools.map((tool) => (
                <button
                  type="button"
                  key={tool.id}
                  className={cn("nav__item", active === tool.id && "is-active")}
                  onClick={() => openTool(tool.id)}
                >
                  <span className="truncate">{tool.name}</span>
                </button>
              ))}
            </div>
          )}
          {recentTools.length > 0 && (
            <div className="nav__section">
              <p className="nav__label">Recent</p>
              {recentTools.map((tool) => (
                <button
                  type="button"
                  key={tool.id}
                  className={cn("nav__item", active === tool.id && "is-active")}
                  onClick={() => openTool(tool.id)}
                >
                  <span className="truncate">{tool.name}</span>
                </button>
              ))}
            </div>
          )}
          {categories.map((category) => (
            <div className="nav__section" key={category.id}>
              <p className="nav__label">{category.name}</p>
              {tools.filter((tool) => tool.category === category.id).map((tool) => (
                <button
                  type="button"
                  key={tool.id}
                  className={cn("nav__item", active === tool.id && "is-active")}
                  onClick={() => openTool(tool.id)}
                >
                  <span className="truncate">{tool.name}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar__footer">
          <a href="https://naerdev.ch" target="_blank" rel="noreferrer">
            naerdev.ch
          </a>
          <a href="https://github.com/NandoErniDev/devkit" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <span className="spacer" />
          <IconButton label="Keyboard shortcuts" onClick={() => setHelpOpen(true)}>
            <KeyboardIcon className="icon" />
          </IconButton>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="scrim" style={{ zIndex: 70 }} onMouseDown={() => setSidebarOpen(false)} />
      )}

      <div className="main">
        <header className="topbar">
          <IconButton
            className="topbar__menu"
            label="Open navigation"
            onClick={() => setSidebarOpen(true)}
          >
            <MenuIcon className="icon" />
          </IconButton>
          <div className="tabs" role="tablist" aria-label="Open tools">
            <button
              type="button"
              role="tab"
              aria-selected={active === null}
              className={cn("tab", active === null && "is-active")}
              onClick={goHome}
            >
              Overview
            </button>
            {tabs.map((id) => {
              const tool = getTool(id);
              if (!tool) return null;
              return (
                <div className={cn("tab", active === id && "is-active")} key={id}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active === id}
                    className="tab__label"
                    onClick={() => openTool(id)}
                    title={tool.name}
                  >
                    {tool.name}
                  </button>
                  <button
                    type="button"
                    className="tab__close"
                    aria-label={`Close ${tool.name}`}
                    onClick={() => closeTab(id)}
                  >
                    <XIcon style={{ width: 11, height: 11 }} />
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              className="tab tab--add"
              aria-label="Open a tool"
              title="Open a tool"
              onClick={() => setPaletteOpen(true)}
            >
              <PlusIcon className="icon" />
            </button>
          </div>
          <div className="topbar__actions">
            <IconButton label="Keyboard shortcuts" onClick={() => setHelpOpen(true)}>
              <KeyboardIcon className="icon" />
            </IconButton>
            <IconButton
              label={`Theme: ${theme}. Switch theme`}
              onClick={cycleTheme}
            >
              <ThemeIcon className="icon" />
            </IconButton>
          </div>
        </header>

        <main className="content" id="main">
          {activeTool ? (
            <article>
              <header className="tool__head">
                <div className="tool__head-text">
                  <p className="eyebrow">{categoryName(activeTool.category)}</p>
                  <div className="tool__title-row">
                    <h1>{activeTool.name}</h1>
                  </div>
                  <p className="tool__desc">{activeTool.description}</p>
                </div>
                <div className="tool__head-actions">
                  <FavoriteButton
                    active={favorites.includes(activeTool.id)}
                    onToggle={() => toggleFavorite(activeTool.id)}
                  />
                </div>
              </header>
              <activeTool.component />
            </article>
          ) : (
            <Overview
              favorites={favorites}
              recents={recents}
              onOpen={openTool}
              onToggleFavorite={toggleFavorite}
            />
          )}
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelect={openTool}
      />
      <ShortcutHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}

