# Rebuild the browser gdstk extension

Build host used: Windows x64. Official pyodide-build does not support this host, so `scripts/build_gdstk_wasm.py` invokes official Emscripten with the matching xbuildenv ABI flags. No upstream gdstk source changes.

Prepare an isolated build directory and set `GDSTK_BUILD_ROOT` to its absolute path. This directory must contain:

- `emsdk`: https://github.com/emscripten-core/emsdk ; install and activate version `4.0.9` locally (`emsdk.bat install 4.0.9`, `emsdk.bat activate 4.0.9`). The SDK includes `python/3.13.3_64bit/python.exe`.
- `gdstk`: https://github.com/heitzmann/gdstk ; checkout `v1.0.2`, commit `ee9c2b21bfbacb5bccf0cd9a67328c531aa58ee9`.
- `qhull`: https://github.com/qhull/qhull ; checkout `v8.0.2`.
- `xbuildenv/xbuildenv/pyodide-root`: extract https://github.com/pyodide/pyodide/releases/download/0.28.2/xbuildenv-0.28.2.tar.bz2 retaining directory hierarchy. Compiler includes point to its CPython 3.13.2 headers.
- `numpy-wasm`: extract the official `numpy-2.2.5-cp313-cp313-pyodide_2025_0_wasm32.whl` from the Pyodide 0.28.2 distribution. Verify its SHA256 against the supplied lock file before extraction.
- Empty `browser-runtime` output directory.

Run `python scripts/build_gdstk_wasm.py`. Each compilation log goes to `objects/*.log`; linking to `link.log`. The output extension and wheel go to `browser-runtime`. C++17, PIC, WASM exceptions, Zlib port and SIDE_MODULE=2 are required; no Windows wheel can be used here. Object cache is valid only with identical compiler, headers, flags and sources; remove the isolated objects directory when changing any of these.

The shipped runtime and upstream manifests are in `tools/gds-viewer/BUILD-MANIFEST.json`. Pyodide's downloaded 0.28.2 distribution reports internal version `0.28.0.dev0`; this is recorded rather than concealed. The browser proof loaded this exact runtime, performed Shapely make_valid/union and original gdstk parsing, then compared 23 complete original-parser outputs with native results. See `validation/REPORT_RC2.md`.
