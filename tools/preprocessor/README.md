---
title: Panel Lite Image Preprocessor
emoji: 🖼️
colorFrom: green
colorTo: gray
sdk: static
app_file: index.html
pinned: false
---

# Panel Lite Image Preprocessor — 静态网页版

图片预处理工具。访问者无需安装Python、EXE或第三方包。
原图解码、四角ROI、透视矫正、局部归一化、重叠融合和单通道8-bit PNG输出均在访问者浏览器内完成。

## 使用

导入自己的PNG/JPEG/BMP/WebP，按左上、右上、右下、左下选择四角ROI。
默认192px Tile、75%重叠。亮目标选Bright，白底深色目标选Dark。
Process始终从最初导入图片重新开始。Processed为默认连续灰度图，Binary为最终全图阈值的可选视图。
“输出当前图片”仅保存当前最终结果为`preprocessed_current.png`，保持完整矫正尺寸。

右上角语言列表可即时切换中文、日本語、English。按钮、参数、ROI角点、进度和错误提示同步切换。
语言切换保留原图、ROI、参数和已处理结果，不触发重新处理；浏览器会记住语言选择。
语言表包含在本地`i18n.js`中，不使用在线翻译服务。

数值内核与标准库分享版相同。部署改动仅涉及相对路径和浏览器PNG编码。
Phase模式使用多尺度DoG/LoG/梯度替代方案，不是完整Fourier相位一致性实现。
无法恢复的过曝或反光保留灰色或低对比度，不生成虚假图案。
不包含孔数、面积、Flow、Jet/Drain、连通域、热力图、CSV或JSON分析输出。

## 数据处理

没有图片上传接口、后端处理服务、第三方脚本或遥测。
原始图片和处理后的像素不会发送到托管平台；保存由浏览器本地下载完成。
页面使用`connect-src 'none'`内容安全策略阻止应用发出网络连接请求。
托管平台仍负责提供HTML/JavaScript文件，并按其政策处理正常网页访问记录。
发布目录不包含用户样品照片、历史处理结果、测试资料或任何凭据。

## GitHub Pages

将本目录中的发布文件放在单独仓库的根目录，保留`.nojekyll`。
仓库Settings → Pages → Deploy from a branch → main → / (root)。
使用项目子路径也能工作，例如`https://OWNER.github.io/REPO/`。
GitHub Free的Pages源仓库需要公开。源码公开范围及授权由仓库所有者决定。

## Hugging Face Static Space

创建Static类型Space，上传本目录发布文件，保留此README顶部的`sdk: static`。
不需要Docker、Gradio、付费计算实例或构建步骤。

## 本地验证

可使用任意静态HTTP服务预览，例如Python标准库的`python -m http.server 8000`。
不要使用`file://`直接打开进行Worker测试。部署后访问HTTPS网址即可。

## 官方说明

- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [Hugging Face Static HTML Spaces](https://huggingface.co/docs/hub/main/en/spaces-sdks-static)
- [浏览器CompressionStream](https://developer.mozilla.org/en-US/docs/Web/API/CompressionStream)
