import { Catalog } from "./components/Catalog";
import { ComicArchive } from "./components/ComicArchive";
import { CupExperience } from "./components/CupExperience";
import { Shell } from "./components/Chrome";
import { Prose } from "./components/Prose";
import { contents, getDocument } from "./data/archive";
import { writing } from "./writing";

const mp2 = getDocument("MP2");
const sa2 = getDocument("SA2");
const mp1 = getDocument("MP1");
const sa3 = getDocument("SA3");

function SectionHeading({
  numeral,
  kicker,
  title,
  headingId,
}: {
  numeral: string;
  kicker: string;
  title: string;
  headingId: string;
}) {
  return (
    <header className="section-heading">
      <p className="section-numeral">{numeral}</p>
      <div>
        <p className="kicker">{kicker}</p>
        <h2 id={headingId}>{title}</h2>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <Shell>
      <a className="skip" href="#introduction">
        Skip to the writing
      </a>
      <main className="page">
        <header className="hero" id="top">
          <p className="kicker">University of Washington</p>
          <div className="hero-title-row">
            <h1>
              Monsters
              <span>in the Making</span>
            </h1>
          </div>
          <p className="subtitle">An interactive archive of ten weeks of writing, adaptation, and revision.</p>
          <p className="byline">
            <span>Alexis Ma</span>
            <span>ENGL 182</span>
            <span>Autumn 2026</span>
          </p>
          <div className="palette-rules" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <nav className="hero-contents" aria-label="Contents">
            <ol>
              {contents.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} data-index-link>
                    <span className="numeral">{item.numeral}</span>
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </header>

        <section id="introduction" aria-labelledby="introduction-title">
          <SectionHeading numeral="I" kicker="Homepage" title="Introduction" headingId="introduction-title" />
          <Prose source={writing.introduction} />
        </section>

        <section id="showcase" aria-labelledby="showcase-title">
          <SectionHeading numeral="II" kicker="Showcase" title="Revised MP2 pitch" headingId="showcase-title" />
          <Prose source={writing.mp2Revised} />
          <div className="archive-block">
            <p className="kicker">Original submission</p>
            <p className="archive-note">
              The original MP2 you submitted is the PDF linked below. The revised pitch is the letter above.
            </p>
            <Catalog doc={mp2} anchor showLabel={false} />
          </div>
        </section>

        <section id="prototype" aria-labelledby="prototype-title">
          <SectionHeading
            numeral="III"
            kicker="Interactive prototype"
            title="Cat General cup"
            headingId="prototype-title"
          />
          <p className="deck">
            A boba cup wearing the colored sleeve comic,{" "}
            <span lang="zh-Hant">貓將軍</span>, Cat General of Toucheng.
          </p>
          <CupExperience />
          <ComicArchive />
        </section>

        <section id="original" aria-labelledby="original-title">
          <SectionHeading
            numeral="IV"
            kicker="Record"
            title="Original MP2 and revision history"
            headingId="original-title"
          />
          <p className="archive-note">
            The colored drawing is on page 3 of the original MP2. The uncolored drawing is on page 3 of SA3, filed
            in the compendium.
          </p>
          <Catalog doc={mp2} showLabel={false} />
          <div className="archive-block">
            <h3 className="subhead">Revision history</h3>
            <Prose source={writing.revisionHistory} />
          </div>
        </section>

        <section id="showcase-reflection" aria-labelledby="showcase-reflection-title">
          <SectionHeading
            numeral="V"
            kicker="Reflection"
            title="Showcase reflection"
            headingId="showcase-reflection-title"
          />
          <Prose source={writing.showcaseReflection} />
        </section>

        <section id="final-reflection" aria-labelledby="final-reflection-title">
          <SectionHeading numeral="VI" kicker="Reflection" title="Final reflection" headingId="final-reflection-title" />
          <Prose source={writing.finalReflection} />
        </section>

        <section id="compendium" aria-labelledby="compendium-title">
          <SectionHeading numeral="VII" kicker="Compendium" title="Earlier submissions" headingId="compendium-title" />
          <p className="archive-note">SA2, MP1, and SA3 are filed here.</p>
          <Catalog doc={sa2} anchor />
          <Catalog doc={mp1} anchor />
          <Catalog doc={sa3} anchor />
        </section>

        <section id="letter" aria-labelledby="letter-title">
          <SectionHeading numeral="VIII" kicker="Correspondence" title="Letter to Rory" headingId="letter-title" />
          <Prose source={writing.letterToRory} />
        </section>

        <section id="release" aria-labelledby="release-title">
          <SectionHeading numeral="IX" kicker="Release" title="Release statement" headingId="release-title" />
          <Prose source={writing.release} />
        </section>

        <footer className="colophon">
          <p>Alexis Ma</p>
          <p>University of Washington · ENGL 182 · Autumn 2026</p>
          <p>Monsters in the Making</p>
        </footer>
      </main>
    </Shell>
  );
}
