import { useState } from "react";
import { categories, getTool, searchTools, tools, type ToolDefinition } from "../registry";
import { SearchIcon, StarIcon } from "./Icons";
import { EmptyState, SectionHead, cn } from "./ui";

function ToolCard({
  tool,
  onOpen,
  favorite,
  onToggleFavorite,
}: {
  tool: ToolDefinition;
  onOpen: (id: string) => void;
  favorite: boolean;
  onToggleFavorite: (id: string) => void;
}) {
  return (
    <div className="tool-card-wrap">
      <button type="button" className="tool-card" onClick={() => onOpen(tool.id)}>
        <span className="tool-card__name">{tool.name}</span>
        <span className="tool-card__desc">{tool.description}</span>
        <span className="tool-card__meta">{categories.find((entry) => entry.id === tool.category)?.name}</span>
      </button>
      <button
        type="button"
        className={cn("card-star", favorite && "is-on")}
        aria-label={favorite ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
        aria-pressed={favorite}
        title={favorite ? "Remove from favorites" : "Add to favorites"}
        onClick={() => onToggleFavorite(tool.id)}
      >
        <StarIcon className="icon icon--sm" filled={favorite} />
      </button>
    </div>
  );
}

export function Overview({
  favorites,
  recents,
  onOpen,
  onToggleFavorite,
}: {
  favorites: string[];
  recents: string[];
  onOpen: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const results = searchTools(query);
  const favoriteTools = favorites.map(getTool).filter((tool): tool is ToolDefinition => Boolean(tool));
  const recentTools = recents.map(getTool).filter((tool): tool is ToolDefinition => Boolean(tool));
  const searching = query.trim() !== "";

  return (
    <div>
      <header className="hero">
        <p className="eyebrow">DEVKIT · naerdev.ch</p>
        <h1>Every small tool, one workspace.</h1>
        <p className="lede">
          {tools.length} utilities for text, data, dates and the web. Searchable, keyboard-friendly and computed
          entirely in your browser.
        </p>
        <div className="hero__search">
          <SearchIcon className="icon" />
          <input
            className="input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tools — json, cron, base64, uuid…"
            aria-label="Search tools"
            spellCheck={false}
            onKeyDown={(event) => {
              if (event.key === "Enter" && results[0]) onOpen(results[0].id);
            }}
          />
        </div>
      </header>

      {searching ? (
        <section className="section">
          <SectionHead title="Results" count={results.length} />
          {results.length === 0 ? (
            <EmptyState title="No tool matches that search.">
              Try a broader term such as “text”, “format” or “convert”.
            </EmptyState>
          ) : (
            <div className="tool-grid">
              {results.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  onOpen={onOpen}
                  favorite={favorites.includes(tool.id)}
                  onToggleFavorite={onToggleFavorite}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <section className="section">
            <SectionHead title="Favorites" count={favoriteTools.length} />
            {favoriteTools.length === 0 ? (
              <EmptyState title="Pin the tools you use most.">
                Use the star in a tool’s header, or the star on any card below.
              </EmptyState>
            ) : (
              <div className="tool-grid">
                {favoriteTools.map((tool) => (
                  <ToolCard
                    key={tool.id}
                    tool={tool}
                    onOpen={onOpen}
                    favorite
                    onToggleFavorite={onToggleFavorite}
                  />
                ))}
              </div>
            )}
          </section>

          {recentTools.length > 0 && (
            <section className="section">
              <SectionHead title="Recently used" count={recentTools.length} />
              <div className="tool-grid">
                {recentTools.map((tool) => (
                  <ToolCard
                    key={tool.id}
                    tool={tool}
                    onOpen={onOpen}
                    favorite={favorites.includes(tool.id)}
                    onToggleFavorite={onToggleFavorite}
                  />
                ))}
              </div>
            </section>
          )}

          {categories.map((category) => (
            <section className="section" key={category.id}>
              <SectionHead
                title={category.name}
                count={tools.filter((tool) => tool.category === category.id).length}
              />
              <div className="tool-grid">
                {tools
                  .filter((tool) => tool.category === category.id)
                  .map((tool) => (
                    <ToolCard
                      key={tool.id}
                      tool={tool}
                      onOpen={onOpen}
                      favorite={favorites.includes(tool.id)}
                      onToggleFavorite={onToggleFavorite}
                    />
                  ))}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
