# Lam Panel GDS Viewer — Browser Edition

## 中文

右上角可切换中文、日本語和English。导入GDSII文件或加载示例，选择Cell、图层及二维／三维模式；可进行两点测距并导入或导出层叠配置。

切换语言会保留版图、图层显隐／颜色／透明度、测距点、二维视角及三维相机。文件名、Cell名和版图文字保持原文。

解析在浏览器WebAssembly Worker内完成，无需安装Python，版图不上传到远程解析服务。第一次使用需下载本网站提供的运行时文件。

大型版图使用共享轮廓绘制；放大后显示原始轮廓。大型版图的并集面积明确显示未计算。超出三维预算时退回二维，可选择较小Cell。下载页的离线包版本为2026.12.08-rc2，与在线界面更新独立发布。

## 日本語

右上で中国語・日本語・英語を切り替えられます。GDSIIを読み込むかサンプルを開き、セル、レイヤー、2D／3Dを選択してください。2点間測定と積層設定の入出力を利用できます。

言語を切り替えてもレイアウト、レイヤーの表示／色／不透明度、測定点、2D視点、3Dカメラを保持します。ファイル名、セル名、レイアウトの文字は原文のままです。

解析はブラウザー内のWebAssembly Workerで行います。Pythonのインストールは不要で、レイアウトを外部の解析サービスに送信しません。初回は本サイトから実行環境を読み込みます。

大規模レイアウトは輪郭を共有して描画し、拡大すると元の輪郭を表示します。大規模レイアウトの和集合面積は未計算と明示します。3Dの上限を超えると2Dに戻るため、小さいセルを選択してください。ダウンロード可能なオフライン版は2026.12.08-rc2で、オンライン画面とは別途更新されます。

## English

Use the top-right selector for Chinese, Japanese or English. Import GDSII or load the demo, then choose a cell, layers and 2D/3D mode. Two-point measurement and layer-stack import/export are available.

Language switching preserves the layout, layer visibility/colors/opacity, measurement points, 2D view and 3D camera. File names, cell names and layout labels retain their original text.

Parsing runs inside a browser WebAssembly worker. No Python installation is required, and layout files are not uploaded to a remote parsing service. The first use downloads runtime files from this site.

Large layouts share contour geometry; zooming reveals the original outlines. Their union area is explicitly marked as not computed. Exceeding the 3D budget returns to 2D; choose a smaller cell. The downloadable offline package is version 2026.12.08-rc2 and is released separately from online interface updates.


## 2026-12-11 compatibility update

The local worker now identifies GDSII/OASIS by file signature and accepts gzip with a bounded local decompression step. ENDLIB zero padding is accepted; nonzero trailing bytes remain an error. The default cell skips empty top cells when another drawable top exists. Current-cell limits do not reject unrelated cells. Empty geometry and rendering failures have explicit status messages; parser errors include the stage, timing and original cause. NODE/TEXTNODE and absolute STRANS remain explicitly unsupported. Existing offline runtime assets, geometry analysis and resource limits are retained. Full original coupon, minimum fixtures, KLayout comparison and Canvas interaction evidence are in the source project's `validation/import-compat/` directory.
