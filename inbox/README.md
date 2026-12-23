# PDF Inbox

Bangladesh Bank's website (`bb.org.bd`) blocks automated downloads, so this pipeline never connects to `bb.org.bd`.

## How to add circulars

1. Download circular PDFs (Bangla, English, or mixed) manually from the official [Bangladesh Bank website](https://www.bb.org.bd/).
2. Drop the PDF files directly into this `inbox/` folder (subfolders are also scanned).
3. Copy `.env.example` to `.env` and set your `GEMINI_API_KEY`.
4. Preview page counts and estimated API usage without spending money:
   ```powershell
   npm run pipeline -- --dry-run
   ```
5. Ingest, translate, extract citations, resolve links, build the lineage graph, and generate QA reports:
   ```powershell
   npm run pipeline
   ```
6. Rebuild the static site and search index:
   ```powershell
   npm run build
   ```

## Useful commands

- Process a single PDF: `npm run pipeline -- --only "fepd-44.pdf"`
- Reprocess an existing circular: `npm run pipeline -- --reprocess fepd-1-circular-44-2026`
- Rebuild links, lineage graph, and status only (zero API cost): `npm run pipeline -- resolve`
- View QA warnings and missing cited circulars: `npm run pipeline -- report`

## Fixing AI output manually

To correct any field without re-running the AI or losing your fix on future runs, create `data/overrides/<slug>.json` containing only the fields you want to override (for example, `title_en`, `date_issued`, `topics`, or `references`), then run:

```powershell
npm run pipeline -- resolve
```
