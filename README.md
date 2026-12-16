# HydroTreeMap

Nepal hydropower projects shown as a tree: Province → Basin → Sub-basin → River → Project.
It is a static site (Vite, React and TypeScript) that reads JSON files from `data/`.

## Run it

```sh
npm install
npm run dev      # local site at http://localhost:5173
npm test         # checks every data file against the tree totals
npm run build    # static site in dist/, which you can host anywhere
```

## Add a province

1. Save the file in `data/`. Its name must end in `-projects.json`, for example `data/bagmati-projects.json`.
2. Give it the same shape as `data/koshi-projects.json`:

   ```json
   {
     "province": "Bagmati",
     "source": "Where the data came from",
     "projects": [
       {
         "id": 1, "basin": "…", "subBasin": "…", "river": "…", "riverAsGiven": "…",
         "project": "…", "mw": 12.5, "category": "Operation", "province": "Bagmati",
         "districts": ["…"], "localLevel": "…", "flags": ""
       }
     ]
   }
   ```

3. Run `npm test`, then `npm run dev` (or `npm run build`). You do not need to change any code.

How the files are combined:

- **The file's `"province"` decides where its projects are listed.** It is the first level of the map and the choice in the Province selector. Use one of the seven names in `src/config/provinces.ts` (Koshi, Madhesh, Bagmati, Gandaki, Lumbini, Karnali, Sudurpashchim). Until a province has a file, the map lists it as "Data coming soon" and the selector shows it greyed out. A record's own `province` field (which can say "Koshi; Bagmati") is shown in the side panel but does not move it.

- **Ids only need to be unique within one file.** Each file can start again at 1.
- **Names must match exactly to merge.** A basin, sub-basin or river with exactly the same name in two files becomes one branch, and its totals cover both files. `Sun Koshi` and `Sunkoshi` stay separate branches. The site never renames anything.
- **Projects on a border may be counted twice.** Some Koshi projects are also listed under Bagmati or Madhesh (their `flags` say "Multi-province"). If another file lists the same project too, both copies are counted. The site then shows a warning naming each project that has the same name, MW and category as one in another file. Decide in the data which file keeps it.
- **Bad records are left out and reported.** A record with a missing field or a non-numeric `mw` is not shown and not counted. The yellow warning bar says which file and record.
- **New categories still show.** A category the site does not know appears in grey, and its tick box counts it. To give it a colour, add it in `src/config/categories.ts`.

## Survey licence dates

A project can carry the details of its DoED survey licence:

```json
"surveyLicense": {
  "number": "1428",
  "issued": "2082-03-16",
  "validUntil": "2084-03-15",
  "promoter": "Big Storage Energy Private Limited"
}
```

- **Dates are Bikram Sambat (BS)**, copied exactly as DoED wrote them. They are never converted.
- **No field means "not known", not "no licence".** In Koshi, 50 of the 80 Survey License projects have one. They came from the DoED lists of licences issued in 2080–2083 BS (`source/2080.html` to `source/2083.html`), and were added only where the project name, MW and district all match exactly. The other 30 were not found in those lists. Some may be licensed before 2080, and those under 1 MW may not appear on DoED's lists at all.
- **`npm test` checks every licence** against the lists in `source/`: number, dates, promoter, project name and MW must all agree. It is skipped if `source/` is missing.

## Companies

A project can name the company behind it:

```json
"company": {
  "name": "Chirkhwa Hydropower Limited",
  "role": "Developer",
  "source": "https://www.sharesansar.com/..."
}
```

- **`role` is "Applicant"** for the two Application categories and "Developer" for the rest.
- **The name is copied as the source prints it**, and `source` is a link to where it was found. Most come from IPPAN's member list ([April 2026 PDF](https://www.ippan.org.np/wp-content/uploads/2026/04/Overall-Corporate-Members.pdf)), the rest from news and official pages.
- **A company is added only where the project name, MW and district agree with the source.** No field means "not found yet", not "no company".
- **Done so far: all of Koshi**, 107 of 329 projects. Most of the rest are survey licences and applications, which are rarely online. Projects with a survey licence already show its promoter.
- Searching for a company name finds its projects.

## Madhesh project data

`data/madhesh-projects.json` contains 34 projects (343.27 MW) transcribed from the user-provided `2. MADHESH-projects.csv`. The CSV includes 10 operating, 3 construction, 15 survey-license, 3 construction-application and 3 survey-application projects. Solar and cogeneration records are grouped under **Non-river energy** rather than assigned an unsupported watershed. River projects retain their named rivers and basins. The CSV does not include company or survey-licence details, so none have been inferred or added.

## Bagmati project data

`data/bagmati-projects.json` contains 318 projects (10,138.793 MW) transcribed from the user-provided `3 .BAGMATI-projects.csv`: 69 operating, 76 construction, 61 survey-license, 6 construction-application and 106 survey-application projects. Solar projects are grouped under **Non-river energy**. Basin assignments use the CSV river and district fields; 17 projects with unclear sub-basins are marked **Sub-basin unverified**. Sixteen entries match projects in Koshi and two match projects in Madhesh, so the app will report cross-file repeats. The CSV does not include company or survey-licence details, so none have been inferred or added.

## River Basin Atlas page

The **River Basin Atlas** button in the header opens a second page (`#atlas`, or `#atlas/koshi` for one basin). It shows Nepal's 10 river basins and 4 Southern Blocks from the *River Basin Atlas of Nepal* (WECS): each basin's salient features, its rivers and tributaries as a tree (length, catchment area and where each joins), sub-basins and gauging stations.

- **The data is `data/river-atlas.json`**, copied by hand from the atlas's tables, flow line diagrams and river system maps. Values are strings as printed, with the atlas's own page numbers. A few checked corrections are applied: misprints fixed from the basin text (Kankai's latitude, Mechi's province), Gandaki's wrong longitudes left out, "km" added where a diagram prints bare numbers, and a "Length in table" figure beside the diagram's length where the two differ.
- **The atlas itself is in `public/atlas/`**: the whole PDF (about 36 MB, opened only by a link) and a WebP picture of each page a basin cites (`pages/page-<printed number>.webp`, 6.7 MB in all). Beside the map, each basin shows those pages in tabs, with links to the full-size picture and to that page in the PDF. Printed page numbers run 8 behind the PDF's own; that offset is in `src/config/atlasSource.ts`.
- **Where the atlas disagrees with itself**, both values are kept and the basin's `notes` say so (for example Marsyangdi is 176 km in the Gandaki table but 169 km on its diagram).
- **Not yet linked to the project map.** River names in the atlas and in the project files are spelled differently (`Sunkoshi` / `Sun Koshi`), so nothing is matched automatically.
- **West Rapti and the Southern Blocks** have no flow line diagram in the atlas, so their rivers come from the text and maps, mostly without lengths or areas.
- The page loads separately, so the project map does not download it.

## Electricity Learning Guide

The **Electricity guide** button beside the River Basin Atlas opens `#electricity`. It uses a selectable sketch to explain the path from hydropower intake, turbine and generator through transformers, transmission, substations and local distribution to a home. Additional sections cover hydropower plant types and a power estimate, project-to-grid milestones, Nepal's example voltage levels, seasonal supply, and Nepal-India trade concepts such as schedules, border metering and transfer capability. Nepal-specific context is paraphrased from the user-provided *Nepal Hydro Grid India Trading Sketch Manual*. Its line status, capacities, prices, rules and market procedures are time-sensitive; the guide does not present them as current data. The guide is introductory and is not a wiring, engineering or maintenance manual.

## Where things are

```
data/                    province JSON files, one per province
src/
  main.tsx, App.tsx      start-up and data loading screen
  config/categories.ts   category colours and order: the one file to edit for colours
  lib/                   pure logic, no React: loading, checking, tree, totals, filters, search
  hooks/useMapZoom.ts    zoom level for the map
  components/            one file per piece of the page, each with its own .css
  styles/base.css        colours, spacing and the shared buttons and inputs
tests/                   npm test: checks every total against the raw JSON, and the atlas river tree
```

| File | What it does |
| --- | --- |
| `src/lib/loadProvinces.ts` | Finds and loads every `data/*-projects.json` file |
| `src/lib/parseProvince.ts` | Checks records and reports problems. It never changes values. |
| `src/lib/buildTree.ts` | Builds the tree and works out every count and MW total |
| `src/lib/filters.ts` | The category tick boxes and the capacity filter. New filters (date, basin, …) go here too. |
| `src/lib/search.ts` | Searches project name, river name and river as given |
| `src/components/Explorer.tsx` | Connects data, filters, search and the map, and lays out the page |

The category colours were chosen to stay distinguishable for people with common forms of colour blindness. Re-check the whole set if you change one.
