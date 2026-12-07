# rc2 continuation report

Date: 2026-12-08 Asia/Tokyo. Original REPORT.md and rc1 commit 44d4e233bfac66f0689c4c58e4a27fea830eed4a remain preserved. This report distinguishes browser validation from actual Pages deployment.

## Authentication and publication

Connector identity: yuyuehaiinter1908-cloud; target push permission false. No repeated unauthorized push. Local gh unavailable and GCM had no GitHub account. Existing Google Chrome session identity yuyuehai has repository administration; normal GitHub uploads and Release publishing succeeded. No token or cookies exported.

Public rc1 Release: https://github.com/yuyuehai/panel-lite-image-preprocessor/releases/tag/v2026.12.08-rc1 . All four attachments anonymously downloaded, ZIP CRC checked and SHA256 compared against original local files (rc1-public-downloads.json). Tag refers to a81b552, not the local candidate commit. Website web commits are distinct; local 44d4 was not pushed.

## GDS implementation

Original gdstk 1.0.2 upstream source, commit ee9c2b21bfbacb5bccf0cd9a67328c531aa58ee9, compiled with official Emscripten 4.0.9, official Pyodide xbuildenv headers and original Qhull 8.0.2. All Python wrapper, gdstk C++, Clipper and reentrant Qhull C sources built. Original parser.py byte-identical to stable native version. No replacement parser or cloud service.

Official pyodide-build does not support Windows as a build host; the equivalent xbuildenv compiler/link flags were used with the official Windows Emscripten SDK. Pyodide distribution downloaded at 0.28.2 reports runtime 0.28.0.dev0; ABI 2025_0, Python 3.13.2. NumPy 2.2.5, Shapely 2.0.7/GEOS 3.12.1. Native remains Python 3.14.5, gdstk 1.0.2, Shapely 2.2.0/GEOS 3.14.1. Exact binaries and SHA256: tools/gds-viewer/BUILD-MANIFEST.json.

Dedicated Worker loads self-hosted runtime. Original HTTP parse/Cell calls adapted to Worker messages. Same existing frontend, Three.js and rendering logic; browser file bytes remain local. Failed imports preserve last successful file. File limit 25 MB and parse limit 20 seconds retained; Worker can be terminated on timeout. START_BROWSER.bat selects static browser mode; default native START.bat and original parser remain available.

## Algorithm regression

23 native-versus-WASM cases passed: entire output structures, including rings, compared with absolute/relative numeric tolerance 1e-12 (original tests used 0.001). Cases cover um/mm/nm units, layer/datatype, hierarchy/references, arrays, rotations/reflections, absolute STRANS, paths, labels, holes/union, concave and invalid bowtie repair, bounds, empty/corrupt/truncated files, missing references, recursion/depth and expansion limits, and 1800 polygons. Evidence: gds-wasm-parity/cases.json and results.json; synthetic fixtures retained.

## Chrome operation regression

Original 16 GDS browser checks passed on Google Chrome with static Node serving only: actual 2D pixels/layers/datatype, Cell change, transformed references, zoom/pan/measurement, 3D OrbitControls/meshes, holes raycast, concave geometry and stack export. Evidence: gds-wasm-browser/ screenshots/results. Additional format/empty/size errors, recovery after invalid import, 1800-polygon progress/responsiveness and GET-only traffic passed. External network blocked; no /api calls, no Python process running. Static localhost here only serves files, not computation.

## Download package verification

All four rc2 ZIPs extracted into independent paths containing spaces and Chinese characters. Chrome tests passed preprocessor import/process/PNG export, Studio project import/analysis/JSON export, native GDS import/Cell/3D/stack export as applicable, with external requests blocked. See package-results.json and downloads/manifest.json. A test initially found null download metadata breaking the archive homepage; hub.js now guards optional downloads, and all four checks passed after rebuilding. Earlier failed output was diagnostic, not a passing result.

## Pages deployment history (resolved below)

Intermediate source and rc1 Release are public. Generated Pages runs failed with GitHub startup_failure and an internal error (request 158ed01b-f273-11f1-8bf9-241665812f0e). Explicit official static workflow added, Pages Source changed to GitHub Actions; run 47900871912 was queued at last check. Successful source commits do not establish a live deployment. Final site operations, deployment commit and rc2 public download verification remain to be appended after actual success.

## Native API audit and reuse

`GET /api/demo` becomes static `samples/demo_layout.gds`; `GET /api/stack` becomes static `samples/layer_stack.json`. Neither needs geometry computation. `POST /api/upload` validates file and calls original `parser.parse(path)`; it becomes Worker file transfer and parser invocation. `GET /api/layout/{id}?cell=...` becomes Worker Cell selection using the retained successful GDS. Browser export already used local Blob downloads and stays unchanged.

Original parser uses gdstk.read_gds, library units/precision, cells/top-level, references/repetition and polygon/path expansion with native transformations. Shapely Polygon, make_valid, union_all and orient preserve topology and exterior/interior rings. All these computations run inside the browser Worker. Existing Canvas, measurement, layer controls, Three.js meshes/holes/OrbitControls and stack export are reused. Stable native parser remains byte identical; no changes made to pass browser fixtures.

## Final public delivery verified

Pages deployment: https://github.com/yuyuehai/panel-lite-image-preprocessor/actions/runs/47904333270 , attempt 2 SUCCESS. Attempt 1 failed finding github-pages artifact even though upload completed; one normal full retry resolved it. Actual deployment commit and rc2 Release tag: **1d5e5ff6875e953c5dfe1eedb5570c3d33d3d633**. This is a real Chrome web commit, not local 44d4.

Public hub: https://yuyuehai.github.io/panel-lite-image-preprocessor/ . All three `/tools/preprocessor/`, `/tools/studio-v5/`, `/tools/gds-viewer/` entries verified anonymously in Google Chrome. Intermediate public version first passed homepage/layout/refresh, both original tools and honest unavailable-GDS state (public-intermediate-results.json). Final public version passed homepage 390/768/1560 layout, direct subdirectory navigation and refresh; preprocessor real four-corner ROI/process/view/PNG export; Studio project import/canvas/analysis/save/restore; GDS real file import, units/bounds/8 instances, layer/datatype, zoom/pan/10 μm measurement, Cell change, 16 3D meshes and layer-stack export. See public-final-results.json and screenshots.

Additional **16/16 original GDS Chrome operations** passed on the actual Pages URL (`gds-public-browser/browser-results.json`). **23/23 full native-versus-WASM outputs** passed against actual hosted runtime (`gds-wasm-parity/public-results.json`). Hosted large-sample test passed 1,800 polygons with visible progress, responsive UI, size/format/empty error handling and recovery (`gds-public-browser/limits-results.json`). No Python processes or calculation services running. Network checks allow only same-site static GETs; no localhost, external upload or /api computation requests (`public-final-requests.json`).

39 public program files matched local staged bytes against remote commit (`public-tree.json`); **38 actually staged Pages files independently downloaded and SHA256 matched** (`public-assets.json`; README remains repository documentation). Worker, WASM, Python runtime and every dependency loaded from the Pages subdirectory. No native Windows wheelhouse, private storage, user images/layouts or backups published to the Pages Git tree.

Release: https://github.com/yuyuehai/panel-lite-image-preprocessor/releases/tag/v2026.12.08-rc2 . Four attachments anonymously downloaded in full, sizes/SHA256 matched downloads/manifest.json and ZIP CRC passed (`rc2-public-downloads.json`). Original rc1 Release and local candidate remain preserved. rc2 package and collection default native checks passed, plus START_BROWSER mode static-only import/Cell/3D passed with external network blocked (`browser-package-results.json`). All packages still require preinstalled Python; native GDS/collection require Windows x64 / Python 3.14 and SETUP_GDS.bat then START.bat.

The packaged VERSION.json records the pre-public-verification build state; this final report and public-deployment.json record the subsequent successful deployment and verification without retroactively altering published ZIP bytes. No remaining delivery blocker.
