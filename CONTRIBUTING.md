# Maintaining MUDDLANDS artwork

[Library](README.md) · [Packs](environments/) · [Inventory](inventory.csv)

## File layout

Use `environments/<environment>/<collection>/<asset-key>.png` for generated files. Environment folders are `production`, `staging`, `ferrite`, `aux01` and `dev`. Use **Aux** in artwork. Windows reserves the name AUX.

Keep the existing source URLs and capitalization stable. Use lowercase letters, digits and hyphens for new names. Keep IDs stable. Edit master images in their original locations and regenerate packs. Hand edits inside packs will be overwritten. The six historical entries stay outside the packs.

## Check a checkout

From the repository root, run `node tools/catalog.mjs` with Node.js 22 or newer. No packages or network access are required. This checks paths, PNG dimensions, hashes, header parity, distinct environment variants, generated indexes and local link targets. Review legibility and cropping separately.

## Rebuild after a source change

Use Windows PowerShell from the repository root with the .NET Framework compiler. Start from a clean checkout. Install ImageMagick 7 with WebP support for new or changed previews. The export uses the approved full and compact plate sheets in `tools/labels/`. The sheets are build inputs and are excluded from the publication inventory.

```powershell
$exe = Join-Path $env:TEMP ("MuddlandsPacks-" + [guid]::NewGuid() + ".exe")
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /r:System.Drawing.dll "/out:$exe" tools\Packs.cs
if ($LASTEXITCODE) { throw "Compile failed" }
& $exe
if ($LASTEXITCODE) { throw "Export failed" }
node tools/catalog.mjs --write
if ($LASTEXITCODE) { throw "Catalog update failed" }
node tools/catalog.mjs
```

Review every changed layout before publishing. Check the wide banner motto, circular icons, loading screen, countdown and event times. Preserve the approved normal and event header distinction.

## Inventory contract

The first 61 rows are the original records. Keep their order, IDs and exact paths. The first eight fields hold the ID, path, pixel dimensions, raw URL, collection, environment and role. The catalog generates `kind`, `source_id` and `sha256`, then generates the pack rows, gallery hub, source galleries and five pack galleries. The role is shared across variants. Use the full path for a unique lookup.

The exporter builds the original 51 roles. The catalog appends a 256 × 256 server icon to each pack (IDs 317–321) following [Facepunch’s circular icon guidance](https://wiki.facepunch.com/rust/custom-server-icon). The icon’s source ID points to the pack shield or round icon. Use ImageMagick 7 with WebP support for every `--write` run. Adding another role requires extending the source list, layout rules and checks in both tools while preserving existing IDs. Do not append rows manually to the generated section.

## Visual galleries

Run `node tools/catalog.mjs --write` from the repository root after rebuilding artwork. This refreshes the gallery pages and missing or changed previews. Use `node tools/catalog.mjs` for read-only verification. The check runs offline without ImageMagick.

[The gallery](gallery/) links to the five packs and nine source collections. Each 480 × 270 WebP fits the original aspect ratio against a navy background. Only the preview is flattened. The original files retain transparency. Use the original **Raw** links in server and plugin settings.

The [preview index](gallery/preview-index.csv) pairs each original SHA-256 with the thumbnail path and checksum. Identical images reuse the first matching preview. Keep thumbnails outside the artwork inventory. Edit the gallery generator in `tools/gallery.mjs` to change page layouts. If a source changes to match an existing file, review any orphan reported by the generator before removing it.

## Offline browsing

Run `node tools/offline.mjs` from the repository root. It checks the catalog and writes `MUDDLANDS-Gallery.html` in the parent directory. Open that file in a browser. Previews, filters and search work offline. Original files open from GitHub. Choose **All packs** to compare variants or **Sources** to include the archive. Use a number like `#57` to find an inventory ID in the selected group.
