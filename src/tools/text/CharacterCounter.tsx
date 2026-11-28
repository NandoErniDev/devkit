import { useState } from "react";
import { countText } from "../../lib/text";
import { ResetButton, Stats, TextPanel } from "../../components/ui";

export default function CharacterCounter() {
  const [input, setInput] = useState("");
  const stats = countText(input);
  const number = (value: number) => value.toLocaleString("en-US");

  return (
    <div className="tool__body">
      <div className="workspace workspace--aside">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder="Type or paste text to count its characters…"
          actions={
            <>
              <span className="panel__sub">{number(stats.characters)} chars</span>
              <ResetButton onClick={() => setInput("")} />
            </>
          }
          footer="Counting happens locally in your browser. Nothing is uploaded."
        />
        <div className="stack">
          <Stats
            items={[
              { label: "Characters", value: number(stats.graphemes) },
              { label: "Without spaces", value: number(stats.charactersNoSpaces) },
              { label: "Letters", value: number(stats.letters) },
              { label: "Digits", value: number(stats.digits) },
              { label: "Punctuation", value: number(stats.punctuation) },
              { label: "Whitespace", value: number(stats.whitespace) },
              { label: "Words", value: number(stats.words) },
              { label: "Lines", value: number(stats.lines) },
              { label: "Sentences", value: number(stats.sentences) },
              { label: "Paragraphs", value: number(stats.paragraphs) },
              { label: "UTF-8 bytes", value: number(stats.bytes) },
              { label: "Code points", value: number(stats.characters) },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
