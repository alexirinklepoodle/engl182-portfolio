import { asset } from "../lib/asset";
import type { ArchiveDoc } from "../data/archive";

type CatalogProps = {
  doc: ArchiveDoc;
  anchor?: boolean;
  showLabel?: boolean;
};

export function Catalog({ doc, anchor = false, showLabel = true }: CatalogProps) {
  const href = asset(`pdfs/${doc.file}`);

  return (
    <article className="catalog" id={anchor ? doc.anchor : undefined}>
      {showLabel ? <p className="kicker">{doc.code}</p> : null}
      <h3>{doc.title}</h3>
      {showLabel ? (
        <p className="catalog-meta">
          {doc.assignment}
          <span aria-hidden="true"> · </span>
          {doc.pages} pages
        </p>
      ) : null}
      <p>{doc.note}</p>
      <p className="source-name">File: {doc.sourceName}</p>
      <p className="doc-actions">
        <a href={href} target="_blank" rel="noopener noreferrer">
          View PDF
          <span className="visually-hidden"> of {doc.code}, opens in a new tab</span>
        </a>
        <a href={href} download={doc.downloadName}>
          Download PDF
          <span className="visually-hidden"> of {doc.code}</span>
        </a>
      </p>
    </article>
  );
}
