import { useState } from "react";
import { countText, wordFrequency } from "../../lib/text";
import { Panel, ResetButton, Stats, TextPanel } from "../../components/ui";

export default function WordCounter() {
  const [input, setInput] = useState("");
  const stats = countText(input);
  const frequent = wordFrequency(input, 10);
  const max = frequent[0]?.count ?? 1;
  const number = (value: number) => value.toLocaleString("en-US");

  return (
    <div className="tool__body">
      <div className="workspace workspace--aside">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder="Type or paste text to count words…"
          actions={
            <>
              <span className="panel__sub">{number(stats.words)} words</span>
              <ResetButton onClick={() => setInput("")} />
            </>
          }
          footer="Words are sequences of letters and numbers, including internal apostrophes and hyphens."
        />
        <div className="stack">
          <Stats
            items={[
              { label: "Words", value: number(stats.words) },
              { label: "Unique words", value: number(stats.uniqueWords) },
              { label: "Sentences", value: number(stats.sentences) },
              { label: "Paragraphs", value: number(stats.paragraphs) },
              { label: "Characters", value: number(stats.graphemes) },
              {
                label: "Avg. word",
                value: stats.averageWordLength ? `${stats.averageWordLength}` : "0",
                hint: "letters",
              },
              {
                label: "Longest",
                value: stats.longestWord ? `${stats.longestWord.length}` : "0",
                hint: stats.longestWord ? stats.longestWord.slice(0, 16) : "letters",
              },
              {
                label: "Reading time",
                value: stats.words ? `${Math.max(1, Math.ceil(stats.readingSeconds / 60))} min` : "0 min",
              },
            ]}
          />
          <Panel title="Most frequent" bodyClassName="panel__body--pad-sm">
            {frequent.length === 0 ? (
              <p className="hint-line">No words yet.</p>
            ) : (
              <div className="char-bars">
                {frequent.map((entry) => (
                  <div className="char-bar" key={entry.word}>
                    <span className="char-bar__char" title={entry.word}>
                      {entry.word}
                    </span>
                    <div className="char-bar__track">
                      <div
                        className="char-bar__fill"
                        style={{ width: `${Math.max((entry.count / max) * 100, 4)}%` }}
                      />
                    </div>
                    <span className="char-bar__count">{entry.count}</span>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
