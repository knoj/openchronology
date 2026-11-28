# OpenChronology Web Discovery: Proposed §8.4 Replacement

**Status:** Proposal, gathering feedback.  **Not part of the v0.4 changeset.**  Targeted for a later version, after input from interested parties on implementation.
**IANA registrations:** On hold (decision 2026-11-28).  The media types and well-known URI below are provisional and unregistered, and may change based on feedback.
**Replaces:** §8.4 "The Wikipedia Linking Model"
**Touches:** §3.1 (meta block), §9.2 (conformance tiers), core.schema.json, manifest/stream/calendar/universe schemas
**Date:** 2026-11-28 (status updated 2026-11-28)

*Examples use `schema_version` "0.4" for illustration only; they will be updated to the target version.*

---

## Summary of changes

- Renames §8.4 to **"Web Discovery"** and makes it normative (MUST / SHOULD / MAY).
- Covers all five formats instead of .chron alone, with **one media type per format**.
- Defines what each **link relation** means, so a page can say "this page *is about* this event" and also "this page *mentions* these events".
- Adds **four placement methods**: HTML `<link>`, the HTTP `Link:` header, inline embedding, and a site-level `/.well-known/` index.
- Adds **two-way verification** using a new optional `meta.subject_url` field.
- Defines a **discovery algorithm** for parsers, bots, and browser extensions.
- Adds **schema.org/JSON-LD interop** so general-purpose crawlers can benefit as well.
- Adds **server, security, and conformance** requirements.

---

## 8.4. Web Discovery

### 8.4.1. Purpose and Terms

Web Discovery lets any web resource declare that OpenChronology data describes it or relates to it.  A reader (a bot, crawler, browser extension, or timeline app) can then find that data without guessing.

| Term | Meaning |
| --- | --- |
| **Host resource** | The web page or file that carries the discovery declaration (usually an HTML page). |
| **Linked resource** | The OpenChronology file being pointed to (.chron, .chroncal, .chronverse, .chronpkg, .chronstream). |
| **Publisher** | Whoever controls the host resource. |
| **Discoverer** | Any software that reads discovery declarations. |
| **Primary subject** | The single thing the host resource is principally about. |

### 8.4.2. Media Types

Each format has its own media type, so a discoverer knows what it is getting before it fetches anything.

| Extension | Media type | Notes |
| --- | --- | --- |
| .chron | `application/vnd.openchronology.event+json` | One event |
| .chroncal | `application/vnd.openchronology.calendar+json` | Calendar definition |
| .chronverse | `application/vnd.openchronology.universe+json` | Universe definition |
| .chronpkg | `application/vnd.openchronology.package+zip` | ZIP bundle |
| .chronstream | `application/vnd.openchronology.stream` | NDJSON; see open question Q3 |

**Relationship to the v0.4 draft §2:** the v0.4 draft already gives each format its own type in §2 (File Format), with two differences from this table: .chron uses the generic `application/vnd.openchronology+json`, and .chronstream uses `application/vnd.openchronology.stream+ndjson`.  This proposal renames the .chron type to `.event+json` (so the generic type can serve as a legacy alias) and drops the `+ndjson` suffix (Q3).  Both differences need feedback (Q8).

**Optional parameter:** `version`, which matches `meta.schema_version`, for example `application/vnd.openchronology.event+json; version=0.4`.

**Rules:**
- Publishers MUST use the format-specific media type in new declarations.
- Discoverers MUST accept the legacy type `application/vnd.openchronology+json` as an alias.  When they meet it, they MUST determine the format from the file's root structure (for example, a root `event` block means .chron), and they SHOULD emit a deprecation warning.
- Discoverers MUST NOT reject a declaration solely because the `version` parameter is absent or unrecognized.  Version handling follows §2 (version mismatch rules).
- Servers SHOULD send the format-specific type in the `Content-Type` response header (§8.4.8).

### 8.4.3. Link Relations

The `rel` value states how the linked resource relates to the host resource.  This proposal reuses relation types already registered with IANA rather than inventing new ones.

| `rel` | Meaning | Typical use |
| --- | --- | --- |
| `alternate` | The linked resource is a machine-readable version of the host resource's **primary subject**. | An article about the Apollo 11 landing links to `moon-landing.chron`. |
| `related` | The host resource **mentions or references** the linked event, calendar, or universe, but it is not the primary subject. | The Apollo 11 article links to `gemini-program.chron`. |
| `describedby` | The linked resource **defines context** that the host resource's dates depend on. | A fan-wiki page whose dates are in Shire Reckoning links to `shire-reckoning.chroncal`. |
| `collection` | The linked resource is a **collection** that includes the host resource's subject. | An event page links to the `.chronstream` of the whole timeline it belongs to. |

**Rules:**
- A host resource SHOULD declare **no more than one** `alternate` per media type.  If there is more than one, discoverers MUST treat the first in document order as the primary subject and SHOULD warn.
- A host resource whose primary subject is many events (a timeline page, or a list such as "Events of 1969") SHOULD use `alternate` pointing to a `.chronstream` or `.chronpkg`, not many `alternate` links to separate .chron files.
- A page about a fictional world or a calendar system MAY use `alternate` pointing to a `.chronverse` or `.chroncal`.
- Discoverers MUST ignore OpenChronology media types attached to `rel` values they do not recognize.  They MUST NOT treat those as `alternate`.
- The `title` attribute SHOULD be present and human-readable.  The `hreflang` attribute MAY be used when a linked file's base content is in a different language from the page.

### 8.4.4. Placement Methods

Publishers MAY use any combination of the methods below.  Discoverers process them in the order given in §8.4.7.

#### 8.4.4.1. HTML `<link>` element (preferred)

Placed in the document `<head>`.

```html
<head>
  <title>Apollo 11 Moon Landing</title>

  <!-- Primary subject -->
  <link rel="alternate"
        type="application/vnd.openchronology.event+json; version=0.4"
        href="https://history.example.com/events/moon-landing.chron"
        title="Apollo 11 Moon Landing (OpenChronology)">

  <!-- Mentioned events -->
  <link rel="related"
        type="application/vnd.openchronology.event+json"
        href="https://history.example.com/events/gemini-program.chron"
        title="Project Gemini">

  <!-- Timeline this event belongs to -->
  <link rel="collection"
        type="application/vnd.openchronology.stream"
        href="https://history.example.com/timelines/space-race.chronstream"
        title="The Space Race">
</head>
```

- `href` MAY be relative.  Discoverers MUST resolve it against the document base URL (taking any `<base>` element into account).
- `<link>` elements outside `<head>` are not conforming HTML for these `rel` values.  Discoverers MAY still read them and SHOULD warn.

#### 8.4.4.2. HTTP `Link` header (RFC 8288)

For host resources that are not HTML (PDFs, images, data files), or where the publisher cannot edit the page `<head>`.

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
Link: <https://history.example.com/events/moon-landing.chron>; rel="alternate";
      type="application/vnd.openchronology.event+json"; title="Apollo 11 Moon Landing"
```

- The same `rel` semantics as §8.4.3 apply.
- When an HTML page carries both a header and a `<link>` for the same `href` and `rel`, discoverers MUST treat them as one declaration.

#### 8.4.4.3. Inline embedding

The complete OpenChronology document is placed inside the page as a non-executing data block.  This suits static sites, CMS templates, and pages that should work offline.

```html
<script type="application/vnd.openchronology.event+json"
        data-rel="alternate"
        id="oc-moon-landing">
{
  "meta": {
    "schema_version": "0.4",
    "canonical_url": "https://history.example.com/events/moon-landing.chron",
    "subject_url": "https://history.example.com/apollo-11"
  },
  "event": { "...": "..." }
}
</script>
```

- Allowed only for the JSON formats (.chron, .chroncal, .chronverse).  .chronpkg and .chronstream MUST be linked, not embedded.
- `data-rel` carries the relation from §8.4.3.  If it is absent, discoverers MUST assume `related`, not `alternate`, so that an embedded snippet never claims primary-subject status by accident.
- If an inline document has a `meta.canonical_url` and a `<link>` to that same URL also exists, discoverers MUST treat the two as one resource and SHOULD prefer the fetched copy when it is reachable.
- Inline documents SHOULD be under 256 KB.  Larger data SHOULD be linked.

#### 8.4.4.4. Site-level index (`/.well-known/openchronology`)

For whole sites that publish chronological data.  This lets a crawler find everything without visiting every page.

```http
GET /.well-known/openchronology HTTP/1.1
Host: history.example.com
```

```json
{
  "schema_version": "0.4",
  "publisher": "Example History Archive",
  "license": "CC-BY-4.0",
  "resources": [
    {
      "href": "/timelines/space-race.chronstream",
      "type": "application/vnd.openchronology.stream",
      "title": "The Space Race",
      "updated": "2026-11-01T00:00:00Z"
    },
    {
      "href": "/universes/archive-calendars.chronpkg",
      "type": "application/vnd.openchronology.package+zip",
      "title": "Calendar definitions used on this site"
    }
  ],
  "page_map": "/oc-sitemap.chronstream"
}
```

- `resources` lists top-level collections.  It is not required to list every .chron file.
- `page_map` is OPTIONAL.  When present, it is a .chronstream in which each event's `meta.subject_url` identifies the page it describes.
- Registering the well-known URI with IANA (RFC 8615) is on hold pending feedback (Q4).

#### 8.4.4.5. Visible download links (informative)

A normal `<a>` element MAY carry the same `rel` and `type` attributes, for example a "Download timeline data" link.  Discoverers MAY treat these as declarations.  Publishers SHOULD NOT rely on them as the only method.

### 8.4.5. Two-Way Verification

A link from a page to a file is a claim made by the page.  A link back from the file to the page confirms it.

**New optional field in the meta block (§3.1):**

| Field | Required | Description |
| --- | --- | --- |
| subject_url | No | String or array of strings.  URL(s) of the web resource(s) for which this file is the `alternate`.  Used for two-way verification of Web Discovery declarations. |

**Verification states:**

| State | Condition | Suggested handling |
| --- | --- | --- |
| **Verified** | The page declares `alternate` to the file, and the file's `meta.subject_url` includes the page URL (after normalization). | Full trust; safe to auto-associate. |
| **Page-claimed** | The page links to the file; the file does not list the page. | Normal; show the association, optionally with a lower trust indicator. |
| **File-claimed** | The file lists the page; the page does not link to the file. | Discoverers MUST NOT present the file as the page's primary subject.  They MAY index it as `related`. |

- URL normalization for comparison: scheme and host are case-insensitive, default ports and fragment identifiers are removed, and a trailing slash difference is ignored.  Query strings MUST be compared exactly.
- `meta.subject_url` is distinct from `content.sources` (§6.1.2): `sources` cites references, while `subject_url` names the page this file stands in for.  A file MAY list the same URL in both.

### 8.4.6. schema.org / JSON-LD Interoperability

OpenChronology discovery does not replace schema.org.  Most general crawlers read JSON-LD, so publishers of real-world (`universe: real`) events SHOULD also emit a schema.org `Event` and connect the two.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Event",
  "name": "Apollo 11 Moon Landing",
  "startDate": "1969-07-20",
  "endDate": "1969-07-24",
  "subjectOf": {
    "@type": "DataDownload",
    "contentUrl": "https://history.example.com/events/moon-landing.chron",
    "encodingFormat": "application/vnd.openchronology.event+json"
  }
}
</script>
```

**Suggested field mapping (informative):**

| OpenChronology | schema.org | Condition |
| --- | --- | --- |
| content.title | name | Always |
| content.description | description | Plain or Markdown only; strip HTML |
| temporal.start_value | startDate | Only for the gregorian calendar, real universe |
| temporal.end_value | endDate | Same as above |
| spatial.geometry | location → Place → geo | Earth body only |
| content.sources[].url | sameAs | wikipedia, official, reference types |
| meta.canonical_url | subjectOf → DataDownload.contentUrl | Always |

- Events in fictional universes or non-Gregorian calendars SHOULD NOT be emitted as schema.org `Event` with a `startDate`, because general crawlers would misread the dates as real-world Gregorian dates.  Those pages SHOULD rely on OpenChronology discovery alone.
- Generators (§1) SHOULD offer schema.org output as an export option.

### 8.4.7. Discovery Algorithm

Given a URL, a conforming discoverer performs these steps.

1. **Fetch** the URL, following at most 5 redirects.
2. **Direct hit:** If the response `Content-Type` is an OpenChronology media type (or the URL ends in a known extension and the body parses as that format), return it as the `alternate` and stop.
3. **HTTP headers:** Parse every `Link` header and collect OpenChronology declarations.
4. **HTML:** If the response is HTML:
   1. Collect `<link>` declarations from `<head>`.
   2. Collect inline `<script>` blocks with OpenChronology media types.
   3. Optionally collect `<a>` declarations (§8.4.4.5).
   4. Optionally read JSON-LD `subjectOf` links whose `encodingFormat` is an OpenChronology type.
5. **Resolve** all relative URLs against the document base URL.
6. **Merge duplicates:** one resource per absolute URL.  For inline documents, use `meta.canonical_url` when present.  Within the results, also merge events that share the same `event.id`.
7. **Classify** each declaration by `rel` (§8.4.3) and media type.
8. **Verify** (Standard tier and above): fetch the `alternate` resources and assign a verification state (§8.4.5).
9. **Site index (optional):** If no declarations were found and the discoverer is a crawler, it MAY fetch `/.well-known/openchronology` on the same origin.
10. **Return** a result object: the primary subject (if any), related, describedby, and collection lists, each with URL, media type, title, verification state, and declaration source (link, header, inline, well-known, anchor, json-ld).

Discoverers SHOULD present the result to the user before importing anything (§8.4.9).

### 8.4.8. Publisher and Server Requirements

- Servers SHOULD send the format-specific `Content-Type` (§8.4.2).  Publishers on hosts that cannot configure types (for example, shared hosting without .htaccess control) MAY serve `application/json`; discoverers MUST then sniff the content.
- Public files SHOULD be served with `Access-Control-Allow-Origin: *` so browser-based tools can fetch them directly.
- Servers SHOULD support `ETag` or `Last-Modified` so discoverers can cache.
- Files SHOULD be served over HTTPS.  Discoverers SHOULD warn when an HTTPS page links to an HTTP file.
- The `meta.canonical_url` of a linked file SHOULD equal the `href` it is published at.  Discoverers SHOULD warn on mismatch, consistent with the staleness rule in §8.1.3.

Example Apache configuration:

```apache
AddType application/vnd.openchronology.event+json    .chron
AddType application/vnd.openchronology.calendar+json .chroncal
AddType application/vnd.openchronology.universe+json .chronverse
AddType application/vnd.openchronology.package+zip   .chronpkg
AddType application/vnd.openchronology.stream        .chronstream
<FilesMatch "\.(chron|chroncal|chronverse|chronpkg|chronstream)$">
  Header set Access-Control-Allow-Origin "*"
</FilesMatch>
```

### 8.4.9. Security and Privacy

- **No silent import:** Discoverers that write to a user's collection MUST NOT import discovered data without user confirmation, unless the user has explicitly configured automatic import for that source.
- **Sanitization:** Inline and fetched documents are untrusted input.  All of §6.1.1 (`description_format`) and §7.4 (formula security) apply unchanged.
- **Server-side fetching:** Server-side discoverers MUST block requests to private, loopback, and link-local addresses (SSRF protection), and SHOULD enforce timeouts and size limits.  Recommended limits: 10 MB for .chron/.chroncal/.chronverse, configurable for .chronpkg/.chronstream.
- **Privacy:** Fetching linked resources tells their host that someone viewed the page.  Browser extensions SHOULD NOT fetch linked resources automatically on every page view; they SHOULD fetch on user action, or show only the declarations found on the page until the user acts.
- **Crawlers** SHOULD respect `robots.txt` and identify themselves with a descriptive `User-Agent`.
- **Type mismatch:** If the declared `type` does not match the fetched content, discoverers MUST trust the content (after validation), not the declaration, and SHOULD warn.

### 8.4.10. Conformance

Additions to §9.2:

| Tier | Requirement |
| --- | --- |
| **Core** | MUST recognize all format-specific media types and the legacy alias (§8.4.2) when presented with them.  MAY implement discovery. |
| **Standard** | MUST implement algorithm steps 1 to 8: HTML `<link>`, `Link` headers, inline embedding, merging duplicates, and verification states. |
| **Full** | MUST implement the full algorithm, including the site index.  SHOULD implement JSON-LD reading and schema.org export.  Generators MUST be able to emit `meta.subject_url` and the matching `<link>` snippet. |

### 8.4.11. Worked Examples (informative)

| Scenario | Recommended declaration |
| --- | --- |
| Wikipedia-style article about one event | `<link rel="alternate">` to the .chron, plus JSON-LD `Event` |
| Article that mentions several events | One `alternate` (if it has a subject), plus `related` for each mentioned event |
| "Timeline of the Space Race" page | `<link rel="alternate">` to a .chronstream |
| Fan wiki page for a fictional world | `<link rel="alternate">` to the .chronverse; `describedby` to its .chroncal |
| Fan wiki page for an event in that world | `alternate` to the .chron, `describedby` to the .chroncal, no schema.org `startDate` |
| PDF research paper | HTTP `Link` header with `rel="alternate"` |
| Static blog post, no server control | Inline `<script>` with `data-rel="alternate"` |
| Whole archive site | `/.well-known/openchronology` index plus per-page links |
| Long-running sensor or observation log | `alternate` to the log's .chronstream; `collection` from each daily page |

---

## Changes Required Elsewhere

- **§3.1 meta block:** add `subject_url` (String or Array, optional).
- **§9.2 conformance tiers:** add the rows from §8.4.10.
- **core.schema.json:** add `meta.subject_url` (`string` with format `uri`, or an array of those).
- **calendar.schema.json, universe.schema.json, manifest.schema.json, stream.schema.json (header):** add `subject_url` to their meta/header blocks for consistency.
- **§8.2.4 table:** add a "Media type" row.
- **Appendix (new, deferred):** media type registration templates, only once registration goes ahead.

## Open Questions

- **Q1. Vendor tree vs. standards tree.**  `vnd.` types can be registered with IANA quickly.  A standards-tree type (for example `application/chron+json`) would need a standards body.  **Decision (2026-11-28): no IANA registration for now; gather user feedback first.**  Use the `vnd.` names provisionally during the feedback period.
- **Q2. Custom relation types.**  Should OpenChronology register its own relation (for example `rel="chronology"`) in addition to reusing `alternate`/`related`?  Reusing existing types is simpler and works with existing tooling; a dedicated type would be clearer to crawlers.  Proposal: reuse for now.
- **Q3. .chronstream suffix.**  There is no registered `+ndjson` structured syntax suffix, as far as I know.  Options: no suffix (as drafted), `+json-seq` (which would require switching to RFC 7464 record separators), or waiting on a future NDJSON/JSON Lines registration.  Needs verification before registration.
- **Q4. Well-known URI registration.**  Registering `openchronology` under RFC 8615 is low cost.  **Decision (2026-11-28): on hold until user feedback is in and the index format is stable.**
- **Q5. Field name.**  `meta.subject_url` vs. `meta.alternate_of` vs. `meta.describes`.
- **Q6. Multiple primary subjects.**  Should a page be allowed one `alternate` per *format* (an event .chron and its .chronverse both as `alternate`), or only one in total?  The draft allows one per media type.
- **Q7. Signed declarations.**  Should a future version support signatures (for example on the well-known index) for high-trust archives?  This is probably out of scope for the first version that includes Web Discovery.

- **Q8. Align with §2 media types.**  Keep the v0.4 draft's §2 names (generic type for .chron, `+ndjson` for streams) or adopt this proposal's names?  Changing the .chron type after v0.4 ships would need the legacy-alias rule in §8.4.2.

## Feedback Wanted

Questions for interested parties (publishers, crawler and extension authors, timeline app developers) before this goes into a version:

- **Publishers:** Which placement methods can you actually use (`<link>`, HTTP header, inline, well-known)?  Can you set custom `Content-Type` and CORS headers on your host?
- **Crawler and extension authors:** Is the discovery algorithm (§8.4.7) practical?  Which steps would you skip?
- **Everyone:** Is reusing `alternate` / `related` / `describedby` / `collection` clear enough, or would a dedicated relation type help (Q2)?
- **Everyone:** Is two-way verification (`meta.subject_url`) worth the extra field (Q5)?
- **Everyone:** Do the schema.org mapping rules match how you publish today?
