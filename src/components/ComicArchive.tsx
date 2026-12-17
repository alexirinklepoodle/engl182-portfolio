import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { comicPanels } from "../data/archive";
import { asset } from "../lib/asset";

const coloredSrc = asset("artwork/mp2-colored.jpg");
const uncoloredSrc = asset("artwork/sa3-uncolored.jpg");
const sleeveSrc = asset("artwork/sleeve-colored.jpg");

const coloredAlt =
  "Colored pencil cup-sleeve comic by Alexis Ma, titled Cup Sleeve Comic Mockup: Cat General of Toucheng. Six panels run across the sheet, with a character sketch and a diagram of the sleeve on a cup below. From the original MP2, page 3.";

const uncoloredAlt =
  "Uncolored ink drawing of the same cup-sleeve comic mockup, Cat General of Toucheng, by Alexis Ma. From SA3, page 3.";

export function ComicArchive() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState<"colored" | "uncolored">("colored");
  const [compare, setCompare] = useState<"pair" | "wipe">("pair");
  const [wipe, setWipe] = useState(56);

  const open = (which: "colored" | "uncolored") => {
    flushSync(() => setExpanded(which));
    dialogRef.current?.showModal();
  };

  const expandedSrc = expanded === "colored" ? coloredSrc : uncoloredSrc;
  const expandedAlt = expanded === "colored" ? coloredAlt : uncoloredAlt;

  return (
    <div className="comic-archive">
      <div className="comic-block">
        <p className="kicker">Unfolded sleeve</p>
        <h3>Cat General of Toucheng</h3>
        <p className="archive-note">
          Scroll across the six-panel strip. On the sheet, left to right, the panels are numbered 1, 2, 4, 3, 5, 6.
          The captions follow the numbers written on the drawing. They are a reading of the handwriting, so the
          drawing stays the record.
        </p>
        <div className="strip-scroll" tabIndex={0} aria-label="Colored sleeve comic. Scroll horizontally to read the panels.">
          <img src={sleeveSrc} width={1980} height={770} alt="The six-panel colored sleeve, cropped from the MP2 drawing." />
        </div>
        <ol className="captions">
          {comicPanels.map((panel) => (
            <li key={panel.number}>
              <span className="caption-num">{panel.number}</span>
              <p>{panel.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="comic-block">
        <p className="kicker">Full sheet</p>
        <h3>Colored artwork, original MP2</h3>
        <figure className="sheet">
          <button type="button" className="sheet-button" onClick={() => open("colored")}>
            <img src={coloredSrc} width={2048} height={1705} alt={coloredAlt} />
          </button>
          <figcaption>Alexis Ma, page 3 of the original MP2. Select the drawing to enlarge it.</figcaption>
        </figure>
      </div>

      <div className="comic-block" id="comparison">
        <p className="kicker">Before and after</p>
        <h3>Uncolored SA3, then colored MP2</h3>
        <p className="archive-note">
          SA3 holds the uncolored drawing. The original MP2 holds the colored drawing. They are separate scans of
          the sheet, so an overlay will not line up edge to edge.
        </p>
        <div className="compare-switch" role="group" aria-label="Comparison layout">
          <button type="button" aria-pressed={compare === "pair"} onClick={() => setCompare("pair")}>
            Side by side
          </button>
          <button type="button" aria-pressed={compare === "wipe"} onClick={() => setCompare("wipe")}>
            Overlay
          </button>
        </div>
        {compare === "pair" ? (
          <div className="pair">
            <figure>
              <button type="button" className="sheet-button" onClick={() => open("uncolored")}>
                <img src={uncoloredSrc} width={2048} height={1625} alt={uncoloredAlt} />
              </button>
              <figcaption>Before · SA3, uncolored</figcaption>
            </figure>
            <figure>
              <button type="button" className="sheet-button" onClick={() => open("colored")}>
                <img src={coloredSrc} width={2048} height={1705} alt={coloredAlt} />
              </button>
              <figcaption>After · MP2, colored</figcaption>
            </figure>
          </div>
        ) : (
          <div className="wipe">
            <img src={uncoloredSrc} alt={uncoloredAlt} />
            <img
              src={coloredSrc}
              alt=""
              style={{ clipPath: `inset(0 ${100 - wipe}% 0 0)` }}
            />
            <label>
              Colored overlay, {wipe} percent
              <input
                type="range"
                min={0}
                max={100}
                value={wipe}
                onChange={(event) => setWipe(Number(event.target.value))}
              />
            </label>
          </div>
        )}
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label="Enlarged artwork"
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        <form method="dialog">
          <button type="submit">Close</button>
        </form>
        <img src={expandedSrc} alt={expandedAlt} />
      </dialog>
    </div>
  );
}
