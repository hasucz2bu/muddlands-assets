# Maintaining MUDDLANDS artwork

[Library](README.md) · [Packs](environments/) · [Inventory](inventory.csv)

## File layout

Use `environments/<environment>/<collection>/<asset-key>.png` for generated files. Environment folders are `production`, `staging`, `ferrite`, `aux01` and `dev`. Use **Aux** in artwork. Windows reserves the name AUX.

Keep the existing source URLs and capitalization stable. Use lowercase letters, digits and hyphens for new names. Keep IDs stable. Edit master images in their original locations and regenerate packs. Hand edits inside packs will be overwritten. The six historical entries stay outside the packs.

## Check a checkout

From the repository root, run `node tools/catalog.mjs` with Node.js 22 or newer. No packages or network access are required. This checks paths, PNG dimensions, hashes, header parity, distinct environment variants, generated indexes and local link targets. Review legibility and cropping separately.

## Rebuild after a source change

Use Windows PowerShell from the repository root with the .NET Framework compiler. Start from a clean checkout. The export uses the approved full and compact plate sheets in `tools/labels/`. The sheets are build inputs and are excluded from the publication inventory.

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

The first 61 rows are the original records. Keep their order, IDs and exact paths. The first eight fields hold the ID, path, pixel dimensions, raw URL, collection, environment and role. The catalog generates `kind`, `source_id` and `sha256`, then generates the pack rows and five README files. The role is shared across variants. Use the full path for a unique lookup.

This build targets the current 51 roles. Adding another role requires extending the source list, layout rules and checks in both tools while preserving existing IDs. Do not append rows manually to the generated section.
