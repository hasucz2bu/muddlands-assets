# MUDDLANDS

![MUDDLANDS — Survive Together. Build Your Legacy.](branding/muddlands-banner.png)

[Asset inventory](inventory.csv) · [Naming and filing guide](CONTRIBUTING.md) · [Original contact sheet](archive/Preview.jpg)

## Rust

Choose an environment for its header and shared artwork. Use **Raw header** for the direct image URL.

Environment | Browser label | 1024 × 512 PNG
---|---|---
[Production](environments/production/) | Gold · no label | [Raw header](https://raw.githubusercontent.com/hasucz2bu/muddlands-assets/main/rust/header.png)
[Staging](environments/staging/) | Orange · STAGING SERVER | [Raw header](https://raw.githubusercontent.com/hasucz2bu/muddlands-assets/main/rust/header-staging.png)
[Ferrite](environments/ferrite/) | Cyan · FERRITE SERVER | [Raw header](https://raw.githubusercontent.com/hasucz2bu/muddlands-assets/main/rust/header-ferrite.png)
[Aux](environments/aux01/) | Purple · AUX SERVER | [Raw header](https://raw.githubusercontent.com/hasucz2bu/muddlands-assets/main/rust/header-aux.png)
[Dev](environments/dev/) | Green · DEV SERVER | [Raw header](https://raw.githubusercontent.com/hasucz2bu/muddlands-assets/main/rust/header-dev.png)

Each launcher sets its own header. Keep the setting out of `server.cfg` to avoid overrides. After a Purge wipe, restore the [normal Production header](rust/header.png). The [legacy header](header.png) remains available for existing links.

## Library

Collection | Contents
---|---
[Branding](branding/) | [Shield](branding/muddlands-logo.png), [round icon](branding/muddlands-icon.png), mascot, wordmark and banner
[Environments](environments/) | Five server headers and links to [shared Rust graphics](rust/)
[Plugins](plugins/) | Nine panel banners for in-game features
[Community](community/) | [Discord](discord/), [announcements](announcements/) and [radio](radio/)
[Events](events/) | [Purge Night](purge/) header, countdown and announcements
[Archive](archive/) | Previous concepts, legacy header and original contact sheet
[Misc](misc/) | Alternate admin and radio artwork

The [inventory](inventory.csv) lists all 61 published image paths. Collection pages link to the same files so existing server and plugin URLs stay valid.
