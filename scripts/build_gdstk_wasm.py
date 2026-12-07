"""Build the unmodified upstream gdstk 1.0.2 Python extension for Pyodide ABI 2025_0.

Windows-hosted Emscripten fallback: uses official xbuildenv headers and the same
compiler flags documented by its Makefile.envs; no parser or geometry rewrites.
"""
from pathlib import Path
import os, subprocess, sys, concurrent.futures, json, hashlib, zipfile

ROOT=Path(os.environ["GDSTK_BUILD_ROOT"]).resolve()
SDK=ROOT/'emsdk'
PY=SDK/'python/3.13.3_64bit/python.exe'
EM=SDK/'upstream/emscripten'
OUT=ROOT/'objects'
OUT.mkdir(exist_ok=True)
env=os.environ.copy()
env['EM_CONFIG']=str(SDK/'.emscripten')
env['EMSDK_PYTHON']=str(PY)
env['PATH']=str(SDK/'upstream/bin')+os.pathsep+env['PATH']
headers=ROOT/'xbuildenv/xbuildenv/pyodide-root/cpython/installs/python-3.13.2/include/python3.13'
includes=[ROOT/'gdstk/include',ROOT/'gdstk/external',ROOT/'qhull/src',headers,ROOT/'numpy-wasm/numpy/_core/include']
flags=['-O2','-DNDEBUG','-fPIC','-fwasm-exceptions','-sSUPPORT_LONGJMP','-sUSE_ZLIB=1']
sources=list((ROOT/'gdstk/src').glob('*.cpp'))+[ROOT/'gdstk/external/clipper/clipper.cpp',ROOT/'gdstk/python/gdstk_module.cpp']+list((ROOT/'qhull/src/libqhull_r').glob('*.c'))

def run(cmd,log):
    result=subprocess.run([str(PY),*map(str,cmd)],env=env,cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
    text=result.stdout.decode('utf-8',errors='replace')
    log.write_text(text,encoding='utf-8')
    if result.returncode:
        print(text[-7000:],flush=True)
        raise RuntimeError('Compiler failed: '+str(log))

def compile(source):
    obj=OUT/(source.stem+('.c.o' if source.suffix=='.c' else '.cpp.o'))
    if obj.exists() and obj.stat().st_mtime>source.stat().st_mtime:
        return obj
    cmd=[EM/'emcc.py',*flags]
    if source.suffix=='.cpp':cmd+=['-std=c++17']
    for include in includes:cmd+=['-I',include]
    cmd+=['-c',source,'-o',obj]
    run(cmd,obj.with_suffix('.log'))
    print('Compiled',source.name,flush=True)
    return obj

if __name__=='__main__':
    # Initialize the Emscripten port cache serially before independent compiles.
    objects=[compile(sources[0])]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        objects+=list(pool.map(compile,sources[1:]))
    extension=ROOT/'browser-runtime/_gdstk.cpython-313-wasm32-emscripten.so'
    run([EM/'em++.py',*flags,'-sSIDE_MODULE=2','-sWASM_BIGINT','-sEXPORTED_FUNCTIONS=["_PyInit__gdstk"]',*objects,'-o',extension],ROOT/'link.log')
    print('Built',extension,extension.stat().st_size,flush=True)
    # A standard wheel layout; all source and license notices are retained.
    wheel=ROOT/'browser-runtime/gdstk-1.0.2-cp313-cp313-pyodide_2025_0_wasm32.whl'
    with zipfile.ZipFile(wheel,'w',zipfile.ZIP_DEFLATED) as z:
        z.write(extension,'gdstk/'+extension.name)
        z.write(ROOT/'gdstk/gdstk/__init__.py','gdstk/__init__.py')
        z.write(ROOT/'gdstk/LICENSE','gdstk-1.0.2.dist-info/licenses/LICENSE')
        z.writestr('gdstk-1.0.2.dist-info/METADATA','Metadata-Version: 2.1\nName: gdstk\nVersion: 1.0.2\nRequires-Dist: numpy\n')
        z.writestr('gdstk-1.0.2.dist-info/WHEEL','Wheel-Version: 1.0\nGenerator: Lam Panel upstream Emscripten build\nRoot-Is-Purelib: false\nTag: cp313-cp313-pyodide_2025_0_wasm32\n')
        z.writestr('gdstk-1.0.2.dist-info/RECORD','')
    print('Wheel',wheel,hashlib.sha256(wheel.read_bytes()).hexdigest(),flush=True)
