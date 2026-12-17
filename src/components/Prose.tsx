import ReactMarkdown from "react-markdown";

type ProseProps = {
  source: string;
};

export function Prose({ source }: ProseProps) {
  const isPlaceholder = /<!--\s*PLACEHOLDER/.test(source);
  const visible = source.replace(/<!--[\s\S]*?-->/g, "").trim();

  return (
    <div className={isPlaceholder ? "prose is-placeholder" : "prose"}>
      <ReactMarkdown>{visible}</ReactMarkdown>
    </div>
  );
}
