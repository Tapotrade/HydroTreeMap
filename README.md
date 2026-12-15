# HydroTreeMap

Nepal hydropower projects shown as a tree: Basin → Sub-basin → River → Project.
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

- **Ids only need to be unique within one file.** Each file can start again at 1.
- **Names must match exactly to merge.** A basin, sub-basin or river with exactly the same name in two files becomes one branch, and its totals cover both files. `Sun Koshi` and `Sunkoshi` stay separate branches. The site never renames anything.
- **Projects on a border may be counted twice.** Some Koshi projects are also listed under Bagmati or Madhesh (their `flags` say "Multi-province"). If another file lists the same project too, both copies are counted. The site then shows a warning naming each project that has the same name, MW and category as one in another file. Decide in the data which file keeps it.
- **Bad records are left out and reported.** A record with a missing field or a non-numeric `mw` is not shown and not counted. The yellow warning bar says which file and record.
- **New categories still show.** A category the site does not know appears in grey, and the legend counts it. To give it a colour, add it in `src/data/categories.ts`.

## Where things are

| File | What it does |
| --- | --- |
| `src/data/loadProvinces.ts` | Finds and loads every `data/*-projects.json` file |
| `src/data/parseProvince.ts` | Checks records and reports problems. It never changes values. |
| `src/data/buildTree.ts` | Builds the tree and works out every count and MW total |
| `src/data/filters.ts` | The category tick boxes and the capacity filter. New filters (date, basin, …) go here too. |
| `src/data/search.ts` | Searches project name, river name and river as given |
| `src/data/categories.ts` | Category colours and the legend order |

The category colours were chosen to stay distinguishable for people with common forms of colour blindness. Re-check the whole set if you change one.
