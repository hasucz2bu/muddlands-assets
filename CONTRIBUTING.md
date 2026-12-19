# Adding MUDDLANDS artwork

[Library](README.md) · [Inventory](inventory.csv) · [Environments](environments/)

## Choose a location

- Keep published filenames and capitalization stable. The [Rust headers](rust/) and [Purge set](purge/) already have public URLs. Update a file in place only when every existing link should get the replacement.
- Use [branding](branding/) for master designs, [rust](rust/) for shared in-game screens and [plugins](plugins/) for shared plugin panels.
- File shared community artwork under [discord](discord/), [announcements](announcements/) or [radio](radio/). Link new collections from [community](community/).
- Keep Purge artwork in [purge](purge/). Give a new event its own folder under [events](events/).
- Put **new environment-specific artwork** under `environments/<environment>/<collection>/<asset-key>.png`. For example, a new Staging loading screen would be `environments/staging/rust/loading.png`. Link shared files from each environment page without copying them.
- Keep retired concepts in [archive](archive/). For a published file that still serves old links, keep its path and mark it as legacy in the index.

## Name files consistently

Use lowercase English letters, digits and hyphens. Choose a short descriptive name such as `hud-logo.png` or `server-offline.png`. Skip spaces, dates and version suffixes. Use PNG for new game graphics. Keep original formats for archived material.

Environment folders are `production`, `staging`, `ferrite`, `aux01` and `dev`. Windows reserves `aux` even with an extension. Use **Aux** for the visible name. Existing published paths are exceptions to the new naming convention.

## Update the inventory

Keep one row per published image path, including older links. The first five columns retain their original order.

Column | Meaning
---|---
`number` | Permanent ID. Assign the next unused number and never renumber existing rows.
`path` | Case-sensitive path from the repository root, with forward slashes.
`width`, `height` | Actual pixel dimensions.
`raw_url` | Direct PNG or JPEG URL on the main branch. Copy the prefix from a nearby row and append the exact path.
`collection` | Artwork category, such as `rust`, `plugins` or `archive`.
`environment` | Environment folder name or `shared` for artwork outside a specific pack.
`asset_key` | Stable role within a collection, such as `header`. Reuse the same key across environment variants.

Before publishing, check the image size, unique ID and path, then update the collection index and any affected environment pages. Check the raw URL after publishing.
