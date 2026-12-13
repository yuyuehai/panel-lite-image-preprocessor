# Panel Lite Tools · Lam Panel

[Open the Tool Center](https://yuyuehai.github.io/panel-lite-image-preprocessor/)

Browser-based tools for image preprocessing, panel analysis, and GDSII layout viewing. The online Image Preprocessor, GDS Viewer, and Tool Center support Chinese, Japanese, and English.

The downloadable offline release is **2026.12.08-rc2**. Online interface updates are published separately from the offline packages.

## Online tools

| Tool | Open online | Features |
|---|---|---|
| Image Preprocessor V2.2 | [Launch](https://yuyuehai.github.io/panel-lite-image-preprocessor/tools/preprocessor/) | Four-corner ROI selection, perspective correction, image preprocessing, grayscale/binary views, and full-size, single-channel 8-bit PNG export. |
| Panel Lite Studio V5 InteractionFixed | [Launch](https://yuyuehai.github.io/panel-lite-image-preprocessor/tools/studio-v5/) | The existing analysis workspace, canvas interaction, and project import/export. Its original application HTML is preserved inside a separate navigation shell. |
| Lam Panel GDS Viewer | [Launch](https://yuyuehai.github.io/panel-lite-image-preprocessor/tools/gds-viewer/) | GDSII / OASIS / gzip import with upstream gdstk in a browser worker, cell hierarchies, layers, 2D layouts and measurements, 3D layer stacks, and stack-configuration import/export. |

The online tools require no Python installation, GitHub sign-in, or local computation server. Application resources are hosted on the same site, without an external CDN, application telemetry, or a remote file-upload service. The GDS Viewer downloads its WebAssembly runtime on first use; layout bytes are processed in the browser worker.

### Language selection

Use the top-right selector to choose Chinese, Japanese, or English. The browser remembers the selected language.

- **Image Preprocessor:** switching language preserves the imported image, ROI, parameters, active view, and processed results. Each processing run starts from the original imported image.
- **GDS Viewer:** switching language preserves the loaded layout, selected cell, layer visibility/colors/opacity, measurement points, 2D view, 3D camera, and layer-stack settings.
- **Tool Center:** tool descriptions, navigation, and online/offline instructions change with the selected language.

File names, cell names, and GDS label text retain their original content.

## Downloads and local startup

Download the [2026.12.08-rc2 release](https://github.com/yuyuehai/panel-lite-image-preprocessor/releases/tag/v2026.12.08-rc2):

- [Image Preprocessor ZIP](https://github.com/yuyuehai/panel-lite-image-preprocessor/releases/download/v2026.12.08-rc2/Panel_Lite_Image_Preprocessor.zip)
- [Panel Lite Studio V5 ZIP](https://github.com/yuyuehai/panel-lite-image-preprocessor/releases/download/v2026.12.08-rc2/Panel_Lite_Studio_V5.zip)
- [Lam Panel GDS Viewer ZIP](https://github.com/yuyuehai/panel-lite-image-preprocessor/releases/download/v2026.12.08-rc2/Lam_Panel_GDS_Viewer.zip)
- [All tools: offline bundle](https://github.com/yuyuehai/panel-lite-image-preprocessor/releases/download/v2026.12.08-rc2/Panel_Lite_Tools_Offline.zip)

Extract the ZIP to a writable folder before starting it. Do not run the tools from inside the ZIP. Paths containing Unicode characters, spaces, and parentheses are supported.

- **Standalone Preprocessor / Studio packages:** install Python, then run `START.bat`. The Preprocessor's worker requires HTTP; opening `index.html` directly is not supported.
- **GDS / combined bundle, native local mode:** use Windows x64 with Python 3.14 x64. Run `SETUP_GDS.bat`, then `START.bat`. The included Windows wheels support offline installation with `--no-index`. Python itself is not bundled.
- **GDS / combined bundle, browser mode:** run `START_BROWSER.bat`. Python's standard library serves static files, while the browser's WebAssembly worker handles GDS parsing. This mode does not require installing GDS Python dependencies, but Python is still needed to start the static server.
- The local service binds to `127.0.0.1:8765` and serves the extracted folder. Stop it with **Ctrl+C**. If the port is occupied, use `python server.py 8766`; set `PANEL_BROWSER_ONLY=1` first when using browser mode.
- Native Python mode stores successfully imported layouts in `runtime/gds-viewer/storage`. These files can be removed after stopping the service. Browser mode keeps the current layout in memory; refreshing the page clears it.
- Standalone packages show only their included tool; the combined bundle contains all three. Packages do not recursively include the downloads folder. Local package validation was performed on Windows x64 with Chrome.

The offline ZIPs remain the rc2 release and may differ from the latest online interface and parser limits.

## GDS support and limits

The viewer retains GDSII unit conversion, layer/datatype and label/texttype grouping, cell hierarchies, SREF/AREF references, reflection/rotation/scaling, paths, polygons and holes, zoom/pan/measurement, and 3D layer-stack configuration.

### Current online viewer

- Maximum file size: **25 MB**.
- Maximum expanded elements: **100,000**.
- Maximum expanded vertices: **10,000,000**.
- Maximum reference depth: **64**.
- Parsing time limit: **20 seconds**, excluding initial runtime loading.
- Large layouts use shared contours and placement coordinates. Very small contours use overview markers; zooming restores the original outlines and holes.
- Union area for large layouts is explicitly marked **not computed**; the sum of shape areas is retained.
- The 3D preview has a separate budget of **2,000,000 estimated contour vertices**. Exceeding it returns to 2D; select a smaller cell or configure fewer stack layers.

The original rc2 offline viewer used a **1,000,000-vertex** limit. Later online updates include large-layout support and the multilingual interface.

Cyclic or missing references, invalid records, NODE/TEXTNODE geometry, and absolute angle/magnification STRANS flags are rejected explicitly. BOX/BOXTYPE are read by gdstk. GDSII and OASIS are selected by file signature; gzip is decompressed locally with the same 25 MB decompressed-size limit. ZIP archives must be extracted first. GDS labels and layer-stack illustrations are not physical simulations.

## Runtime and validation

The browser runtime uses CPython 3.13.2, gdstk 1.0.2, NumPy 2.2.5, Shapely 2.0.7 / GEOS 3.12.1, and the Pyodide 2025_0 ABI. Assets originate from the Pyodide 0.28.2 distribution; its lock file reports `0.28.0.dev0`, as recorded in the build manifest. The original gdstk wrapper and C++ sources come from upstream v1.0.2 and were built with Emscripten 4.0.9.

The rc2 native comparison environment used CPython 3.14.5, gdstk 1.0.2, NumPy 2.5.5, and Shapely 2.2.0 / GEOS 3.14.1. Its 23 synthetic parity cases covered units, hierarchies, arrays, transforms, paths, holes, unions, topology repair, and invalid input, with numerical differences no greater than `1e-12`. Those results describe the tested release and inputs, rather than a guarantee for every layout.

Later online updates were checked with actual browser parsing, multilingual state preservation, 2D measurement, 3D rendering, and large-layout compatibility. Image preprocessing remains limited to preprocessing; the existing Studio calculation modules are preserved.

- [GDS WebAssembly build notes](docs/GDS_WASM_BUILD.md)
- [Browser runtime build manifest](tools/gds-viewer/BUILD-MANIFEST.json)
- [rc2 validation report](validation/REPORT_RC2.md)
- [GDS Viewer instructions in three languages](tools/gds-viewer/README.md)

Third-party licenses remain with the vendored files and runtime archives.

## Maintenance and deployment

1. Add tools under `tools/<id>/`, register their entries in `tools-config.js`, and provide navigation back to `../../`.
2. The offline-release workspace uses `scripts/package.py` to create the four ZIP packages and SHA-256 checksums. Packaging excludes stored user files, caches, credentials, validation data, and nested downloads.
3. Its `scripts/site.py` stages public application files under `dist/site`. ZIPs and Windows dependency wheels are distributed through GitHub Releases rather than the Pages file tree.
4. Upload release assets and commit the intended public application files. Keep older releases available for rollback.
5. Publish through **Actions → Deploy Panel Lite Tools → Run workflow → main**. GitHub Pages uses the existing GitHub Actions workflow and a public-file whitelist.
6. Verify the deployment result, live files, tool workflows, and release downloads after publishing.

Documentation-only changes to this README appear on the repository page immediately after commit and do not require redeploying the application website.


## GDS Viewer update — 2026-12-13

The online Viewer now accepts valid zero padding after ENDLIB, selects a drawable top cell by default, scopes hierarchy budgets to the selected cell, includes label anchors in Fit View bounds, and fits large coordinate ranges. Stage-specific errors distinguish read/format/parse/hierarchy/geometry failures from empty cells and render errors. Diagnostics include timing while preserving original parser tracebacks. Browser requests use a new asset version to avoid mixing cached old and new modules.

Validated inputs include normal examples, zero-padded GDSII, multiple tops, arrays/transforms, gzip, OASIS, BOX/properties, holes, large coordinates, the original draft coupon (77,082 shapes), and the image-derived coupon (59,821 shapes, 69 × 69 mm). Development comparison used KLayout 0.30.14 with default read options and aligned DBU, top cells, recursive bounds, layer/type counts and instances. The browser keeps layout bytes in its worker; no remote parsing/upload service was added. Existing 2D analysis, measurement, 3D limits and English/Japanese/Chinese selection remain available.

The release ZIPs linked above remain version 2026.12.08-rc2; this update publishes the online application independently.
