# DC Property Search

Search DC property records by **owner name** or **address**, backed entirely by the
DC Office of the Chief Financial Officer's Integrated Tax System Public Extract
(ITSPE), served through ArcGIS.

## Data source

- **Service:** `https://services.arcgis.com/neT9SoYxizqTHZPH/arcgis/rest/services/ITSPE_08172026/FeatureServer`
- **Table id:** `0` — the dataset is a *table*, not a layer. There is no geometry,
  so all queries pass `returnGeometry=false`.
- **Capabilities:** `Query` only. `maxRecordCount` is 2000 and pagination is supported.
- **Refresh:** the extract is regenerated weekly from OTR's public extract file.

The service URL is resolved from ArcGIS item `7d5e6cabd2304e779c719a4d5515af77`. If
DC republishes the extract under a new dated service name, update `SERVICE` and
`TABLE_ID` in `src/lib/itspe.ts` (the August 2026 republish also moved the table
from id 53 to id 0).

## How search works

**Owner search** matches across **both** owner columns:

```sql
UPPER(OWNERNAME) LIKE '%NEEDLE%' OR UPPER(OWNNAME2) LIKE '%NEEDLE%'
```

This matters — a meaningful share of properties list the person you're looking for
only in `OWNNAME2` (spouse, co-trustee, LLC co-member). Searching `OWNERNAME` alone
silently drops them.

**Address search** matches `PREMISEADD`, and additionally:

- splits a leading house number so `1600 Pennsylvania` matches via
  `LOWNUMBER` + `STREETNAME` even when `PREMISEADD` spaces things differently
- accepts a bare SSL (e.g. `0187S   0800`)

## Routes

| Route | Purpose |
| --- | --- |
| `/?q=&mode=owner\|address&page=` | Search results (dense table, 50/page) |
| `/property/[ssl]` | Full 218-column record for one property |
| `GET /api/search?q=&mode=owner\|address&page=` | JSON: paged summary results |
| `GET /api/property/[ssl]` | JSON: full record for one SSL |

Search state lives entirely in the URL, so results are shareable and the back
button restores them after visiting a property. The search form is a plain GET
form and the results render server-side — no client JS is needed to search.

Result rows show address, owner, second owner, and the **last transfer**.

### Sale price is not what you probably think it is

ITSPE stores **one transfer per parcel** — a single `SALEDATE`/`SALEPRICE` pair,
not a sale history. The most recent recorded transfer *overwrites* the previous
one, and many transfers move no money.

**90,656 of ~221,000 parcels (41%) have `SALEPRICE = 0`.** That is accurate data,
not a gap. `ACCEPTCODE` says what kind of transfer it was:

| Code | Meaning |
| --- | --- |
| `Market Sale`, `Multi-Market Sale` | Arms-length — the price means what you expect |
| `Buyer = Seller` | Same party both sides (trust, LLC, re-titling) — records $0 |
| `Foreclosure`, `Tax Deed` | Distressed transfer |
| `Government Purchase`, `Land Sale`, `Speculative`, `Unusual`, … | Various non-market |

Worked example — 1415 Allison St NW (SSL `2703    0038`): third-party sites show
a Mar 2026 sale around $1.55M. ITSPE shows **$0 on 2026-05-11**, `ACCEPTCODE =
Buyer = Seller`, with both owners listed as `TRUSTEE`. The owners bought the
house, then deeded it into their living trust two months later; the trust
transfer is the most recent one, so it is the only one this dataset keeps. The
$1.55M purchase price is simply not in ITSPE.

Because of this, the UI never shows a bare `$0.00`: the sale type is rendered
beneath the price in results, and the detail card spells out the overwrite
behavior.

## Second source: sale history (CAMA)

Because ITSPE structurally cannot provide sale history, the detail page also
queries **Tax System Property Sales (CAMA)**, joined on `SSL`:

- **Service:** `https://maps2.dcgis.dc.gov/dcgis/rest/services/DCGIS_DATA/Property_and_Land_WebMercator/FeatureServer/57`
- **ArcGIS item:** `ee35b5aa5ca643679fb37c141c532a92`
- Table (no geometry), `maxRecordCount` 2000, pagination supported.

`QUALIFIED` is `Q` or `U`. A **qualified** sale is arms-length and treated by the
assessor as market evidence; unqualified covers trust transfers, family sales and
foreclosures. `SALE_CODE` has no declared domain and an inconsistent value set
(`0`, `00`, `000`, `01`…`09`, `M0`…`M9`, `T1`), so it is shown verbatim, never
guessed at.

The "Last market sale" stat tile shows the most recent **qualified** sale — the
number a reader means by "what did it sell for". When a parcel has no qualified
sale, the tile falls back to the ITSPE transfer *with its caveat attached*.

Same worked example, now resolved — 1415 Allison St NW returns three rows:

| Date | Price | Qualified |
| --- | --- | --- |
| 2026-05-11 | $0 | U (trust transfer) |
| **2026-03-03** | **$1,555,652** | **Q** |
| 2025-05-28 | $690,000 | U |

ITSPE keeps only the first row. The middle row is the real purchase, and matches
third-party listing sites.

The two services are queried with `Promise.allSettled`, so a CAMA outage degrades
the sale-history card alone rather than failing the whole property page. Shared
escaping, retry and error handling live in `src/lib/arcgis.ts` so a fix to the
injection escaping can never apply to only one service.

Matching search terms are highlighted in the results. Owner searches highlight
the whole phrase (matching how the query is issued); address searches highlight
each token, since house number and street are matched separately.

## The detail page

Beyond the raw field groups, the record's numeric data is surfaced as:

- **Stat tiles** — assessed value (with % change vs the prior assessment), annual
  tax, land area, last sale.
- **Assessed value breakdown** — a stacked bar splitting the assessment into land
  vs improvement.
- **Annual tax by year** — a bar chart built from the `CY*`/`PY*` columns.

Two data caveats are surfaced in the UI rather than left for the reader to trip
over: the most recent tax year is often only *partly* billed (so the final bar
being short is not a decrease), and a `$0` year means no tax was billed, not a
missing value.

`CY1` and `CY2` both carry the **current** tax year, so `taxHistorySeries()` keys
by year and sums. Treating each prefix as its own period would plot the current
year twice.

Chart colors are not hand-picked: the two categorical hues were run through the
dataviz palette validator against this app's actual light (`#ffffff`) and dark
(`#16191e`) surfaces, and pass the lightness, chroma, CVD-separation,
normal-vision and contrast checks in both modes. Dark steps are separately
chosen for the dark surface, not flipped. If you change them, re-run the
validator.

The tax bars are HTML boxes rather than SVG deliberately — a full-width SVG needs
`preserveAspectRatio="none"`, which scales x and y unequally and distorts a 4px
corner radius into a stretched ellipse.

### Note on `loading.tsx`

The property route deliberately has no `loading.tsx`. Adding one makes the route
stream, which commits a `200` status before `notFound()` runs — so a missing SSL
would render the 404 page with a `200` status. Without it, missing properties
return a true `404`.

## Security note

ArcGIS `where` clauses are SQL, and this service is public and unauthenticated, so
user input is escaped in `sqlLiteral()` before interpolation — single quotes are
doubled and clause-terminating characters stripped. Verified: `' OR 1=1 --`
returns 0 rows rather than dumping the table, while a legitimate name like
`O'BRIEN` still returns its 68 matches.

## Development

```bash
npm install
npm run dev
```

Upstream responses are cached for 24h (`next: { revalidate: 86400 }`), which is
well inside the weekly refresh cadence and keeps clear of upstream rate limits.
The upstream service occasionally drops a connection, so each query retries once
before surfacing an error.

## Deploy

No environment variables or secrets are required — the ArcGIS service is public.

```bash
vercel
```
