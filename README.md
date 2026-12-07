# Panel Lite Tools · Lam Panel

2026.12.08-rc2。工具中心：https://yuyuehai.github.io/panel-lite-image-preprocessor/

| 工具 | 在线入口 | 功能与运行方式 |
|---|---|---|
| Image Preprocessor V2.2 | [打开](https://yuyuehai.github.io/panel-lite-image-preprocessor/tools/preprocessor/) | 浏览器内四角 ROI、透视校正、预处理、结果切换、完整尺寸 8-bit PNG 导出 |
| Panel Lite Studio V5 InteractionFixed | [打开](https://yuyuehai.github.io/panel-lite-image-preprocessor/tools/studio-v5/) | 原版完整分析工作区、画布、项目导入与导出；原始 HTML 字节未修改 |
| Lam Panel GDS Viewer 浏览器版 | [打开](https://yuyuehai.github.io/panel-lite-image-preprocessor/tools/gds-viewer/) | Worker 中运行原版 gdstk Python 扩展与原解析模块；二维版图/测距、Cell/图层、三维层叠和配置导出 |

三个在线工具均无需访问者安装 Python、登录 GitHub 或启动本地计算服务。所有运行资源同站点托管，无外部 CDN、遥测或文件上传接口。初次 GDS 使用需加载约 17 MB 的运行资源；版图字节只进入本机 Worker 内存。

## 下载与本地启动

[rc2 Release](https://github.com/yuyuehai/panel-lite-image-preprocessor/releases/tag/v2026.12.08-rc2)：

- [Panel_Lite_Image_Preprocessor.zip](https://github.com/yuyuehai/panel-lite-image-preprocessor/releases/download/v2026.12.08-rc2/Panel_Lite_Image_Preprocessor.zip)
- [Panel_Lite_Studio_V5.zip](https://github.com/yuyuehai/panel-lite-image-preprocessor/releases/download/v2026.12.08-rc2/Panel_Lite_Studio_V5.zip)
- [Lam_Panel_GDS_Viewer.zip](https://github.com/yuyuehai/panel-lite-image-preprocessor/releases/download/v2026.12.08-rc2/Lam_Panel_GDS_Viewer.zip)
- [Panel_Lite_Tools_Offline.zip](https://github.com/yuyuehai/panel-lite-image-preprocessor/releases/download/v2026.12.08-rc2/Panel_Lite_Tools_Offline.zip)

先解压到可写目录，不要在 ZIP 内运行。路径可含中文、空格、括号。

- **预处理器 / Studio 独立包**：预装 Python，运行 `START.bat`。预处理器 Worker 需要 HTTP，不要双击 index.html。
- **GDS / 合集默认稳定本地模式**：Windows x64 + Python 3.14 x64。先运行 `SETUP_GDS.bat`，再运行 `START.bat`。包内 Windows wheel 支持 `--no-index` 离线安装；Python 本身不随包提供。
- **GDS / 合集浏览器模式**：运行 `START_BROWSER.bat`，Python 标准库仅托管静态文件。解析使用浏览器 WASM Worker，没有本地计算 API，不需安装 GDS Python 依赖。仍需预装 Python 来启动静态文件服务；不是免安装 EXE。
- 服务只监听 `127.0.0.1:8765`、限定在解压目录，Ctrl+C 停止。端口冲突可用 `python server.py 8766`；浏览器模式先设置 `PANEL_BROWSER_ONLY=1`。
- 稳定 Python 模式将成功导入的 GDS 保存在 `runtime/gds-viewer/storage`，停服后可清理。浏览器模式仅在内存保留当前成功文件，刷新即清除。
- 独立包仅显示包内工具，合集包含三个工具；都不递归包含 downloads。当前仅在 Windows x64 / Chrome 实机验证。

## GDS 解析范围和版本

保留原 GDSII 单位换算、layer/datatype、label/texttype、Cell 层级、SREF/AREF、镜像/旋转/缩放、Path、多边形和孔洞、缩放/平移/测距、三维层叠配置及其导入/导出。

保留 25 MB、100,000 展开元素、1,000,000 顶点、64 层引用、20 秒解析限制。循环/缺失引用、非法记录、STRANS 绝对角度/倍率仍明确拒绝；NODE/BOX 等仍返回原版警告。不宣称 OASIS 支持，不将 Label 字体或层叠示意当成物理求解。

浏览器运行时：CPython 3.13.2、gdstk 1.0.2、NumPy 2.2.5、Shapely 2.0.7 / GEOS 3.12.1，Pyodide ABI 2025_0。资源来自 Pyodide 0.28.2 官方发行文件，其 lock 的版本字段报告 0.28.0.dev0，BUILD-MANIFEST 如实记录；ABI 和实际加载已验证。

稳定本地基准：CPython 3.14.5、gdstk 1.0.2、NumPy 2.5.5、Shapely 2.2.0 / GEOS 3.14.1。两版 parser.py 完全一致。完整 gdstk 包装层和 C++ 源码来自上游 v1.0.2，用官方 Emscripten 4.0.9 编译，没有替代 GDS 解析器。

23 个合成输入的全部字段、几何坐标和面积对照通过，数值差异不超过 1e-12，未放宽原断言。涵盖单位、层级/阵列/变换、Path、孔洞与并集、非法拓扑修复及错误输入。原有 16 项 GDS 浏览器检查通过；另验证导入失败后的旧文件恢复、大小/扩展名检查和 1,800 多边形处理时主线程响应。版本不同，不对所有未经测试版图作数值等价保证。

## 保留与验证

预处理器四个 JS 文件与 a81b5528381bc28c670ff604344b287ae93fdd18 一致。Studio 原 HTML 逐字节保留，使用独立导航外壳；交互修复回归 17/17 通过。没有新增 ImageJ 移植或修改 Flow/ImageJ 计算。

源码验证证据在 validation；REPORT.md 保留原 rc1 记录，浏览器版见 REPORT_RC2.md。下载清单是 downloads/manifest.json；浏览器构建版本/校验见 tools/gds-viewer/BUILD-MANIFEST.json。

## 更新、打包与部署

1. 新增工具主要添加 tools/<id>/、tools-config.js 条目和返回 ../../ 导航；独立包再扩展 scripts/package.py 的 TOOLS 映射。
2. `python scripts/package.py` 白名单生成同版本四包及 SHA-256，排除 storage、缓存、凭据、测试数据和 downloads；相同输入可重复生成相同 ZIP。
3. `python scripts/site.py` 整理 dist/site，仅含网页程序和浏览器必要资源。四包走公开 Release，不把 Windows wheel / ZIP 加入 Pages Git 历史。
4. 将四包上传对应 Release，提交 dist/site 文件；保留旧版 Release 以便回退。
5. Actions → **Deploy Panel Lite Tools → Run workflow → main** 发布；Pages Source 为 GitHub Actions。工作流采用 GitHub 官方静态 actions 并使用程序文件白名单，没有关闭保护规则或 HTTPS。
6. 检查工作流、线上 VERSION.json、三个实际流程和四个匿名 ZIP 下载/哈希，不能只验证提交成功。

远端通过 Chrome 的 yuyuehai 会话网页提交，与本地开发提交属于不同历史；实际 SHA 见验证报告。第三方许可证在 THIRD-PARTY.md、vendor 和各 wheel 内，均保留。
