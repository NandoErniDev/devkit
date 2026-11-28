import { useEffect, useRef, useState } from "react";
import { categoryName, searchTools } from "../registry";
import { cn } from "./ui";
import { SearchIcon } from "./Icons";

export function CommandPalette({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = searchTools(query);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    document
      .querySelector(".palette__item.is-active")
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  if (!open) return null;

  const choose = (id: string) => {
    onSelect(id);
    onClose();
  };

  return (
    <div className="scrim" onMouseDown={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Search tools"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="palette__search">
          <SearchIcon className="icon" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tools…"
            aria-label="Search tools"
            spellCheck={false}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setActiveIndex((index) => Math.min(index + 1, results.length - 1));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActiveIndex((index) => Math.max(index - 1, 0));
              } else if (event.key === "Enter") {
                event.preventDefault();
                const tool = results[activeIndex];
                if (tool) choose(tool.id);
              } else if (event.key === "Escape") {
                event.preventDefault();
                onClose();
              }
            }}
          />
          <kbd>esc</kbd>
        </div>
        <div className="palette__list">
          {results.length === 0 ? (
            <p className="palette__empty">No tool matches “{query}”. Try “json”, “cron” or “base64”.</p>
          ) : (
            results.map((tool, index) => (
              <button
                key={tool.id}
                type="button"
                className={cn("palette__item", index === activeIndex && "is-active")}
                onMouseMove={() => setActiveIndex(index)}
                onClick={() => choose(tool.id)}
              >
                <span className="palette__name">{tool.name}</span>
                <span className="palette__desc">{tool.description}</span>
                <span className="tag" style={{ marginLeft: "auto" }}>
                  {categoryName(tool.category)}
                </span>
              </button>
            ))
          )}
        </div>
        <div className="palette__foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> navigate
          </span>
          <span>
            <kbd>↵</kbd> open
          </span>
          <span>{results.length} tools</span>
        </div>
      </div>
    </div>
  );
}
