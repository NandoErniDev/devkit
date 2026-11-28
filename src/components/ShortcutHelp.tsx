import { XIcon } from "./Icons";
import { IconButton } from "./ui";

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
const mod = isMac ? "⌘" : "Ctrl";

const SHORTCUTS: Array<{ action: string; keys: string[] }> = [
  { action: "Search tools", keys: [mod, "K"] },
  { action: "Copy primary output", keys: [mod, "⇧", "C"] },
  { action: "Show shortcuts", keys: ["?"] },
  { action: "Close dialog or drawer", keys: ["Esc"] },
  { action: "Navigate search results", keys: ["↑", "↓"] },
  { action: "Open selected tool", keys: ["↵"] },
];

export function ShortcutHelp({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="scrim" onMouseDown={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        onMouseDown={(event) => event.stopPropagation()}
        style={{ maxWidth: 460 }}
      >
        <div className="dialog__head">
          <h2>Keyboard shortcuts</h2>
          <div style={{ marginLeft: "auto" }}>
            <IconButton label="Close" onClick={onClose}>
              <XIcon className="icon" />
            </IconButton>
          </div>
        </div>
        <div className="dialog__body">
          <div className="kbd-list">
            {SHORTCUTS.map((shortcut) => (
              <div key={shortcut.action}>
                <span>{shortcut.action}</span>
                <span>
                  {shortcut.keys.map((key) => (
                    <kbd key={key}>{key}</kbd>
                  ))}
                </span>
              </div>
            ))}
          </div>
          <p className="hint-line" style={{ marginTop: 14 }}>
            Every tool computes live as you type. Inputs never leave your browser.
          </p>
        </div>
      </div>
    </div>
  );
}
