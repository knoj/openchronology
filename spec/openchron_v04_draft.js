const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, WidthType, ShadingType,
  LevelFormat, PageBreak
} = require('docx');
const fs = require('fs');

// ── Design tokens ─────────────────────────────────────────────────────────────
const NAVY    = "1F4E79";
const BLUE    = "2E75B6";
const CODE_BG = "F2F2F2";
const TH_BG   = "D6E4F0";
const ALT_BG  = "F7FBFF";
const NOTE_BG = "EFF7FF";
const BORDER  = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const BORDERS = { top: BORDER, bottom: BORDER, left: BORDER, right: BORDER };

// ── Primitive helpers ─────────────────────────────────────────────────────────
const sp = () => new Paragraph({ children: [new TextRun("")], spacing: { after: 80 } });
const pb = () => new Paragraph({ children: [new PageBreak()] });

const run  = (t, o={}) => new TextRun({ text:t, font:"Arial", size:22, ...o });
const bold = t => run(t, { bold:true });
const ital = t => run(t, { italics:true });
const mono = t => new TextRun({ text:t, font:"Courier New", size:18 });

function h1(t){ return new Paragraph({ heading:HeadingLevel.HEADING_1, spacing:{before:360,after:120},
  children:[new TextRun({text:t,font:"Arial",size:36,bold:true,color:NAVY})] }); }
function h2(t){ return new Paragraph({ heading:HeadingLevel.HEADING_2, spacing:{before:280,after:100},
  children:[new TextRun({text:t,font:"Arial",size:28,bold:true,color:NAVY})] }); }
function h3(t){ return new Paragraph({ heading:HeadingLevel.HEADING_3, spacing:{before:200,after:80},
  children:[new TextRun({text:t,font:"Arial",size:24,bold:true,color:NAVY})] }); }
function h4(t){ return new Paragraph({ heading:HeadingLevel.HEADING_4, spacing:{before:160,after:60},
  children:[new TextRun({text:t,font:"Arial",size:22,bold:true,color:BLUE})] }); }

function p(runs, opts={}){
  const ch = typeof runs==='string'
    ? [new TextRun({text:runs,font:"Arial",size:22})] : runs;
  return new Paragraph({ children:ch, spacing:{after:120}, ...opts });
}

function bul(runs, level=0){
  const ch = typeof runs==='string'
    ? [new TextRun({text:runs,font:"Arial",size:22})] : runs;
  return new Paragraph({ numbering:{reference:"bullets",level}, children:ch, spacing:{after:60} });
}

function note(text){
  return new Paragraph({
    children:[
      new TextRun({text:"NOTE: ",font:"Arial",size:20,bold:true,color:BLUE}),
      new TextRun({text,font:"Arial",size:20,italics:true})
    ],
    spacing:{before:80,after:80},
    shading:{type:ShadingType.CLEAR,fill:NOTE_BG},
    indent:{left:360,right:360}
  });
}

function warn(text){
  return new Paragraph({
    children:[
      new TextRun({text:"IMPORTANT: ",font:"Arial",size:20,bold:true,color:"C00000"}),
      new TextRun({text,font:"Arial",size:20,italics:true})
    ],
    spacing:{before:80,after:80},
    shading:{type:ShadingType.CLEAR,fill:"FFF2F2"},
    indent:{left:360,right:360}
  });
}

function code(lines){
  const arr = typeof lines==='string' ? lines.split('\n') : lines;
  return arr.map((line,i)=> new Paragraph({
    children:[new TextRun({text:line||' ',font:"Courier New",size:18})],
    spacing:{before:i===0?80:0,after:i===arr.length-1?80:0},
    shading:{type:ShadingType.CLEAR,fill:CODE_BG},
    indent:{left:360,right:360}
  }));
}

function tbl(headers, rows, cols){
  const total = cols.reduce((a,b)=>a+b,0);
  const cell = (content, isHdr, ci, ri=0) => new TableCell({
    borders:BORDERS,
    width:{size:cols[ci],type:WidthType.DXA},
    shading:{type:ShadingType.CLEAR, fill:isHdr ? TH_BG : (ri%2===0?"FFFFFF":ALT_BG)},
    margins:{top:80,bottom:80,left:120,right:120},
    children:[new Paragraph({
      spacing:{after:0},
      children: typeof content==='string'
        ? [new TextRun({text:content,font:"Arial",size:20,bold:isHdr})]
        : content
    })]
  });
  return new Table({
    width:{size:total,type:WidthType.DXA},
    columnWidths:cols,
    rows:[
      new TableRow({ children: headers.map((h,i)=>cell(h,true,i)) }),
      ...rows.map((row,ri)=> new TableRow({ children:row.map((c,ci)=>cell(c,false,ci,ri)) }))
    ]
  });
}

// ── CONTENT ───────────────────────────────────────────────────────────────────
const C = [

  // Title
  new Paragraph({ alignment:AlignmentType.CENTER, spacing:{before:480,after:120},
    children:[new TextRun({text:"OpenChronology Specification",font:"Arial",size:56,bold:true,color:NAVY})] }),
  new Paragraph({ alignment:AlignmentType.CENTER, spacing:{after:80},
    children:[new TextRun({text:"Version 0.4  —  Pre-Release Draft",font:"Arial",size:28,italics:true,color:"555555"})] }),
  sp(),
  tbl(["Field","Value"],[
    ["Status",          "Pre-Release Draft"],
    ["Version",         "0.4"],
    ["Previous Version","0.3 (May 2026)"],
    ["Last Updated",    "June 1, 2026"],
    ["Maintainers",     "OpenChronology Working Group"],
    ["License",         "CC-BY-4.0"],
    ["Schema Base URL", "https://schemas.openchronology.org/v0.4/"],
  ],[2800,6560]),
  sp(), pb(),

  // ── 1. Introduction ──────────────────────────────────────────────────────────
  h1("1. Introduction"),
  p("OpenChronology is a platform-agnostic standard for storing, sharing, and visualizing chronological data. Unlike legacy timeline formats which focus solely on dates (ISO 8601), OpenChronology treats time as a flexible variable, allowing for the representation of:"),
  bul([bold("Absolute History: "), run("Strictly dated events (Gregorian, Julian).")]),
  bul([bold("Relative Time: "), run("Project management (Day 1, Day 5) or video timestamps.")]),
  bul([bold("Fictional Universes: "), run("Custom calendars (Stardates, Fantasy Epochs).")]),
  bul([bold("Deep Time: "), run("Geologic and cosmic scales.")]),
  sp(),
  p([bold("Universal Portability"), run(" is the primary goal: an event created in a project management app should be renderable in a historical visualization app without data loss.")]),
  sp(),

  h2("1.1. The Document-Per-Event Model"),
  p("OpenChronology follows a document-per-event architecture. Each event is a standalone, self-contained file — independently citable, linkable, and portable. This is analogous to how the web works: every Wikipedia article is its own URL. Every .chron file is its own citable artifact."),
  sp(),
  p("This architecture enables a distributed timeline ecosystem with no central database required. Events live wherever their authors host them, linked by UUID and canonical URL, assembled into timelines by bundle packages or streaming feeds."),
  sp(),
  p("A key intended use case is supporting authors, game designers, screenwriters, and world-builders in developing fictional universes — working entirely on a local machine during development, then publishing to the web when ready. All reference types (calendar, universe, asset) support local file paths, absolute file URIs, and remote URLs equally."),
  sp(),

  h2("1.2. File Family Overview"),
  tbl(["Format Name","Extension","Contains","Analogous to"],[
    ["Event File",        ".chron",       "A single event, era, or marker",                    "A Wikipedia article"],
    ["Calendar Definition",".chroncal",   "A single reusable calendar definition",              "A shared stylesheet"],
    ["Universe Definition",".chronverse", "A single universe definition with canon scopes",     "A world-building bible entry"],
    ["Bundle Package",    ".chronpkg",    "A collection of .chron files plus assets",           "A book or anthology"],
    ["Streaming Feed",    ".chronstream", "A lightweight collection of events without assets",  "An RSS feed"],
  ],[2400,1800,3400,1760]),
  sp(),

  h2("1.3. Founding Motivation — Why OpenChronology Exists"),
  p("OpenChronology was born from a simple but profound observation: the tools we use to track time are too narrow for the full range of human storytelling and record-keeping."),
  sp(),
  p("A soil moisture sensor reading on a Tuesday afternoon and the fall of Constantinople belong on the same timeline. A fantasy world's Age of Dragons and a software team's sprint calendar should speak the same data language. A historian validating a Wikipedia article and a novelist building the next Middle-earth should reach for the same standard."),
  sp(),
  p([run("The "), bold("1000 Year Project"), run(" (1000yearproject.org) illustrates this most dramatically — an initiative to document the complete life of a redwood tree from the moment it sprouts to the day it falls, capturing daily photography, environmental sensor data, and eventually full lidar and photogrammetry scans across a millennium. A redwood alive today may have sprouted before the Magna Carta was signed. Tracking it meaningfully requires a standard that can hold a daily humidity reading and a century of world history with equal precision.")]),
  sp(),
  p("But the same standard that serves a thousand-year tree serves the video game developer building a fictional universe from scratch, the screenwriter mapping a character's journey across decades, the family historian connecting generations across a century, and the project manager tracking a six-week product launch. Each of these is a different scale, a different domain, a different kind of story — but all of them are fundamentally the same problem: events in time, connected by meaning."),
  sp(),
  p("OpenChronology is the standard that says all of these belong together. Not because they share a server or a platform, but because they share a common language for describing when things happened, how certain we are, how significant they were, and how they relate to everything else."),
  sp(),
  p([run("We are documenting future history. We are building worlds. We are connecting people to timescales larger than themselves.", { italics: true })]),
  sp(), pb(),

  // ── 2. File Format ───────────────────────────────────────────────────────────
  h1("2. File Format"),
  tbl(["Extension","MIME Type","Encoding"],[
    [".chron",       "application/vnd.openchronology+json",             "UTF-8"],
    [".chroncal",    "application/vnd.openchronology.calendar+json",    "UTF-8"],
    [".chronverse",  "application/vnd.openchronology.universe+json",    "UTF-8"],
    [".chronpkg",    "application/vnd.openchronology.package+zip",      "UTF-8 (manifest and JSON contents)"],
    [".chronstream", "application/vnd.openchronology.stream+ndjson",    "UTF-8"],
  ],[2400,4200,2760]),
  sp(),

  h2("2.1. Reference Resolution"),
  p("All file references — to calendars, universes, assets, and related events — support three addressing modes:"),
  sp(),
  tbl(["Mode","Format","Example","Use case"],[
    ["Relative path", "Relative to current file", "./calendars/shire.chroncal", "Local development, bundled packages"],
    ["Absolute local","file:// URI scheme",        "file:///Users/tolkien/universe/calendars/shire.chroncal","Cross-directory local references"],
    ["Remote URL",    "https:// URL",              "https://calendars.tolkienestate.com/shire.chroncal","Published authoritative definitions"],
  ],[1800,2400,3200,1960]),
  sp(),
  note("All three modes are first-class. Local file support is an intentional design requirement — authors working on unpublished fictional universes should be able to use OpenChronology entirely offline."),
  sp(),

  h2("2.2. Date Value Formatting"),
  p("OpenChronology uses ISO 8601 date format for all computational date values. ISO 8601 expresses dates as YYYY-MM-DD — four-digit year, two-digit month, two-digit day, separated by hyphens. Full datetime values follow the pattern YYYY-MM-DDTHH:MM:SSZ."),
  sp(),
  p([bold("Examples:")]),
  bul([mono("1969-07-20"), run(" — July 20, 1969")]),
  bul([mono("1969-07-20T20:17:00Z"), run(" — July 20, 1969 at 20:17 UTC")]),
  bul([mono("-0066-01-01"), run(" — 66 BCE")]),
  sp(),
  p([bold("BCE (Negative) Years — Zero-Padding Requirement")]),
  p("BCE years MUST be zero-padded to at least four digits after the minus sign. This is a requirement inherited from ISO 8601 and is non-negotiable for two reasons:"),
  bul([bold("Lexicographic sorting: "), run("ISO 8601 date strings are designed to sort correctly as plain strings. This only works if the year component has consistent width. \u2212\u20000200-01-01 sorts before \u2212\u20000066-01-01 correctly; \u2212200 vs \u221266 breaks string comparison.")]),
  bul([bold("Parser unambiguity: "), run("A naïve parser splitting on hyphens will misidentify the sign character as a date separator if fewer than four digits follow it, producing incorrect results silently.")]),
  sp(),
  p([bold("Correct and incorrect examples:")]),
  bul([mono("-0066-01-01"), run(" \u2714  Correct — 66 BCE, zero-padded to 4 digits")]),
  bul([mono("-0200-01-01"), run(" \u2714  Correct — 200 BCE, zero-padded to 4 digits")]),
  bul([mono("-66-01-01"),   run(" \u2718  Invalid — fewer than 4 year digits after minus sign")]),
  bul([mono("-200-01-01"),  run(" \u2718  Invalid — fewer than 4 year digits after minus sign")]),
  sp(),
  note("Validators and authoring tools SHOULD emit a warning — not a fatal error — when a BCE date with fewer than four year digits is encountered, and SHOULD suggest the zero-padded correction."),
  sp(),
  p("ISO 8601 was chosen for three reasons:"),
  bul([bold("Unambiguous — "), run("04-05-06 is genuinely unclear; 2006-05-04 is not.")]),
  bul([bold("Internationally consistent — "), run("avoids confusion between US convention (MM/DD/YYYY) and European convention (DD/MM/YYYY).")]),
  bul([bold("Lexicographically sortable — "), run("dates sort correctly as plain strings, which simplifies database indexing and parser logic.")]),
  sp(),
  note("Important for US-based authors and developers: ISO 8601 differs from the common US convention of MM/DD/YYYY. July 20, 1969 is written 1969-07-20, not 07/20/1969."),
  sp(),
  p("This format applies only to computational values in temporal.start_value and temporal.end_value. How a date is displayed to users is entirely separate — controlled by content.date_label and temporal.format_hint, which can represent any convention the author or renderer prefers."),
  sp(),

  h2("2.3. Schema Version Compatibility"),
  p("OpenChronology uses Semantic Versioning (SemVer) for schema_version. The version number carries explicit meaning for parser compatibility."),
  sp(),
  tbl(["Change type","Version bump","Meaning"],[
    ["New optional field added",   "MINOR (0.2 → 0.3)", "Backward compatible — older parsers ignore unknown fields"],
    ["Field renamed or removed",   "MAJOR (0.x → 1.0)", "Breaking change — migration guide published"],
    ["Field meaning changed",      "MAJOR",             "Breaking change — migration guide published"],
    ["Security-critical change",   "MAJOR",             "Breaking change — prominent parser warning required"],
  ],[2800,2400,4160]),
  sp(),
  p([bold("The core compatibility rule: "), run("A parser conforming to version X.Y can load any file with the same MAJOR version regardless of MINOR version. Parsers encountering a higher MAJOR version MUST warn the user but SHOULD still attempt to load. Parsers encountering a lower MAJOR version SHOULD apply best-effort compatibility mode.")]),
  sp(),
  p([bold("The unknown field rule: "), run("Parsers MUST silently ignore unrecognized fields rather than failing. This is the mechanism that makes MINOR version compatibility automatic — a v0.2 parser loading a v0.3 file simply ignores the new optional fields it does not understand.")]),
  sp(),
  p([bold("Backward compatibility commitment: "), run("MINOR versions are always backward compatible. MAJOR versions will be accompanied by a published migration guide and a conversion tool. Authors should never need to manually migrate .chron files.")]),
  sp(),
  tbl(["Scenario","Required behavior"],[
    ["File MINOR newer than parser",  "Load normally — ignore unrecognized fields"],
    ["File MINOR older than parser",  "Load normally — apply defaults for missing optional fields"],
    ["File MAJOR newer than parser",  "MUST warn user, SHOULD attempt load, surface unsupported features as diagnostics"],
    ["File MAJOR older than parser",  "SHOULD warn user, apply compatibility shim, load with best effort"],
    ["schema_version absent",         "Assume oldest known version, warn, attempt load"],
    ["$schema URL fetch fails",       "Ignore silently — never a fatal error"],
  ],[3600,5760]),
  sp(),
  p([bold("Optional schema fetch: "), run("Full tier parsers MAY fetch the schema at the declared $schema URL to perform strict validation. Parsers MUST NOT require the fetch to succeed in order to parse the file. This is an optional strict validation mode, not a parsing dependency.")]),
  sp(),

  h3("2.3.1. Multi-Version Parser Registry"),
  p("Parsers MAY implement a versioned parser registry — an internal mapping of schema version strings to their corresponding parsing rulesets. A registry-capable parser that receives a collection of .chron files with differing schema_version values SHOULD parse each file against its declared version's ruleset rather than normalizing all files to the parser's highest supported version."),
  sp(),
  p("Registry-capable parsers SHOULD normalize all parsed events into a version-agnostic internal event model before rendering, allowing events from different schema versions to coexist in the same timeline view. The internal model SHOULD be a superset of all supported versions — unknown fields from newer versions are carried through as opaque data rather than discarded."),
  sp(),
  p("Parsers MUST declare which schema versions their registry supports. A file whose schema_version is not in the parser's registry falls back to the standard version mismatch handling rules above."),
  sp(),

  h2("2.4. OpenChronology Reference Library (Future Direction)"),
  p("The OpenChronology Working Group intends to publish an official reference library in common programming languages. The library will provide:"),
  bul("A conformant multi-version parser registry out of the box"),
  bul("Built-in resolution of .chroncal and .chronverse references"),
  bul("A version-agnostic internal event model that all supported schema versions normalize to"),
  bul("Schema validation for each supported version"),
  bul("Export to all defined transport formats (.chronpkg, .chronstream)"),
  sp(),
  p("Priority languages for the initial release are JavaScript/TypeScript, Python, and Rust. Until the reference library is available, implementers are encouraged to share parser implementations openly to accelerate ecosystem development."),
  sp(), pb(),

  // ── 3. The .chron File ───────────────────────────────────────────────────────
  h1("3. The .chron Event File"),
  p("A .chron file contains exactly one event. It is the atomic, portable unit of the OpenChronology ecosystem. The root object has three blocks: meta, definitions, and event."),
  ...code(`{
  "meta": {
    "schema_version": "0.4",
    "author": "String or Array (Optional)",
    "license": "String (Optional)",
    "generator": "String (Optional)",
    "canonical_url": "https://example.com/events/moon-landing.chron",
    "$schema": "https://schemas.openchronology.org/v0.4/core.schema.json"
  },
  "definitions": {
    "universes": { ... },
    "calendars":  { ... },
    "bodies":     { ... }
  },
  "event": { ... }
}`),
  sp(),

  h2("3.1. The meta Block"),
  tbl(["Field","Required","Description"],[
    ["schema_version", "Yes", "Must be \"0.4\". Parsers use this to select the correct parsing rules."],
    ["author",         "No",  "String or array of strings. Names of the event's author(s)."],
    ["license",        "No",  "License identifier (e.g. \"CC-BY-4.0\")."],
    ["generator",      "No",  "Name of the software that produced this file."],
    ["canonical_url",  "No",  "The authoritative hosted URL for this .chron file. Enables external linking and deduplication during merges."],
    ["$schema",        "No",  "JSON Schema URL for validation tooling."],
  ],[2200,1200,5960]),
  sp(),

  h2("3.2. The definitions Block"),
  p("The definitions block declares the universes, calendars, and bodies referenced by this event. It applies only to the single event in this file. A .chron file that uses only built-in calendars and the real universe MAY omit definitions entirely — parsers MUST apply built-in defaults when it is absent."),
  sp(),

  h3("3.2.1. Universe References"),
  p("The universes block is a reference map. Each entry either declares a built-in universe or points to an external .chronverse file."),
  ...code(`"universes": {
  "real": {
    "type": "builtin"
  },
  "star_wars_disney": {
    "type": "external",
    "ref": "https://universes.starwars.com/disney-canon.chronverse",
    "ref_version": "1.0.0"
  },
  "my_fantasy_world": {
    "type": "external",
    "ref": "./universes/my-fantasy-world.chronverse"
  }
}`),
  sp(),
  p("Built-in universes recognized without an external file:"),
  tbl(["id","Description"],[
    ["real",     "The real world — SI seconds, absolute time. Always available. Never requires a network fetch."],
    ["relative", "A generic relative universe — requires an inline anchor if not using an external .chronverse file."],
  ],[1600,7760]),
  sp(),

  h3("3.2.2. Calendar References"),
  p("The calendars block is a reference map. Each entry either declares a built-in calendar or points to an external .chroncal file."),
  ...code(`"calendars": {
  "gregorian": {
    "type": "builtin"
  },
  "shire_reckoning": {
    "type": "external",
    "ref": "https://calendars.tolkienestate.com/shire-reckoning.chroncal",
    "ref_version": "1.0.0",
    "inline_fallback": {
      "epoch": { ... },
      "structure": { ... },
      "value_format": "YYYY-MMM-DD"
    }
  },
  "my_local_calendar": {
    "type": "external",
    "ref": "./calendars/fantasy-calendar.chroncal"
  }
}`),
  sp(),
  p("Built-in calendars recognized without an external file:"),
  tbl(["id","Standard","Value Format"],[
    ["gregorian", "ISO 8601 / Proleptic Gregorian", "YYYY-MM-DD or YYYY-MM-DDTHH:MM:SSZ"],
    ["julian",    "Julian Calendar",                "YYYY-MM-DD"],
    ["islamic",   "Islamic Hijri (civil)",          "YYYY-MM-DD"],
    ["hebrew",    "Hebrew Calendar",                "YYYY-MM-DD"],
    ["chinese",   "Chinese Lunisolar",              "cycle-year-month-day"],
    ["unix",      "POSIX Epoch (seconds)",          "Integer or decimal string"],
    ["jdn",       "Julian Day Number",              "Decimal string"],
  ],[2000,3200,4160]),
  sp(),
  note("The inline_fallback field allows a .chron file to include a local copy of a calendar definition for offline resilience. Parsers MUST prefer the external ref when reachable, falling back to inline_fallback only when the ref cannot be resolved."),
  sp(),

  h2("3.3. Minimum Valid .chron File"),
  p("A .chron file requires only three fields to be fully conformant. Everything else is optional."),
  ...code(`{
  "meta": {
    "schema_version": "0.4"
  },
  "event": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "content": {
      "title": "The Battle of Helm's Deep"
    }
  }
}`),
  sp(),
  p("Note that event.type is absent — parsers MUST default it to \"event\" when not specified."),
  sp(),
  note("While temporal is optional, events without it cannot be sorted, filtered by date, or placed on a timeline axis. Authors are encouraged to include at minimum a start_value and precision as soon as any date information is known — even an approximate precision: 'circa' with an uncertainty range is more useful than no temporal data at all. The minimum above is intentionally designed to support authors in early world-building stages who know what happened but have not yet decided when."),
  sp(),

  h2("3.4. Complete .chron Example"),
  ...code(`{
  "meta": {
    "schema_version": "0.4",
    "canonical_url": "https://history.example.com/events/moon-landing.chron",
    "license": "CC-BY-4.0",
    "generator": "OpenChronology Author 1.0"
  },
  "definitions": {
    "universes": {
      "real": { "type": "builtin" }
    },
    "calendars": {
      "gregorian": { "type": "builtin" }
    }
  },
  "event": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "type": "event",
    "content": {
      "title": "Apollo 11 Moon Landing",
      "description": "Neil Armstrong and Buzz Aldrin become the **first humans** to land on the Moon.",
      "description_format": "markdown",
      "date_label": "July 20, 1969",
      "tags": ["space", "science", "USA"],
      "translations": {
        "fr": {
          "title": "Alunissage d'Apollo 11",
          "description": "Neil Armstrong et Buzz Aldrin deviennent les premiers humains à marcher sur la Lune.",
          "date_label": "20 juillet 1969"
        }
      }
    },
    "temporal": {
      "universe": "real",
      "calendar": "gregorian",
      "start_value": "1969-07-20",
      "end_value": "1969-07-24",
      "precision": "day",
      "format_hint": { "pattern": "MMMM D, YYYY" }
    },
    "spatial": {
      "body": "moon",
      "geometry": {
        "type": "Point",
        "coordinates": [23.47314, 0.67416, 0],
        "label": "Tranquility Base"
      }
    },
    "significance": {
      "value": 980,
      "temporal_scope": "generational",
      "geographic_scope": "global",
      "metrics": [
        { "type": "scientific", "value": 1000 },
        { "type": "political",  "value": 950  }
      ]
    },
    "relations": [
      {
        "type": "follows",
        "target_id": "UUID-of-apollo-11-launch",
        "target_url": "https://history.example.com/events/apollo-11-launch.chron",
        "description": "Follows the Apollo 11 launch on July 16.",
        "bidirectional": true
      }
    ]
  }
}`),
  sp(), pb(),

  // ── 4. The .chroncal File ────────────────────────────────────────────────────
  h1("4. The Calendar Definition File (.chroncal)"),
  p("A .chroncal file is a standalone JSON document describing a single calendar system. It is independently hosted and referenceable by any number of .chron files. An official calendar published by Disney or the Tolkien Estate becomes a trusted, citable resource."),
  ...code(`{
  "meta": {
    "id": "shire-reckoning",
    "version": "1.0.0",
    "display_name": "Shire Reckoning",
    "author": "The Tolkien Estate",
    "license": "CC-BY-NC-4.0",
    "canonical_url": "https://calendars.tolkienestate.com/shire-reckoning.chroncal",
    "description": "The official Hobbit calendar of the Shire, per LOTR Appendix D."
  },
  "calendar": {
    "epoch": {
      "description": "Year 1 SR = Third Age 1601",
      "reference_universe": "real",
      "reference_value": "-0600-01-01T00:00:00Z"
    },
    "structure": { ... },
    "value_format": "YYYY-MMM-DD"
  }
}`),
  sp(),

  h2("4.1. Calendar Structure Types"),
  h3("4.1.1. Structure Type: linear"),
  p("For monotonic, non-cyclical scales: stardates, project day counters, geologic time. The unit_length_seconds field defines one unit in SI seconds."),
  ...code(`"structure": {
  "type": "linear",
  "unit_name": "stardate",
  "unit_length_seconds": 30618
},
"value_format": "decimal"`),
  sp(),

  h3("4.1.2. Structure Type: cyclic"),
  p("For calendars with named months, seasons, or ages. Supports intercalary days and leap rules. Month names in the months array are the valid values for temporal.*_value strings and recurrence.on.month fields."),
  ...code(`"structure": {
  "type": "cyclic",
  "year_length_days": 365,
  "months": [
    { "name": "Afteryule",   "days": 30 },
    { "name": "Solmath",     "days": 30 },
    { "name": "Rethe",       "days": 30 },
    { "name": "Astron",      "days": 30 },
    { "name": "Thrimidge",   "days": 30 },
    { "name": "Forelithe",   "days": 30 },
    { "name": "Overlithe",   "days": 1, "intercalary": true },
    { "name": "Afterlithe",  "days": 30 },
    { "name": "Wedmath",     "days": 30 },
    { "name": "Halimath",    "days": 30 },
    { "name": "Winterfilth", "days": 30 },
    { "name": "Blotmath",    "days": 30 },
    { "name": "Foreyule",    "days": 30 },
    { "name": "Yule",        "days": 1, "intercalary": true }
  ],
  "leap_rule": {
    "description": "Extra Overlithe every 4 years.",
    "anchor_year": 0,
    "extra_days": [
      {
        "after_month":     "Overlithe",
        "name":            "Overlithe (Leap)",
        "days":            1,
        "frequency_years": 4
      }
    ]
  }
},
"value_format": "YYYY-MMM-DD"`),
  sp(),

  h3("4.1.3. Leap Rule Fields"),
  p("The leap_rule object describes how and when extra days are added to (or removed from) a cyclic calendar on a recurring cycle."),
  tbl(["Field","Required","Description"],[
    ["description",   "No",  "Human-readable description of the leap rule — for documentation purposes only."],
    ["anchor_year",   "No",  "The year from which the leap cycle begins counting. Defaults to 0 (the calendar's own epoch year). Implementations MUST use this value to determine whether any given year is a leap year: a year Y is a leap year if (Y − anchor_year) mod frequency_years === 0."],
    ["extra_days",    "Yes", "Array of day-adjustment entries. Each entry applies independently. Entries may add or remove days."],
  ],[2400,1200,5760]),
  sp(),
  p("Each entry in extra_days has the following fields:"),
  tbl(["Field","Required","Description"],[
    ["after_month",     "Yes", "The month after which the extra day(s) are inserted (or from which days are removed)."],
    ["days",            "Yes", "Number of days to add or remove. MUST be a non-zero integer. Positive values add days; negative values remove days. This enables calendars where a month is shorter in a leap year."],
    ["frequency_years", "Yes", "How many years elapse between each occurrence of this adjustment. MUST be a positive integer ≥ 1. Each extra_days entry has its own independent frequency, enabling multiple concurrent leap cycles."],
    ["name",            "No",  "Display name for the inserted day(s). Used by renderers when the intercalary day is shown by name."],
  ],[2400,1200,5760]),
  sp(),
  note("Prior to v0.4, frequency_years was a single top-level field on the leap_rule object rather than per-entry. Files authored under v0.3 with a top-level frequency_years MUST be upgraded: move the value into each extra_days item. The v0.4 Validator will flag this pattern and offer an automatic correction."),
  sp(),
  p("Example — a calendar with two independent leap cycles: one that adds a day every 4 years, and one that removes a day from a different month every 100 years:"),
  ...code(`"leap_rule": {
  "description": "4-year add cycle and 100-year correction cycle.",
  "anchor_year": 0,
  "extra_days": [
    {
      "after_month":     "Midsummer",
      "name":            "Leap Day",
      "days":            1,
      "frequency_years": 4
    },
    {
      "after_month":     "Harvest",
      "days":            -1,
      "frequency_years": 100
    }
  ]
}`),
  sp(), pb(),

  // ── 5. The .chronverse File ──────────────────────────────────────────────────
  h1("5. The Universe Definition File (.chronverse)"),
  p("A .chronverse file is a standalone JSON document describing a single universe. It is independently hosted and referenceable by any number of .chron files. It carries richer information than an inline universe definition — authorship, default calendar, canon scope declarations, and related universes."),
  sp(),
  p("The real universe is a built-in and never requires a .chronverse file. All other universes — fictional, relative, or custom — benefit from an external definition."),
  ...code(`{
  "meta": {
    "id": "star-wars-disney",
    "version": "1.0.0",
    "display_name": "Star Wars Galaxy (Disney Canon)",
    "author": "Lucasfilm Ltd.",
    "license": "All Rights Reserved",
    "canonical_url": "https://universes.starwars.com/disney-canon.chronverse",
    "description": "The primary Star Wars universe as established by Disney canon from 2014 onward.",
    "tags": ["sci-fi", "space-opera", "fictional"]
  },
  "universe": {
    "type": "relative",
    "anchor": {
      "target_universe": "real",
      "offset_value": "1977-05-25T00:00:00Z",
      "scale_factor": 1.0
    },
    "defaults": {
      "calendar": "galactic_standard",
      "calendar_ref": "https://calendars.starwars.com/galactic-standard.chroncal",
      "body": "star_wars_galaxy"
    },
    "canon_scopes": [
      {
        "id": "canon",
        "display_name": "Disney Canon",
        "description": "Works approved by Lucasfilm after April 2014.",
        "supersedes": "legends"
      },
      {
        "id": "legends",
        "display_name": "Star Wars Legends",
        "description": "Formerly Expanded Universe — works published before April 2014.",
        "superseded_by": "canon"
      }
    ],
    "related_universes": [
      {
        "id": "star_wars_legends",
        "ref": "https://universes.starwars.com/legends.chronverse",
        "relationship": "variant_of"
      }
    ]
  }
}`),
  sp(),

  h2("5.1. Universe Structure"),
  tbl(["Field","Required","Description"],[
    ["type",               "Yes", "absolute or relative"],
    ["anchor",             "If relative", "Anchors this universe to a target universe at a known offset"],
    ["defaults.calendar",  "No",  "Default calendar ID for events in this universe. Events that declare this universe MAY omit temporal.calendar."],
    ["defaults.calendar_ref","No","URL or path to the .chroncal file for the default calendar"],
    ["defaults.body",      "No",  "Default spatial body for events in this universe"],
    ["canon_scopes",       "No",  "Array of declared canon scope objects. Provides authoritative definitions for canon.scope values used in relation objects."],
    ["related_universes",  "No",  "Array of related universe references (variants, parallels, branches)"],
  ],[2600,1600,5160]),
  sp(),

  h2("5.2. Canon Scope Declarations"),
  p("The canon_scopes array is the authoritative definition of valid canon.scope values for this universe. Parsers validating relation.canon.scope values SHOULD check them against this array when the universe definition is resolved."),
  tbl(["Field","Required","Description"],[
    ["id",           "Yes", "The string used in relation.canon.scope"],
    ["display_name", "Yes", "Human-readable name"],
    ["description",  "No",  "Explanation of what this scope covers"],
    ["supersedes",   "No",  "ID of the canon scope this one replaces"],
    ["superseded_by","No",  "ID of the canon scope that replaced this one"],
  ],[2000,1200,6160]),
  sp(),

  h2("5.3. Default Calendar Inheritance"),
  p("When a .chron file references a universe that declares defaults.calendar, events in that universe MAY omit temporal.calendar. Parsers MUST substitute the universe's default calendar when temporal.calendar is absent from an event that references a universe with a declared default."),
  p("This significantly reduces verbosity for .chron files set in well-defined fictional universes — a Star Wars event need not redeclare the Galactic Standard Calendar on every file."),
  sp(), pb(),

  // ── 6. The Event Object ──────────────────────────────────────────────────────
  h1("6. The Event Object"),
  p("The event object is the content of a .chron file. Its type field determines its role:"),
  sp(),
  tbl(["type","Category","Description"],[
    ["event",      "Functional",     "A standard point or span in time — DEFAULT when type is absent"],
    ["era",        "Functional",     "A named period that may contain other events"],
    ["marker",     "Functional",     "A reference point or annotation"],
    ["tombstone",  "Administrative", "A soft-deletion record for merge protection"],
    ["deprecated", "Administrative", "An event that still exists but has been superseded"],
  ],[1800,1800,5760]),
  sp(),
  note("Administrative types (tombstone, deprecated) MUST carry an original_type field in their respective metadata block to preserve the functional type they replaced. Parsers MUST use original_type — not the top-level type — when making rendering decisions."),
  sp(),

  h2("6.1. Core Identity & Localization (content)"),
  ...code(`"content": {
  "title": "The Council of Elrond",
  "description": "A **pivotal meeting** in Rivendell...",
  "description_format": "markdown",
  "date_label": "25th of Halimath, SR 1418",
  "tags": ["diplomacy", "fellowship", "ring-war"],
  "sources": [
    {
      "url":   "https://en.wikipedia.org/wiki/Council_of_Elrond",
      "title": "Wikipedia — Council of Elrond",
      "type":  "wikipedia"
    }
  ],
  "translations": {
    "fr": {
      "title":       "Le Conseil d'Elrond",
      "description": "Une réunion **cruciale** à Rivendell...",
      "date_label":  "25 Halimath, SR 1418"
    }
  }
}`),
  sp(),

  h3("6.1.1. The description_format Field"),
  p("Controls how the description field is interpreted by renderers."),
  tbl(["Value","Meaning","Security requirement"],[
    ["plain",    "Plain text — default when field is absent. Safe for all renderers.", "None"],
    ["markdown", "CommonMark-compliant Markdown. Degrades gracefully to readable plain text.", "Renderers SHOULD strip raw HTML within Markdown"],
    ["html",     "Full HTML. Full tier only.", "Parsers MUST sanitize: strip <script>, <iframe>, event handlers, and external resource references"],
  ],[1600,3600,4160]),
  sp(),
  warn("html is only permitted in Full conformance tier implementations. Core and Standard tier parsers that encounter description_format: 'html' MUST fall back to rendering the raw string as plain text and SHOULD emit a warning."),
  sp(),
  p("The description_format field applies to all translations as well as the base description. A translation MAY use a different format than the base content — the format declared on the base content block is the default for all translations unless overridden per translation."),
  sp(),

  h3("6.1.2. The sources Array"),
  p("The sources array is the correct location for external citations — Wikipedia articles, official pages, academic papers, archival sources, news articles, and any other external URL. This field is distinct from the relations block, which is reserved for inter-.chron event links within the OpenChronology ecosystem."),
  ...code(`"sources": [
  {
    "url":   "https://en.wikipedia.org/wiki/Apollo_11",
    "title": "Wikipedia — Apollo 11",
    "type":  "wikipedia"
  },
  {
    "url":         "https://www.nasa.gov/mission/apollo-11/",
    "title":       "NASA Apollo 11 Mission Page",
    "type":        "official",
    "description": "Official NASA mission documentation"
  },
  {
    "url":   "https://doi.org/10.1126/science.example",
    "title": "Primary source paper",
    "type":  "academic"
  }
]`),
  sp(),
  tbl(["Field","Required","Description"],[
    ["url",         "Yes", "The URL of the external source. SHOULD be a stable, persistent URL."],
    ["title",       "Yes", "Human-readable title of the source."],
    ["type",        "Yes", "Source category — see vocabulary below."],
    ["description", "No",  "Optional annotation about what this source covers or why it is cited."],
  ],[1800,1200,6360]),
  sp(),
  tbl(["type","Description"],[
    ["wikipedia", "A Wikipedia article"],
    ["official",  "An official page from an authoritative organization (NASA, museum, institution)"],
    ["academic",  "A peer-reviewed paper, thesis, or scholarly publication"],
    ["archive",   "An archival source — library, museum record, digitized primary document"],
    ["news",      "A news article or journalistic report"],
    ["reference", "A general reference source — dictionary, encyclopedia, database"],
    ["custom",    "User-defined — description SHOULD be populated"],
  ],[1600,7760]),
  sp(),
  note("The sources array replaces the previously incorrect practice of using the relations block for external URL citations. relations is reserved exclusively for links between .chron files. Parsers encountering relation objects with no target_id and only external (non-.chron) target_url values SHOULD emit a warning and suggest migration to sources."),
  sp(),

  h2("6.2. Custom Data"),
  p("A schemaless bucket for user-defined or application-specific data. Reverse Domain Name Notation (RDNN) is recommended for keys to prevent collisions."),
  ...code(`"custom_data": {
  "com.mytaskapp.management": {
    "assignee": "Jon Reneberg",
    "status": "in_progress",
    "priority": "high"
  },
  "novel_writer": {
    "pov_character": "Frodo",
    "draft_status": "edited"
  }
}`),
  sp(),

  h2("6.3. Temporal Data"),
  p("The temporal block is the computational engine for date resolution. All display concerns belong in content.date_label or temporal.format_hint."),
  ...code(`"temporal": {
  "universe": "real",
  "calendar": "gregorian",
  "start_value": "1969-07-20",
  "end_value":   "1969-07-24",
  "precision":   "day",
  "format_hint": {
    "pattern":   "MMMM D, YYYY",
    "era_label": null
  },
  "uncertainty": {
    "type":         "range",
    "margin_value": 0,
    "margin_unit":  "day",
    "confidence":   1.0
  }
}`),
  sp(),
  note("start_value and end_value MUST follow ISO 8601 format. For BCE (negative) years, the year component MUST be zero-padded to at least four digits: \"-0066-01-01\" is correct for 66 BCE; \"-66-01-01\" is invalid. See §2.2 for the full requirement and rationale."),
  sp(),

  h3("6.3.1. Uncertainty Object"),
  tbl(["Field","Required","Description"],[
    ["type",         "Yes", "range, before, after, no_earlier_than, or no_later_than"],
    ["margin_value", "Yes", "The size of the uncertainty window"],
    ["margin_unit",  "Yes", "A valid precision unit"],
    ["confidence",   "No",  "0.0–1.0. Probability the true date falls within the expressed range. Defaults to null."],
  ],[2000,1200,6160]),
  sp(),

  h3("6.3.2. Precision — Controlled Vocabulary"),
  tbl(["Value","Description"],[
    ["millisecond", "Sub-second precision"],
    ["second",      "Precise to the second"],
    ["minute",      "Precise to the minute"],
    ["hour",        "Precise to the hour"],
    ["day",         "Precise to the calendar day"],
    ["month",       "Precise to the month"],
    ["year",        "Precise to the year"],
    ["decade",      "Precise to a 10-year window"],
    ["century",     "Precise to a 100-year window"],
    ["millennium",  "Precise to a 1,000-year window"],
    ["epoch",       "Geological or cosmological scale (Ma, Ga)"],
    ["circa",       "Approximate — should always pair with an uncertainty block"],
    ["custom",      "Defined by the calendar's own unit system"],
  ],[2200,7160]),
  sp(),

  h3("6.3.3. The format_hint Object"),
  tbl(["Field","Description"],[
    ["pattern",   "Unicode CLDR-style date pattern (YYYY, MMMM, MMM, MM, DD). Governs structure; locale governs language."],
    ["era_label", "String appended after the formatted date (e.g. 'SR', 'BBY', 'Third Age'). Null to suppress."],
  ],[2800,6560]),
  sp(),

  h2("6.4. Spatial Data"),
  p("Coordinates follow GeoJSON order: [longitude, latitude, altitude]."),
  ...code(`"spatial": {
  "body":          "earth",
  "crs":           "wgs84",
  "region_codes":  ["US-CA"],
  "custom_region": "The Shire",
  "geometry": {
    "type":          "Point",
    "coordinates":   [-118.75, 36.58, 0],
    "radius_meters": 5000,
    "label":         "Impact Zone"
  }
}`),
  sp(),
  p("Built-in body identifiers are recognized without requiring a definitions.bodies entry. When using a built-in body, the definitions.bodies entry may be omitted or declared as { type: 'builtin' }."),
  tbl(["Identifier","Body","Notes"],[
    ["earth",    "Earth",     "Default body. crs: 'wgs84' applies."],
    ["moon",     "Moon",      "Lunar coordinates. crs: 'moon_me' recommended."],
    ["mars",     "Mars",      "Martian coordinates. crs: 'mars_iau' recommended."],
    ["sun",      "Sun",       "Heliocentric reference. Use for solar events."],
  ],[2000,2200,5160]),
  sp(),
  note("For bodies not in the built-in list — fictional planets, space stations, custom worlds — declare a full body definition in definitions.bodies with name, type, and optional crs, image_url, width, and height fields."),
  sp(),

  h2("6.5. Media & Sync"),
  p("The alt field is required for accessibility-compliant renderers. When used inside a .chronpkg, asset URLs MAY use the chronpkg:// scheme (see §8.1.3)."),
  tbl(["type value","Description"],[
    ["video",    "Video file"],
    ["audio",    "Audio file"],
    ["image",    "Image file"],
    ["document", "Document file"],
  ],[2200,7160]),
  sp(),

  h2("6.6. Dynamic (Formulas)"),
  p("See §7.4 for full security requirements and expression grammar. Permitted target fields in Core and Standard tiers: spatial.geometry.coordinates, spatial.geometry.radius_meters, significance.value. The following MUST NOT be target fields in any tier: id, type, relations, recurrence, tombstone."),
  ...code(`"dynamic": {
  "enabled": true,
  "formulas": [
    {
      "target_field": "spatial.geometry.coordinates",
      "type":         "interpolation",
      "expression":   "interpolate(t, dataset)",
      "dataset": [
        [0,    [-118.75, 36.58,   0]],
        [3600, [-118.80, 36.60, 100]]
      ]
    }
  ]
}`),
  sp(),

  h2("6.7. Relations"),
  note("The relations array is OPTIONAL. Its absence is semantically equivalent to an empty array. Parsers MUST NOT require its presence to consider an event valid."),
  sp(),
  p("Relations are Weak References between .chron event files within the OpenChronology ecosystem. Every relation MUST include a target_id — the UUID-v4 of the target event. The target_url field carries the canonical_url of the target .chron file for cross-file resolution."),
  sp(),
  warn("Relations are exclusively for inter-.chron event links. External citations — Wikipedia articles, official pages, academic papers, and other non-.chron URLs — belong in content.sources (§6.1.2). Placing external URLs in the relations block is a schema violation in v0.3 and will fail validation."),
  sp(),
  ...code(`"relations": [
  {
    "type":          "caused_by",
    "target_id":     "UUID-v4",
    "target_url":    "https://example.com/events/related-event.chron",
    "description":   "Optional context",
    "canon":         { "scope": "universe_id", "status": "canon" },
    "confidence":    0.85,
    "bidirectional": false
  }
]`),
  sp(),
  p("The target_url field is new in v0.2. It carries the canonical_url of the target .chron file, enabling parsers to fetch and resolve cross-file relations. Parsers MAY follow target_url but MUST NOT require it to be reachable."),
  sp(),

  h3("6.7.1. Relationship Type Vocabulary"),
  tbl(["Category","Type","Implied Inverse"],[
    ["Hierarchical", "parent",          "child"],
    ["Hierarchical", "child",           "parent"],
    ["Ordering",     "precedes",        "follows"],
    ["Ordering",     "follows",         "precedes"],
    ["Ordering",     "concurrent_with", "self"],
    ["Causal",       "causes",          "caused_by"],
    ["Causal",       "caused_by",       "causes"],
    ["Causal",       "influences",      "influenced_by"],
    ["Causal",       "influenced_by",   "influences"],
    ["Spatial",      "contains",        "contained_by"],
    ["Spatial",      "contained_by",    "contains"],
    ["Continuity",   "contradicts",     "self"],
    ["Continuity",   "retcons",         "retconned_by"],
    ["Continuity",   "retconned_by",    "retcons"],
    ["Continuity",   "variant_of",      "self"],
    ["References",   "references",      "referenced_by"],
    ["References",   "referenced_by",   "references"],
  ],[2000,2400,4960]),
  sp(),

  h3("6.7.2. The canon Object"),
  p("Optional on any relation. Accepts a single object or an array for multi-scope events."),
  tbl(["status","Meaning"],[
    ["canon",     "Accepted as true within the declared scope"],
    ["legends",   "Formerly canon, now superseded"],
    ["disputed",  "The relationship is contested"],
    ["non_canon", "Explicitly outside the accepted continuity"],
    ["unknown",   "Canon status not established"],
  ],[2200,7160]),
  sp(),

  h2("6.8. Significance"),
  p("The significance block drives Level of Detail (LOD) rendering — the mechanism that determines which events appear at which zoom level, analogous to how Google Maps shows country names when zoomed out and restaurants when zoomed in."),
  note("The significance block is optional. Events without it are always visible at all zoom levels."),
  sp(),
  ...code(`"significance": {
  "value":            800,
  "temporal_scope":   "historical",
  "geographic_scope": "national",
  "metrics": [
    { "type": "political", "value": 900 },
    { "type": "cultural",  "value": 600 }
  ],
  "visibility": {
    "min_temporal_zoom":   "generational",
    "max_temporal_zoom":   "daily",
    "min_geographic_zoom": "regional",
    "max_geographic_zoom": "street"
  }
}`),
  sp(),

  h3("6.8.1. Temporal Scope Vocabulary"),
  tbl(["Value","Scale","Examples"],[
    ["epochal",     "Billions of years",    "Big Bang, stellar formation, mass extinctions"],
    ["millennial",  "Thousands of years",   "Rise of civilizations, fall of empires"],
    ["centennial",  "Hundreds of years",    "Major dynastic periods, long wars"],
    ["generational","Decades",              "Political movements, technological eras"],
    ["decadal",     "~10 years",            "Policy cycles, technology generations"],
    ["annual",      "1–3 years",            "Elections, discoveries, annual events"],
    ["seasonal",    "Months",               "Campaigns, project phases, seasons"],
    ["monthly",     "Weeks to a month",     "Battles, negotiations, short campaigns"],
    ["weekly",      "Days to a week",       "Sprint cycles, expeditions"],
    ["daily",       "Single day",           "Single events, meetings, observations"],
    ["hourly",      "Hours",                "Precise operational events, telemetry"],
  ],[2000,2400,4960]),
  sp(),

  h3("6.8.2. Geographic Scope Vocabulary"),
  tbl(["Value","Scale","Examples"],[
    ["global",       "Entire planet",     "World wars, global pandemics, space missions"],
    ["continental",  "Continent",         "European integration, continental migration"],
    ["national",     "Country",           "National elections, country-level events"],
    ["regional",     "State/Province",    "Regional governance, subnational events"],
    ["local",        "City/Town",         "Municipal events, local landmarks"],
    ["street",       "Street level",      "Specific address incidents, building events"],
  ],[2000,2400,4960]),
  sp(),

  h3("6.8.3. Significance Metrics"),
  tbl(["type","Meaning"],[
    ["political",     "Governmental, diplomatic, or power-related impact"],
    ["military",      "Armed conflict or strategic impact"],
    ["economic",      "Financial or trade-related impact"],
    ["cultural",      "Arts, identity, or broad social impact"],
    ["scientific",    "Discovery or intellectual impact"],
    ["technological", "Engineering, invention, or applied technology impact"],
    ["environmental", "Climate or ecosystem-scale impact"],
    ["ecological",    "Biodiversity, species, or habitat-level impact"],
    ["demographic",   "Population-level changes — births, deaths, migration"],
    ["social",        "Community, class, or societal structure impact"],
    ["medical",       "Health, medicine, or public health impact"],
    ["religious",     "Theological, faith, or institutional religious impact"],
    ["personal",      "Individual or biographical significance"],
    ["narrative",     "Significance to a story or fictional plot"],
    ["custom",        "User-defined — description SHOULD be populated"],
  ],[2200,7160]),
  sp(),

  h2("6.9. Recurrence"),
  p("Optional. Its absence means the event occurs exactly once. Unit meaning is delegated to the event's declared calendar definition."),
  ...code(`"recurrence": {
  "enabled":   true,
  "frequency": { "unit": "year", "interval": 1 },
  "on":        { "month": "Rethe", "day": 25 },
  "end":       { "type": "count", "count": 10 },
  "exceptions": [
    { "instance_value": "1419-Rethe-25", "type": "cancelled" }
  ]
}`),
  sp(),
  tbl(["frequency.unit","Applies to","Meaning"],[
    ["day",    "Cyclic",  "One day as defined by the calendar"],
    ["week",   "Cyclic",  "One week cycle"],
    ["month",  "Cyclic",  "One month as defined by the calendar's months array"],
    ["year",   "Cyclic",  "One full year cycle"],
    ["custom", "Linear",  "One unit as defined by the calendar's structure.unit_name"],
  ],[1600,1600,6160]),
  sp(),
  tbl(["end.type","Meaning"],[
    ["count", "Recur exactly N times total (including first occurrence)"],
    ["until", "Recur until a specific date in the event's declared calendar"],
    ["none",  "Perpetual — renderers MUST NOT eagerly expand"],
  ],[1800,7560]),
  sp(),

  h2("6.10. Tombstone Events"),
  p("A tombstone is a minimal record occupying the id of a deleted event to prevent re-import during merges. Parsers MUST NOT render tombstone events."),
  ...code(`{
  "meta": { "schema_version": "0.4" },
  "event": {
    "id":   "UUID-of-deleted-event",
    "type": "tombstone",
    "tombstone": {
      "original_type": "event",
      "reason":        "Duplicate of UUID-v4",
      "deleted_by":    "Author Name (Optional)",
      "deleted_at":    "2026-03-15T10:00:00Z",
      "superseded_by": "UUID-v4"
    }
  }
}`),
  sp(),
  p("A tombstone MUST NOT contain: content, temporal, spatial, relations, recurrence, significance, media, custom_data, or dynamic blocks."),
  sp(),

  h2("6.11. Deprecated Events"),
  p("A deprecated event retains all its original data but carries metadata signaling it should be treated with caution. Parsers MUST retain deprecated events in the parsed dataset."),
  ...code(`{
  "event": {
    "id":   "UUID-v4",
    "type": "deprecated",
    "deprecated": {
      "original_type":  "event",
      "reason":         "Superseded by updated scholarship.",
      "deprecated_by":  "Author Name (Optional)",
      "deprecated_at":  "2026-03-15T00:00:00Z",
      "superseded_by":  "UUID-v4",
      "display":        "distinguished"
    },
    "content":  { ... },
    "temporal": { ... }
  }
}`),
  sp(),
  tbl(["display","Renderer behavior"],[
    ["visible",       "Render normally with no visual distinction"],
    ["distinguished", "Render visually distinct — dimmed, struck-through, or with deprecation indicator (default)"],
    ["hidden",        "Hidden by default — user may opt in to showing deprecated events"],
  ],[2200,7160]),
  sp(), pb(),

  // ── 7. Implementation Guidelines ────────────────────────────────────────────
  h1("7. Implementation Guidelines"),

  h2("7.1. The Loose Coupling Rule"),
  bul([bold("Partial Loading: "), run("Parsers MUST load an event even if its related events are missing.")]),
  bul([bold("Orphans: "), run("Events referencing a missing parent are rendered as top-level items.")]),
  bul([bold("Deduplication: "), run("When merging, parsers MUST check id for duplicates. canonical_url SHOULD be used as a secondary deduplication key.")]),
  bul([bold("Tombstone Priority: "), run("When a tombstone and non-tombstone share the same id, the tombstone MUST always win regardless of load order.")]),
  bul([bold("Tombstone Propagation: "), run("Tombstone records MUST be included in merged output. Tools MUST NOT silently strip them.")]),
  bul([bold("Cross-file Relations: "), run("When a relation carries target_url, parsers MAY fetch the referenced .chron file. If the fetch succeeds, parsers SHOULD verify the resolved event id matches target_id. ID mismatch MUST be treated as unresolved with a diagnostic warning.")]),
  sp(),

  h2("7.2. Parsing Dates"),
  p("Parsers MUST treat temporal.*_value as opaque strings until the associated calendar definition is resolved. The parsing sequence:"),
  bul("Look up temporal.calendar in definitions.calendars.", 0),
  bul("If builtin, apply the standard parser for that ID.", 0),
  bul("If external, resolve the ref (relative path, file://, or https://). On success use the resolved calendar block.", 0),
  bul("If external ref unreachable and inline_fallback present — use fallback, emit warning.", 0),
  bul("If external ref unreachable and no inline_fallback — render event on floating track (§7.3), MUST NOT throw fatal error.", 0),
  bul("If ref_version mismatches the resolved file's meta.version — emit warning, MUST NOT refuse to load.", 0),
  bul("Apply uncertainty margin before rendering. start_value is the center point of a range-type window.", 0),
  bul("content.date_label MUST NOT be used for sorting, filtering, or computation.", 0),
  sp(),
  p("The same resolution sequence applies to universe references using definitions.universes and .chronverse files."),
  sp(),

  h2("7.3. Handling Universes"),
  p("If a parser encounters a universe it does not understand and no anchor is provided, it MUST render the event on a separate floating track, visually distinct from the main timeline."),
  p("If a universe definition declares defaults.calendar, parsers MUST substitute it for any event in that universe that omits temporal.calendar."),
  sp(),

  h2("7.4. Security: Dynamic Formulas"),

  h3("7.4.1. Security Requirements"),
  p("Parsers implementing the dynamic block MUST NOT use:"),
  bul([mono("eval()"), run(", "), mono("new Function()"), run(", "), mono("setTimeout(string)"), run(" (JavaScript)")]),
  bul([mono("exec()"), run(", "), mono("eval()"), run(", "), mono("compile()"), run(" (Python)")]),
  bul("Any mechanism granting formula expressions access to the filesystem, network, or process environment."),
  sp(),
  p("Parsers MUST use a sandboxed expression evaluator with an explicitly defined function whitelist. Unrecognized functions MUST be rejected with a non-fatal warning and the field left at its static value."),
  sp(),

  h3("7.4.2. The Time Variable t"),
  p("t represents elapsed time in SI seconds from the event's resolved temporal.start_value. It is always a non-negative real number. t=0 is at start_value; t=DURATION is at end_value."),
  sp(),

  h3("7.4.3. Expression Grammar"),
  p("Permitted operators: + − * / ^ ( )"),
  p("Permitted constants: PI, E, DURATION, T_MAX"),
  tbl(["Function","Description"],[
    ["sin(x), cos(x), tan(x)", "Trigonometric (radians)"],
    ["sqrt(x)",                "Square root"],
    ["abs(x)",                 "Absolute value"],
    ["floor(x), ceil(x), round(x)", "Rounding"],
    ["min(x,y), max(x,y)",     "Minimum / maximum"],
    ["clamp(x, min, max)",     "Constrain x between min and max"],
    ["lerp(a, b, t)",          "Linear interpolation between a and b at t (0.0–1.0)"],
    ["interpolate(t, ref)",    "Dataset interpolation — see §7.4.4"],
  ],[3200,6160]),
  sp(),

  h3("7.4.4. Dataset References"),
  p("Three reference types are supported for interpolate():"),
  ...code(`// 1. Inline
"dataset": [ [0, [-118.75, 36.58, 0]], [3600, [-118.80, 36.60, 100]] ]

// 2. External URL
"dataset_ref": { "type": "url",  "url":  "https://data.example.com/traj.json", "format": "openchronology_dataset" }

// 3. Local file
"dataset_ref": { "type": "file", "path": "./datasets/trajectory.json",         "format": "openchronology_dataset" }`),
  sp(),

  h2("7.5. Display Date Resolution"),
  p("Renderers MUST follow this priority order:"),
  bul("If translations entry for active locale contains date_label — use it.", 0),
  bul("If base content block contains date_label — use it.", 0),
  bul("If temporal.format_hint present — auto-format using pattern, appending era_label, localizing month names.", 0),
  bul("Otherwise — apply renderer default locale-aware formatting.", 0),
  sp(),
  warn("Renderers MUST NEVER use start_value or end_value raw strings as display text."),
  sp(),

  h2("7.6. Rendering Contradictions and Retcons"),
  bul("Renderers SHOULD offer a canon filter by scope and status."),
  bul("Contradicting events SHOULD be rendered on visually distinct parallel tracks."),
  bul("Retconned events MAY be dimmed, struck-through, or hidden by default."),
  bul("Renderers MUST NOT silently discard events marked non_canon or legends."),
  sp(),

  h2("7.7. Recurrence Parsing"),
  bul([bold("Instance Generation: "), run("Parsers SHOULD generate instances lazily. For end.type 'none', eager expansion MUST NOT be attempted.")]),
  bul([bold("Calendar Delegation: "), run("Parsers MUST delegate to the resolved calendar to determine the next valid date.")]),
  bul([bold("Exception Resolution: "), run("Cancelled instances MUST NOT be rendered. Modified instances MUST merge overrides onto the base event.")]),
  bul([bold("Orphaned Exceptions: "), run("Exceptions not matching any generated instance MUST be silently ignored.")]),
  sp(),

  h2("7.8. LOD Rendering & Significance Filtering"),
  bul("Match temporal_scope to the current temporal zoom level.", 0),
  bul("Match geographic_scope to the current map zoom level.", 0),
  bul("Apply visibility thresholds as hard overrides.", 0),
  bul("Use significance.value to prioritize rendering order in crowded viewports.", 0),
  bul("Events with no significance block MUST be always visible.", 0),
  bul("If LOD filtering would produce zero visible events, relax thresholds progressively.", 0),
  sp(), pb(),

  // ── 8. Transport & Storage ───────────────────────────────────────────────────
  h1("8. Transport & Storage Formats"),

  h2("8.1. The Bundle Package (.chronpkg)"),
  p("A .chronpkg is a ZIP archive containing individual .chron files, their associated .chroncal and .chronverse definitions, a /assets directory for media, and a manifest.json entry point descriptor. It is the primary collection format — the direct answer to 'how do I group a set of events into a timeline.'"),
  sp(),

  h3("8.1.1. Bundle Directory Structure"),
  ...code(`fellowship-of-the-ring.chronpkg   (ZIP archive)
│
├── manifest.json                  ← Required
├── events/
│   ├── departure-from-shire.chron
│   ├── council-of-elrond.chron
│   ├── bridge-of-khazad-dum.chron
│   └── dissolution-of-fellowship.chron
├── calendars/
│   └── shire-reckoning.chroncal
├── universes/
│   └── tolkien-legendarium.chronverse
├── assets/
│   ├── images/
│   │   └── middle_earth_map.jpg
│   └── datasets/
│       └── fellowship_trajectory.json
└── README.md`),
  sp(),

  h3("8.1.2. The manifest.json"),
  ...code(`{
  "meta": {
    "schema_version":  "0.4",
    "package_id":      "UUID-v4",
    "title":           "The Fellowship of the Ring — Timeline",
    "description":     "A chronology from the Shire to Amon Hen.",
    "author":          ["The Tolkien Estate"],
    "version":         "1.0.0",
    "created_at":      "2026-04-01T00:00:00Z",
    "updated_at":      "2026-04-15T00:00:00Z",
    "license":         "CC-BY-NC-4.0",
    "$schema":         "https://schemas.openchronology.org/v0.4/manifest.schema.json"
  },
  "events": [
    {
      "path":  "events/departure-from-shire.chron",
      "id":    "UUID-of-this-event",
      "title": "Departure from the Shire"
    },
    {
      "path":  "events/council-of-elrond.chron",
      "id":    "UUID-of-this-event",
      "title": "The Council of Elrond"
    }
  ],
  "calendars": [
    {
      "path":             "calendars/shire-reckoning.chroncal",
      "canonical_url":    "https://calendars.tolkienestate.com/shire-reckoning.chroncal",
      "bundled_version":  "1.0.0"
    }
  ],
  "universes": [
    {
      "path":             "universes/tolkien-legendarium.chronverse",
      "canonical_url":    "https://universes.tolkienestate.com/legendarium.chronverse",
      "bundled_version":  "1.0.0"
    }
  ],
  "assets": {
    "base_path":       "assets/",
    "total_size_bytes": 48302941
  }
}`),
  sp(),
  tbl(["Field","Required","Description"],[
    ["meta.package_id",       "Yes", "UUID-v4 uniquely identifying this package"],
    ["meta.schema_version",   "Yes", "Must match the OpenChronology spec version"],
    ["entry_point",           "No",  "Relative path to the primary .chron file. Defaults to the first entry in events[]."],
    ["events[]",              "Yes", "Lightweight index of all .chron files in the package"],
    ["events[].path",         "Yes", "Relative path to the .chron file"],
    ["events[].id",           "Yes", "UUID-v4 matching the event.id in the referenced .chron file"],
    ["events[].title",        "Yes", "Projected from event.content.title for quick scanning"],
    ["calendars[]",           "No",  "Bundled .chroncal files with optional canonical_url for freshness checking"],
    ["universes[]",           "No",  "Bundled .chronverse files with optional canonical_url"],
    ["assets.base_path",      "No",  "Base directory for asset files. Defaults to 'assets/'."],
  ],[2800,1200,5360]),
  sp(),

  h3("8.1.3. The chronpkg:// Asset Scheme"),
  p("When a .chron file is inside a .chronpkg, media URLs MAY use the chronpkg:// scheme to reference bundled assets. This resolves relative to the assets/ directory of the package."),
  ...code(`"media": [
  {
    "type": "image",
    "url":  "chronpkg://images/middle_earth_map.jpg",
    "alt":  "Map of Middle Earth showing the Fellowship route"
  }
]`),
  sp(),
  p("Parsers operating outside a bundle context that encounter a chronpkg:// URL MUST treat it as an unresolvable asset, MUST NOT throw a fatal error, and SHOULD surface a diagnostic warning."),
  sp(),

  h4("URL Translation Requirements"),
  p("The chronpkg:// scheme is context-dependent and only valid inside a .chronpkg archive. Parsers performing context translation MUST handle URL resolution in both directions:"),
  sp(),
  p([bold(".chronpkg → Database or Filesystem: "), run("When unpacking a .chronpkg, parsers MUST resolve chronpkg:// asset URLs to their new location before writing the event to the target storage:")]),
  bul("To a filesystem — replace with a relative or absolute path, or a file:// URI reflecting where the asset was written"),
  bul("To a database — replace with an absolute file path, a database blob reference, or a new https:// URL if assets were uploaded to a server"),
  sp(),
  warn("Parsers MUST NOT write chronpkg:// URLs into any storage context outside of a .chronpkg archive. They are meaningless outside that context."),
  sp(),
  p([bold("Database or Filesystem → .chronpkg: "), run("When packing a .chronpkg from a collection of .chron files, parsers MUST convert asset URLs to chronpkg:// scheme references when the referenced asset is being bundled, and MUST copy the referenced asset into the assets/ directory. If an asset cannot be located or copied, the parser SHOULD warn the user and SHOULD retain the original URL rather than writing a broken chronpkg:// reference.")]),
  sp(),
  p([bold("meta.canonical_url Staleness: "), run("When a .chron file moves contexts — extracted from a bundle and published to a web server, or moved between hosting locations — its meta.canonical_url may become stale. Parsers performing context translation SHOULD surface this to the authoring tool rather than silently leaving a canonical_url pointing to the previous location.")]),
  sp(),

  h3("8.1.4. Bundling External Definitions"),
  p("When a tool produces a .chronpkg, it SHOULD resolve all external .chroncal and .chronverse references and include local copies in the calendars/ and universes/ directories. The corresponding ref in .chron files SHOULD be updated to a relative path pointing into the bundle. The canonical_url field SHOULD be preserved so parsers can check for updates."),
  sp(),

  h2("8.2. The Streaming Format (.chronstream)"),
  p("A .chronstream file is Newline-Delimited JSON (NDJSON) — one complete JSON object per line. It is the asset-free equivalent of a .chronpkg: the same events, flattened, streamable."),
  sp(),
  p("Three use cases drive this format:"),
  bul("API responses — streaming large event datasets without buffering the full payload in memory."),
  bul("Large dataset export — geological, astronomical, or detailed fictional timelines with hundreds of thousands of events."),
  bul("Append-only event logs — tools that write new events over time without rewriting the full document."),
  sp(),

  h3("8.2.1. Structure"),
  p("Every .chronstream file has exactly one header record (always the first line) followed by zero or more event records."),
  ...code(`{"record_type":"header","schema_version":"0.4","title":"Fellowship Timeline","universes":{"real":{"type":"absolute","base_unit":"seconds"}},"calendars":{"shire_reckoning":{"type":"external","ref":"https://calendars.tolkienestate.com/shire-reckoning.chroncal"}},"generated_at":"2026-04-01T00:00:00Z"}
{"record_type":"event","id":"UUID-v4","type":"event","content":{"title":"Departure from the Shire"},"temporal":{"universe":"real","calendar":"shire_reckoning","start_value":"1418-Winterfilth-23","precision":"day"}}
{"record_type":"event","id":"UUID-v4","type":"event","content":{"title":"The Council of Elrond"},"temporal":{"universe":"real","calendar":"shire_reckoning","start_value":"1418-Halimath-25","precision":"day"}}`),
  sp(),

  h3("8.2.2. The Header Record"),
  tbl(["Field","Required","Description"],[
    ["record_type",       "Yes", "Always 'header'"],
    ["schema_version",    "Yes", "Must match the OpenChronology spec version"],
    ["title",             "Yes", "Human-readable name for this event stream"],
    ["default_universe",  "No",  "Universe ID applied to events that omit temporal.universe"],
    ["default_calendar",  "No",  "Calendar ID applied to events that omit temporal.calendar"],
    ["calendars",         "No",  "Calendar reference map — same structure as definitions.calendars"],
    ["universes",         "No",  "Universe reference map — same structure as definitions.universes"],
    ["event_count",       "No",  "Advisory total. Parsers MUST NOT rely on this for correctness."],
    ["generated_at",      "No",  "ISO 8601 datetime the stream was produced"],
  ],[2400,1200,5760]),
  sp(),

  h3("8.2.3. Default Field Inheritance"),
  p("Header defaults reduce file size for homogeneous streams. Only events that deviate from defaults need to declare their own values:"),
  ...code(`// Header declares defaults
{"record_type":"header","default_universe":"real","default_calendar":"gregorian",...}

// This event inherits both defaults — no universe or calendar needed
{"record_type":"event","id":"...","content":{"title":"Moon Landing"},"temporal":{"start_value":"1969-07-20","precision":"day"}}

// This event overrides only calendar — inherits universe from header
{"record_type":"event","id":"...","content":{"title":"Shire New Year"},"temporal":{"calendar":"shire_reckoning","start_value":"1419-Afteryule-01","precision":"day"}}`),
  sp(),

  h3("8.2.4. Relationship Between Formats"),
  tbl(["Property",".chron",".chronpkg",".chronstream"],[
    ["Contains",        "One event",            "Many .chron files + assets", "Many event objects"],
    ["Structure",       "Single JSON object",   "ZIP archive",                "NDJSON — one object per line"],
    ["Asset support",   "Referenced by URL",    "Bundled locally",            "Not supported"],
    ["Memory model",    "Fully loaded",         "Fully loaded",               "Streamable / lazy"],
    ["Best for",        "Authoring, linking",   "Portable collection sharing","APIs, exports, large datasets"],
  ],[2400,2400,2400,2160]),
  sp(),

  h2("8.3. Deriving Formats from Each Other"),
  p("Full tier tools MUST support the following derivations:"),
  bul([bold(".chronpkg → .chronstream: "), run("Write header from manifest meta plus union of all definitions across all .chron files. Write one event record per .chron file. Omit or replace chronpkg:// asset URLs.")]),
  bul([bold(".chronstream → .chronpkg: "), run("Write one .chron file per event record. Infer shared definitions from the header record.")]),
  sp(),

  h2("8.4. The Wikipedia Linking Model"),
  p("The canonical_url in a .chron file's meta block enables a linking ecosystem. Any web page can include a discoverable link to a .chron file:"),
  ...code(`<!-- On a Wikipedia page for the Apollo 11 Moon Landing -->
<link rel="alternate"
      type="application/vnd.openchronology+json"
      href="https://history.example.com/events/moon-landing.chron"
      title="OpenChronology Event Data" />`),
  sp(),
  p("Parsers and browser extensions that understand the application/vnd.openchronology+json MIME type can discover and import these events automatically. A timeline application could offer 'Import from URL' — paste any web page URL and the app discovers linked .chron files via the link relation."),
  sp(), pb(),

  // ── 9. Conformance ───────────────────────────────────────────────────────────
  h1("9. Conformance"),

  h2("9.1. RFC 2119 Key Words"),
  tbl(["Term","Meaning"],[
    ["MUST / MUST NOT",     "Absolute requirement. Non-compliance means the implementation does not conform."],
    ["SHOULD / SHOULD NOT", "Strongly recommended. Valid reasons may exist to deviate, but implications must be understood."],
    ["MAY",                 "Optional. Its absence does not affect conformance."],
  ],[2800,6560]),
  sp(),

  h2("9.2. Conformance Tiers"),
  p("OpenChronology defines three conformance tiers. Each is a strict superset of the one below. Implementations MUST declare which tier they conform to."),
  sp(),

  h3("Tier 1 — Core"),
  p("The minimum viable implementation. Suitable for lightweight viewers, importers, and single-purpose tools."),
  p([bold("MUST:")]),
  bul("Accept a .chron file containing a single event block at the root"),
  bul("Parse the root object (meta, definitions, event)"),
  bul("Resolve all built-in calendar and universe types"),
  bul("Parse and display content.title, content.description, content.tags"),
  bul("Respect description_format: render plain text by default; render Markdown when declared; fall back to raw string for html"),
  bul("Apply content.translations for a declared active locale with fallback to base content"),
  bul("Treat temporal.*_value as opaque strings until the calendar is resolved"),
  bul("Reject unknown precision values unless in lenient mode"),
  bul("Implement the Weak Reference rule — soft fail on unresolved relations[].target_id"),
  bul("Treat the relations array as optional"),
  bul("Follow the display date resolution priority order (§7.5)"),
  bul("Recognize tombstone type and MUST NOT render tombstone events"),
  bul("Apply tombstone priority during any merge operation"),
  bul("Treat a missing definitions block as equivalent to an empty one"),
  sp(),
  p([bold("MAY:")]),
  bul("Ignore recurrence, dynamic, media.sync, and significance.visibility blocks entirely"),
  bul("Treat external calendar and universe references as unresolved if fetching is not supported"),
  sp(),

  h3("Tier 2 — Standard"),
  p("The recommended target for most applications."),
  p([bold("MUST implement everything in Core, plus:")]),
  bul("Resolve external .chroncal references via relative path, file://, and https://"),
  bul("Resolve external .chronverse references via relative path, file://, and https://"),
  bul("Apply inline_fallback when an external calendar reference is unreachable"),
  bul("Apply universe defaults.calendar when temporal.calendar is absent"),
  bul("Emit warnings on ref_version mismatch"),
  bul("Parse and render the full relations type vocabulary"),
  bul("Follow target_url on relations to resolve cross-file references"),
  bul("Synthesize implied inverse relations when bidirectional: true"),
  bul("Parse and expand recurrence blocks including exceptions"),
  bul("Apply significance.temporal_scope and geographic_scope as LOD filters"),
  bul("Implement the full display date resolution chain including format_hint"),
  bul("Apply uncertainty margin in rendering"),
  bul("Validate files against the OpenChronology Core JSON Schema"),
  bul("Recognize deprecated type and apply the display hint"),
  bul("Load .chronpkg files — read manifest.json, load events from events/ directory"),
  sp(),
  p([bold("SHOULD:")]),
  bul("Implement metric-based filtering via significance.metrics"),
  bul("Render contradicts and retcons on visually distinct parallel tracks"),
  bul("Apply visibility min/max zoom thresholds"),
  bul("Validate canon.scope values against declared canon_scopes in resolved .chronverse files"),
  bul("Support canon scope filtering"),
  bul("Surface a user control to show/hide deprecated events"),
  sp(),
  p([bold("MAY:")]),
  bul("Ignore the dynamic block entirely"),
  sp(),

  h3("Tier 3 — Full"),
  p("Required for authoring tools, federation hubs, and applications producing files for interchange."),
  p([bold("MUST implement everything in Standard, plus:")]),
  bul("Produce one .chron file per event"),
  bul("Support .chronpkg import and export using the events/ directory structure"),
  bul("Resolve and bundle external .chroncal and .chronverse files into .chronpkg packages"),
  bul("Support .chronstream export and import"),
  bul("Derive a .chronstream from a .chronpkg (§8.3)"),
  bul("Implement the dynamic block using a sandboxed expression evaluator"),
  bul("MUST NOT use eval(), exec(), or equivalent unsafe execution"),
  bul("Validate files against the OpenChronology Full JSON Schema"),
  bul("Perform deduplication by id when merging"),
  bul("Write valid UUID-v4 for all id fields in produced files"),
  bul("Declare schema_version: '0.4' in all produced files"),
  bul("Populate canonical_url in produced .chron files when a hosting URL is known"),
  bul("Include tombstone records in merge output — MUST NOT silently strip them"),
  bul("Populate original_type from the deleted event's type when producing tombstones"),
  bul("Sanitize HTML content when description_format is 'html'"),
  sp(),
  p([bold("SHOULD:")]),
  bul("Write event.type explicitly in produced files, including when it is 'event'"),
  bul("Publish canonical_url in any .chroncal or .chronverse file intended for external reference"),
  bul("Cache external dataset references — MUST NOT re-fetch on every frame render"),
  sp(),

  h2("9.3. JSON Schema Registry"),
  p("OpenChronology publishes machine-readable JSON Schemas at: https://schemas.openchronology.org/v0.3/"),
  tbl(["Schema","File","Validates"],[
    ["Core Event Schema",     "core.schema.json",     "Minimum required structure of a .chron file"],
    ["Full Event Schema",     "full.schema.json",     "Complete .chron files including all optional blocks"],
    ["Calendar Schema",       "calendar.schema.json", ".chroncal standalone calendar definition files"],
    ["Universe Schema",       "universe.schema.json", ".chronverse standalone universe definition files"],
    ["Bundle Manifest Schema","manifest.schema.json", ".chronpkg manifest.json files"],
    ["Stream Header Schema",  "stream.schema.json",   ".chronstream header records"],
  ],[2800,2800,3760]),
  sp(),

  h2("9.4. Core JSON Schema"),
  note("The Core schema is reproduced here as the normative conformance floor — the minimum structure all conformant .chron files must satisfy. Pre-release drafts of all schemas — Core, Full, Calendar, Universe, Bundle Manifest, and Stream Header — are live at the URLs listed in §9.3. All schemas will be finalized and marked stable upon the 1.0 release."),
  sp(),
  p("The normative Core JSON Schema. Covers Tier 1 requirements."),
  ...code(`{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://schemas.openchronology.org/v0.3/core.schema.json",
  "title": "OpenChronology Core Event Schema",
  "description": "Normative conformance floor for .chron files. Covers Tier 1 (Core) requirements. Every conformant .chron file must be valid against this schema.",
  "x-openchronology-version": "0.3",
  "x-openchronology-status": "pre-release",
  "x-openchronology-license": "CC-BY-4.0",

  "type": "object",
  "required": ["meta", "event"],
  "additionalProperties": false,

  "properties": {

    "meta": {
      "type": "object",
      "required": ["schema_version"],
      "additionalProperties": false,
      "properties": {
        "schema_version": {
          "type": "string",
          "const": "0.3"
        },
        "author": {
          "oneOf": [
            { "type": "string" },
            { "type": "array", "items": { "type": "string" }, "minItems": 1 }
          ]
        },
        "license":       { "type": "string" },
        "generator":     { "type": "string" },
        "canonical_url": { "type": "string", "format": "uri" },
        "$schema":       { "type": "string", "format": "uri" }
      }
    },

    "definitions": {
      "type": "object",
      "additionalProperties": false,
      "properties": {

        "universes": {
          "type": "object",
          "additionalProperties": {
            "type": "object",
            "required": ["type"],
            "additionalProperties": false,
            "properties": {
              "type":        { "type": "string", "enum": ["builtin","external","absolute","relative"] },
              "ref":         { "type": "string" },
              "ref_version": { "type": "string" },
              "base_unit":   { "type": "string" },
              "anchor": {
                "type": "object",
                "required": ["target_universe","offset_value","scale_factor"],
                "additionalProperties": false,
                "properties": {
                  "target_universe": { "type": "string" },
                  "offset_value":    { "type": "string" },
                  "scale_factor":    { "type": "number" }
                }
              }
            },
            "if":   { "properties": { "type": { "const": "external" } }, "required": ["type"] },
            "then": { "required": ["ref"] }
          }
        },

        "calendars": {
          "type": "object",
          "additionalProperties": {
            "type": "object",
            "required": ["type"],
            "additionalProperties": false,
            "properties": {
              "type":            { "type": "string", "enum": ["builtin","external"] },
              "ref":             { "type": "string" },
              "ref_version":     { "type": "string" },
              "canonical_url":   { "type": "string", "format": "uri" },
              "inline_fallback": { "type": "object" }
            },
            "if":   { "properties": { "type": { "const": "external" } }, "required": ["type"] },
            "then": { "required": ["ref"] }
          }
        },

        "bodies": {
          "type": "object",
          "description": "Reference map of spatial body identifiers. Built-in bodies (earth, moon, mars, sun) may be declared as { type: 'builtin' } without a name field.",
          "additionalProperties": {
            "type": "object",
            "required": ["type"],
            "additionalProperties": false,
            "properties": {
              "name":      { "type": "string", "description": "Display name. Required for custom bodies; optional for builtin." },
              "type":      { "type": "string", "description": "'builtin' for recognized built-in bodies; 'planet', 'moon', 'fictional_world', etc. for custom." },
              "crs":       { "type": "string" },
              "image_url": { "type": "string", "format": "uri" },
              "width":     { "type": "integer" },
              "height":    { "type": "integer" }
            },
            "if":   { "properties": { "type": { "not": { "const": "builtin" } } } },
            "then": { "required": ["name", "type"] }
          }
        }

      }
    },

    "event": { "$ref": "#/$defs/event" }
  },

  "$defs": {

    "event": {
      "type": "object",
      "required": ["id", "type"],
      "properties": {
        "id":           { "type": "string", "format": "uuid" },
        "type":         { "type": "string", "enum": ["event","era","marker","tombstone","deprecated"], "default": "event" },
        "content":      { "$ref": "#/$defs/content" },
        "temporal":     { "$ref": "#/$defs/temporal" },
        "spatial":      { "$ref": "#/$defs/spatial" },
        "media":        { "type": "array", "items": { "$ref": "#/$defs/media_item" } },
        "custom_data":  { "type": "object" },
        "relations":    { "type": "array", "items": { "$ref": "#/$defs/relation" } },
        "significance": { "$ref": "#/$defs/significance" },
        "recurrence":   { "$ref": "#/$defs/recurrence" },
        "dynamic":      { "$ref": "#/$defs/dynamic" },
        "tombstone":    { "$ref": "#/$defs/tombstone_meta" },
        "deprecated":   { "$ref": "#/$defs/deprecated_meta" }
      },
      "if":   { "properties": { "type": { "const": "tombstone" } }, "required": ["type"] },
      "then": {
        "required": ["tombstone"],
        "not": {
          "anyOf": [
            { "required": ["content"] }, { "required": ["temporal"] }, { "required": ["spatial"] },
            { "required": ["relations"] }, { "required": ["recurrence"] }, { "required": ["significance"] },
            { "required": ["media"] }, { "required": ["custom_data"] }, { "required": ["dynamic"] }
          ]
        }
      },
      "else": {
        "if":   { "properties": { "type": { "const": "deprecated" } }, "required": ["type"] },
        "then": { "required": ["deprecated", "content"] },
        "else": { "required": ["content"] }
      }
    },

    "content": {
      "type": "object",
      "required": ["title"],
      "additionalProperties": false,
      "properties": {
        "title":              { "type": "string" },
        "description":        { "type": "string" },
        "description_format": { "type": "string", "enum": ["plain","markdown","html"], "default": "plain" },
        "date_label":         { "type": "string" },
        "tags":               { "type": "array", "items": { "type": "string" } },
        "sources": {
          "type": "array",
          "description": "External citations — Wikipedia articles, official pages, academic papers, and any non-.chron URLs. Use this instead of the relations block for external links.",
          "items": { "$ref": "#/$defs/source_item" }
        },
        "translations": {
          "type": "object",
          "additionalProperties": {
            "type": "object",
            "additionalProperties": false,
            "properties": {
              "title":              { "type": "string" },
              "description":        { "type": "string" },
              "date_label":         { "type": "string" },
              "description_format": { "type": "string", "enum": ["plain","markdown","html"] }
            }
          }
        }
      }
    },

    "source_item": {
      "type": "object",
      "required": ["url", "title", "type"],
      "additionalProperties": false,
      "properties": {
        "url":         { "type": "string", "format": "uri", "description": "URL of the external source." },
        "title":       { "type": "string", "description": "Human-readable title of the source." },
        "type": {
          "type": "string",
          "enum": ["wikipedia","official","academic","archive","news","reference","custom"],
          "description": "Category of source."
        },
        "description": { "type": "string", "description": "Optional annotation about this source." }
      }
    },

    "temporal": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "universe":    { "type": "string" },
        "calendar":    { "type": "string" },
        "start_value": { "type": "string" },
        "end_value":   { "type": "string" },
        "precision": {
          "type": "string",
          "enum": ["millisecond","second","minute","hour","day","month","year","decade","century","millennium","epoch","circa","custom"]
        },
        "format_hint": {
          "type": "object",
          "additionalProperties": false,
          "properties": {
            "pattern":   { "type": "string" },
            "era_label": { "type": ["string","null"] }
          }
        },
        "uncertainty": {
          "type": "object",
          "required": ["type","margin_value","margin_unit"],
          "additionalProperties": false,
          "properties": {
            "type":         { "type": "string", "enum": ["range","before","after","no_earlier_than","no_later_than"] },
            "margin_value": { "type": "number" },
            "margin_unit":  { "type": "string" },
            "confidence":   { "type": ["number","null"], "minimum": 0, "maximum": 1 }
          }
        }
      }
    },

    "spatial": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "body":          { "type": "string" },
        "crs":           { "type": "string" },
        "region_codes":  { "type": "array", "items": { "type": "string" } },
        "custom_region": { "type": "string" },
        "geometry": {
          "type": "object",
          "required": ["type","coordinates"],
          "additionalProperties": false,
          "properties": {
            "type":          { "type": "string", "enum": ["Point","Polygon","LineString"] },
            "coordinates":   { "type": "array" },
            "radius_meters": { "type": "number" },
            "label":         { "type": "string" }
          }
        }
      }
    },

    "media_item": {
      "type": "object",
      "required": ["type","url"],
      "additionalProperties": false,
      "properties": {
        "type":    { "type": "string", "enum": ["video","audio","image","document"] },
        "url":     { "type": "string" },
        "alt":     { "type": "string" },
        "caption": { "type": "string" },
        "credit":  { "type": "string" },
        "sync": {
          "type": "object",
          "additionalProperties": false,
          "properties": {
            "anchor_value":   { "type": "string" },
            "offset_seconds": { "type": "number" }
          }
        }
      }
    },

    "relation": {
      "type": "object",
      "description": "Weak reference to another .chron event. target_id is required. For external citations (Wikipedia, etc.) use content.sources instead.",
      "required": ["type","target_id"],
      "additionalProperties": false,
      "properties": {
        "type": {
          "type": "string",
          "enum": [
            "parent","child",
            "precedes","follows","concurrent_with",
            "causes","caused_by",
            "influences","influenced_by",
            "contains","contained_by",
            "contradicts",
            "retcons","retconned_by",
            "variant_of",
            "references","referenced_by"
          ]
        },
        "target_id":     { "type": "string", "format": "uuid" },
        "target_url":    { "type": "string", "description": "canonical_url of the target .chron file. MAY be fetched; MUST NOT be required for reachability." },
        "description":   { "type": "string" },
        "bidirectional": { "type": "boolean", "default": false },
        "confidence":    { "type": ["number","null"], "minimum": 0, "maximum": 1 },
        "canon": {
          "oneOf": [
            { "$ref": "#/$defs/canon_object" },
            { "type": "array", "items": { "$ref": "#/$defs/canon_object" }, "minItems": 1 }
          ]
        }
      }
    },

    "canon_object": {
      "type": "object",
      "required": ["scope","status"],
      "additionalProperties": false,
      "properties": {
        "scope":  { "type": "string" },
        "status": { "type": "string", "enum": ["canon","legends","disputed","non_canon","unknown"] }
      }
    },

    "significance": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "value": { "type": "number", "minimum": 0, "maximum": 1000 },
        "temporal_scope": {
          "type": "string",
          "enum": ["epochal","millennial","centennial","generational","decadal","annual","seasonal","monthly","weekly","daily","hourly"]
        },
        "geographic_scope": {
          "type": "string",
          "enum": ["global","continental","national","regional","local","street"]
        },
        "metrics": {
          "type": "array",
          "items": {
            "type": "object",
            "required": ["type","value"],
            "additionalProperties": false,
            "properties": {
              "type": {
                "type": "string",
                "enum": [
                  "political","military","economic","cultural","scientific","technological",
                  "environmental","ecological","demographic","social","medical","religious",
                  "personal","narrative","custom"
                ]
              },
              "value":       { "type": "number", "minimum": 0, "maximum": 1000 },
              "description": { "type": "string", "description": "Required when type is 'custom'." }
            }
          }
        },
        "visibility": {
          "type": "object",
          "additionalProperties": false,
          "properties": {
            "min_temporal_zoom":   { "type": "string" },
            "max_temporal_zoom":   { "type": "string" },
            "min_geographic_zoom": { "type": "string" },
            "max_geographic_zoom": { "type": "string" }
          }
        }
      }
    },

    "recurrence": {
      "type": "object",
      "required": ["enabled","frequency"],
      "additionalProperties": false,
      "properties": {
        "enabled": { "type": "boolean" },
        "frequency": {
          "type": "object",
          "required": ["unit","interval"],
          "additionalProperties": false,
          "properties": {
            "unit":     { "type": "string", "enum": ["day","week","month","year","custom"] },
            "interval": { "type": "integer", "minimum": 1 }
          }
        },
        "on": {
          "type": "object",
          "additionalProperties": false,
          "properties": {
            "month": { "type": "string" },
            "day":   { "type": "integer", "minimum": 1 }
          }
        },
        "end": {
          "type": "object",
          "required": ["type"],
          "additionalProperties": false,
          "properties": {
            "type":  { "type": "string", "enum": ["count","until","none"] },
            "count": { "type": "integer", "minimum": 1 },
            "until": { "type": "string" }
          }
        },
        "exceptions": {
          "type": "array",
          "items": {
            "type": "object",
            "required": ["instance_value","type"],
            "additionalProperties": false,
            "properties": {
              "instance_value": { "type": "string" },
              "type":           { "type": "string", "enum": ["cancelled","modified"] },
              "overrides":      { "type": "object" }
            }
          }
        }
      }
    },

    "dynamic": {
      "type": "object",
      "required": ["enabled"],
      "additionalProperties": false,
      "properties": {
        "enabled": { "type": "boolean" },
        "formulas": {
          "type": "array",
          "items": {
            "type": "object",
            "required": ["target_field","type","expression"],
            "additionalProperties": false,
            "properties": {
              "target_field": { "type": "string" },
              "type":         { "type": "string", "enum": ["interpolation","formula"] },
              "expression":   { "type": "string" },
              "dataset":      { "type": "array" },
              "dataset_ref": {
                "type": "object",
                "required": ["type"],
                "additionalProperties": false,
                "properties": {
                  "type":   { "type": "string", "enum": ["url","file"] },
                  "url":    { "type": "string", "format": "uri" },
                  "path":   { "type": "string" },
                  "format": { "type": "string", "const": "openchronology_dataset" }
                }
              }
            }
          }
        }
      }
    },

    "tombstone_meta": {
      "type": "object",
      "required": ["original_type","reason"],
      "additionalProperties": false,
      "properties": {
        "original_type": { "type": "string", "enum": ["event","era","marker"] },
        "reason":        { "type": "string" },
        "deleted_by":    { "type": "string" },
        "deleted_at":    { "type": "string", "format": "date-time" },
        "superseded_by": { "type": "string", "format": "uuid" }
      }
    },

    "deprecated_meta": {
      "type": "object",
      "required": ["original_type","reason"],
      "additionalProperties": false,
      "properties": {
        "original_type": { "type": "string", "enum": ["event","era","marker"] },
        "reason":        { "type": "string" },
        "deprecated_by": { "type": "string" },
        "deprecated_at": { "type": "string", "format": "date-time" },
        "superseded_by": { "type": "string", "format": "uuid" },
        "display": {
          "type": "string",
          "enum": ["visible","distinguished","hidden"],
          "default": "distinguished"
        }
      }
    }

  }
}`),
  sp(), pb(),

  // ── Appendix A: Advisory SQL Schema ─────────────────────────────────────────
  h1("Appendix A: Advisory SQL Schema"),
  p("This appendix is non-normative. Implementations are free to store event data in any manner. This schema is provided as a reference for developers building relational database backends. It is designed for SQLite, PostgreSQL, and MySQL compatibility."),
  sp(),

  h2("A.1. Design Principles"),
  bul("The full event JSON blob is stored in a data column for complete fidelity. Indexed columns are projections of frequently-queried fields."),
  bul("Relations, metrics, and media are normalized into their own tables for efficient JOIN queries."),
  bul("Temporal values are stored as both their original string form (calendar-faithful display) and as a resolved Unix timestamp (range queries and sorting)."),
  bul("Tombstone records MUST be retained — never hard-deleted. Filter them with WHERE type != 'tombstone'."),
  sp(),

  h2("A.2. Core Tables"),
  ...code(`-- Packages (from .chronpkg manifest)
CREATE TABLE packages (
  id              TEXT PRIMARY KEY,   -- package_id from manifest
  title           TEXT NOT NULL,
  schema_version  TEXT NOT NULL,
  meta            JSON,
  created_at      TIMESTAMP,
  updated_at      TIMESTAMP
);

-- Events (one row per .chron file)
CREATE TABLE events (
  id                    TEXT PRIMARY KEY,   -- UUID-v4
  package_id            TEXT REFERENCES packages(id),
  type                  TEXT NOT NULL
                          CHECK (type IN ('event','era','marker','tombstone','deprecated')),
  original_type         TEXT
                          CHECK (original_type IN ('event','era','marker',NULL)),
  title                 TEXT,
  universe              TEXT,
  calendar              TEXT,
  start_value           TEXT,
  end_value             TEXT,
  start_unix            REAL,               -- Resolved SI seconds
  end_unix              REAL,
  precision             TEXT,
  significance_value    INTEGER,
  temporal_scope        TEXT,
  geographic_scope      TEXT,
  longitude             REAL,               -- GeoJSON order
  latitude              REAL,
  altitude              REAL,
  canonical_url         TEXT,
  is_recurring          BOOLEAN DEFAULT FALSE,
  data                  JSON NOT NULL,
  created_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_events_package      ON events(package_id);
CREATE INDEX idx_events_type         ON events(type);
CREATE INDEX idx_events_start_unix   ON events(start_unix);
CREATE INDEX idx_events_temporal_scope  ON events(temporal_scope);
CREATE INDEX idx_events_geo_scope    ON events(geographic_scope);
CREATE INDEX idx_events_sig_value    ON events(significance_value);

-- Relations
CREATE TABLE event_relations (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  source_event_id TEXT NOT NULL REFERENCES events(id),
  target_event_id TEXT,
  target_url      TEXT,
  relation_type   TEXT NOT NULL,
  canon_scope     TEXT,
  canon_status    TEXT,
  confidence      REAL,
  bidirectional   BOOLEAN DEFAULT FALSE,
  description     TEXT
);

-- Significance metrics
CREATE TABLE event_metrics (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id     TEXT NOT NULL REFERENCES events(id),
  metric_type  TEXT NOT NULL,
  metric_value INTEGER NOT NULL,
  description  TEXT
);

-- Media
CREATE TABLE event_media (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id     TEXT NOT NULL REFERENCES events(id),
  media_type   TEXT NOT NULL,
  url          TEXT NOT NULL,
  alt_text     TEXT,
  sync_enabled BOOLEAN DEFAULT FALSE
);

-- Resolved calendar cache
CREATE TABLE calendars (
  id              TEXT PRIMARY KEY,
  canonical_url   TEXT,
  display_name    TEXT,
  calendar_type   TEXT NOT NULL CHECK (calendar_type IN ('builtin','custom')),
  structure_type  TEXT CHECK (structure_type IN ('linear','cyclic',NULL)),
  definition      JSON,
  cached_at       TIMESTAMP
);

-- Resolved universe cache
CREATE TABLE universes (
  id              TEXT PRIMARY KEY,
  canonical_url   TEXT,
  display_name    TEXT,
  universe_type   TEXT NOT NULL CHECK (universe_type IN ('builtin','absolute','relative')),
  default_calendar TEXT,
  canon_scopes    JSON,
  definition      JSON,
  cached_at       TIMESTAMP
);`),
  sp(),

  h2("A.3. Example Queries"),
  ...code(`-- Events visible at historical/global zoom, ordered by significance
SELECT id, title, start_value, significance_value
FROM events
WHERE temporal_scope IN ('cosmic','geological','deep_history','historical')
  AND geographic_scope IN ('universal','global')
  AND type != 'tombstone'
ORDER BY significance_value DESC;

-- Events in a geographic bounding box
SELECT id, title, longitude, latitude, significance_value
FROM events
WHERE longitude BETWEEN -74.01 AND -73.97
  AND latitude  BETWEEN  40.70 AND  40.75
  AND type != 'tombstone'
  AND significance_value >= 300;

-- All events causally connected to a given event
SELECT e.id, e.title, r.relation_type
FROM event_relations r
JOIN events e ON e.id = r.target_event_id
WHERE r.source_event_id = 'TARGET-UUID'
  AND r.relation_type IN ('causes','caused_by','influences','influenced_by');

-- Tombstone-safe upsert respecting tombstone priority
INSERT INTO events (id, type, data) VALUES (?, ?, ?)
ON CONFLICT(id) DO UPDATE SET
  type = CASE
    WHEN excluded.type = 'tombstone' THEN 'tombstone'
    WHEN events.type   = 'tombstone' THEN 'tombstone'
    ELSE excluded.type END,
  data = CASE
    WHEN excluded.type = 'tombstone' THEN excluded.data
    WHEN events.type   = 'tombstone' THEN events.data
    ELSE excluded.data END;`),
  sp(), pb(),

  // ── Appendix B: Changelog ─────────────────────────────────────────────────
  h1("Appendix B: Changelog"),
  sp(),
  tbl(["Version","Date","Summary"],[
    ["0.1", "Feb 2026",
     "Initial draft. Root object with events array, basic relations, significance, dynamic formulas. Single file model."],
    ["0.2", "May 2026",
     "Complete architectural restructuring. .chron redefined as single-event file with event.type defaulting to 'event'. New .chronverse universe definition file. .chronocal renamed to .chroncal. .chronpkg redefined as collection of .chron files with events/ directory. .chronstream redefined as NDJSON event feed with header record. Added §1.3 Founding Motivation. Added canonical_url and target_url for distributed linking model. Added description_format (plain/markdown/html). Added three-mode reference resolution. Added ISO 8601 date formatting documentation. Added schema version compatibility rules. Expanded calendar definitions. Added temporal uncertainty and precision vocabulary. Replaced display_date with content.date_label and temporal.format_hint. Expanded relations vocabulary to 17 types with canon, confidence, bidirectional, and target_url fields. .chronverse adds defaults.calendar, canon_scopes, and related_universes. Redesigned significance as LOD rendering system. Added recurrence with calendar-delegated units and exceptions. Added tombstone and deprecated event types with original_type. Formalized expression grammar and dataset reference schema for dynamic block. Conformance tiers updated. RFC 2119 language adopted. Advisory SQL schema added in Appendix A. Schema registry live at schemas.openchronology.org/v0.2/."],
    ["0.3", "May 2026",
     "Added content.sources array (§6.1.2) — dedicated field for external citations (Wikipedia, official, academic, archive, news, reference, custom). External URLs in the relations block are now a schema violation; relations are reserved exclusively for inter-.chron event links with required target_id. Expanded significance.metrics.type enum: added religious, demographic, social, medical, ecological, technological. Clarified built-in body identifiers: earth, moon, mars, sun documented as built-ins; definitions.bodies entries with type: 'builtin' no longer require name field. Reconciled temporal_scope and geographic_scope vocabulary between spec document and JSON Schemas (removed divergent values from spec). Schema registry updated at schemas.openchronology.org/v0.3/."],
    ["0.4", "June 2026",
     "Calendar leap rule restructuring (§4.1.2–4.1.3): frequency_years moved from top-level leap_rule into each extra_days entry, enabling independent leap cycles per entry. days field in extra_days now permits negative integers, enabling calendars where leap years remove a day. anchor_year added to leap_rule — specifies the epoch year from which leap cycles count; defaults to 0. Bug fix: added 'global' to the geographic_scope enum in core_schema.json and full_schema.json (the value was in active use but absent from the schema). BCE date zero-padding requirement formally documented in §2.2: start_value and end_value BCE years MUST be zero-padded to at least four digits per ISO 8601 (e.g. -0066-01-01, not -66-01-01). Note added to §6.3. Validator warning added for under-padded BCE dates. event.type is now optional in the core and full schemas, matching §3.3: parsers MUST treat a missing type as 'event', and Full tier writers SHOULD still write it explicitly. Schema registry updated at schemas.openchronology.org/v0.4/."],
  ],[1200,1600,6560]),

];

// ── Build document ────────────────────────────────────────────────────────────
const doc = new Document({
  styles: {
    default: { document: { run: { font:"Arial", size:22 } } },
    paragraphStyles: [
      { id:"Heading1", name:"Heading 1", basedOn:"Normal", next:"Normal", quickFormat:true,
        run:{ size:36, bold:true, font:"Arial", color:NAVY },
        paragraph:{ spacing:{ before:360, after:120 }, outlineLevel:0 } },
      { id:"Heading2", name:"Heading 2", basedOn:"Normal", next:"Normal", quickFormat:true,
        run:{ size:28, bold:true, font:"Arial", color:NAVY },
        paragraph:{ spacing:{ before:280, after:100 }, outlineLevel:1 } },
      { id:"Heading3", name:"Heading 3", basedOn:"Normal", next:"Normal", quickFormat:true,
        run:{ size:24, bold:true, font:"Arial", color:NAVY },
        paragraph:{ spacing:{ before:200, after:80 }, outlineLevel:2 } },
      { id:"Heading4", name:"Heading 4", basedOn:"Normal", next:"Normal", quickFormat:true,
        run:{ size:22, bold:true, font:"Arial", color:BLUE },
        paragraph:{ spacing:{ before:160, after:60 }, outlineLevel:3 } },
    ]
  },
  numbering: {
    config: [{
      reference:"bullets",
      levels:[
        { level:0, format:LevelFormat.BULLET, text:"\u2022", alignment:AlignmentType.LEFT,
          style:{ paragraph:{ indent:{ left:720, hanging:360 } } } },
        { level:1, format:LevelFormat.BULLET, text:"\u25CB", alignment:AlignmentType.LEFT,
          style:{ paragraph:{ indent:{ left:1080, hanging:360 } } } },
      ]
    }]
  },
  sections:[{
    properties:{
      page:{
        size:{ width:12240, height:15840 },
        margin:{ top:1440, right:1440, bottom:1440, left:1440 }
      }
    },
    children: C
  }]
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync('/home/claude/OpenChronology_Specification_v0.4_Draft.docx', buf);
  console.log('Done.');
});
