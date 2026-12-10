/* Interface text only. Locale never enters the image-processing parameters. */
'use strict';
const PanelI18n=(()=>{
  const languages=Object.freeze({'zh-CN':0,ja:1,en:2});
  const catalog={
    pageTitle:['Panel Lite Image Preprocessor V2.2 · 网页版','Panel Lite Image Preprocessor V2.2 · ブラウザー版','Panel Lite Image Preprocessor V2.2 · Web Edition'],
    subtitle:['图像预处理 V2.2 · 网页版','画像前処理 V2.2 · ブラウザー版','Image Preprocessor V2.2 · Web Edition'],
    health:['V2.2 · 本机浏览器处理 · 图片不上传','V2.2 · ブラウザー内で処理 · 画像は送信されません','V2.2 · Processed on your device · No image uploads'],
    language:['界面语言','表示言語','Interface language'],
    toolCenter:['← 工具中心','← ツール一覧','← Tool Center'],
    import:['导入图片','画像を読み込む','Import Image'],
    reselect:['重新选四角','四隅を選び直す','Reselect Corners'],
    resetRoi:['整图ROI','画像全体のROI','Full Image ROI'],
    roiHint:['在原图视图拖动四角。顺序为左上、右上、右下、左下。滚轮缩放，拖动画面平移。','原画像の四隅をドラッグします。順序は左上、右上、右下、左下です。ホイールで拡大・縮小し、画面をドラッグして移動します。','Drag the four corners in Original view: top left, top right, bottom right, bottom left. Scroll to zoom; drag the image to pan.'],
    processingMode:['预处理模式','前処理モード','Preprocessing Mode'],
    geometryMode:['几何保持／相位归一化','幾何保持／位相正規化','Geometry-Preserving / Phase Normalization'],
    modeHint:['共享百分位与MAD标准，多尺度结构保持。相位模式采用DoG、LoG与梯度一致性。','共通のパーセンタイルとMAD基準で多尺度の構造を保持します。位相モードにはDoG、LoG、勾配の整合性を使用します。','Shared percentile and MAD references preserve structure across scales. Phase mode uses DoG, LoG and gradient consistency.'],
    tileSize:['切片大小','タイルサイズ','Tile Size'],
    overlap:['重叠比例','重なり率','Overlap'],
    step:['切片步长 {step} px · 处理比例 1.0','タイル間隔 {step} px · 処理倍率 1.0','Tile Step {step} px · Processing Scale 1.0'],
    backgroundRadius:['背景半径','背景推定半径','Background Radius'],
    auto:['自动','自動','Auto'],
    radiusHint:['0为自动，手动值单位为矫正后像素。自动背景尺度约为纹理周期的6倍。','0は自動設定です。手動値の単位は補正後のピクセルです。自動設定では模様の周期の約6倍を使用します。','0 selects automatic estimation. Manual values use rectified pixels. The automatic background scale is about 6 times the pattern pitch.'],
    grayPreservation:['灰度保留','階調の保持','Gray Preservation'],
    structurePreservation:['结构保留','構造の保持','Structure Preservation'],
    reflectionSuppression:['反光抑制','反射の抑制','Reflection Suppression'],
    polarity:['前景模式','対象の明暗','Target Polarity'],
    bright:['亮色目标','明るい対象','Bright Target'],
    dark:['暗色目标','暗い対象','Dark Target'],
    polarityHint:['原照中的亮图案选亮色目标；白底深色图案选暗色目标。','元画像の明るい模様には「明るい対象」、白い背景の暗い模様には「暗い対象」を選びます。','Choose Bright Target for bright patterns in the source; choose Dark Target for dark patterns on a white background.'],
    binarization:['最终二值化','最終二値化','Final Binarization'],
    globalThreshold:['全局阈值','全体しきい値','Global Threshold'],
    adaptiveThreshold:['自适应阈值（完整融合图）','適応しきい値（結合後の画像全体）','Adaptive Threshold (Full Fused Image)'],
    finalThreshold:['最终阈值','最終しきい値','Final Threshold'],
    adaptiveRadius:['自适应半径','適応半径','Adaptive Radius'],
    adaptiveOffset:['自适应偏移','適応オフセット','Adaptive Offset'],
    invert:['反转（最终二值图）','反転（最終二値画像）','Invert (Final Binary)'],
    outputHint:['默认输出连续灰度图。反光只抑制，信息不足保留灰色或原始可见的低对比度。最终阈值只作用于二值图。','既定の出力は連続階調の画像です。反射は抑制のみ行い、情報が不足する部分は灰色または元画像に残る低コントラストで保持します。最終しきい値は二値画像にのみ適用します。','Continuous grayscale is the default. Reflections are suppressed; uncertain regions retain gray or visible low contrast. The final threshold affects only Binary.'],
    process:['处理 · 从原图重建','処理 · 原画像から再構成','Process · Rebuild from Original'],
    imageViews:['图片视图','画像表示','Image Views'],
    original:['原图','原画像','Original'],
    processed:['处理图','処理画像','Processed'],
    binary:['二值图','二値画像','Binary'],
    fit:['适合窗口','画面に合わせる','Fit to Window'],
    canvasLabel:['原图四角ROI与当前最终图片','原画像の四隅ROIと現在の最終画像','Original four-corner ROI and current final image'],
    empty:['导入图片，选择四角ROI','画像を読み込み、四隅ROIを選択','Import an image and select the four-corner ROI'],
    localHint:['直接导入图片 · 全部在本机处理','画像を直接読み込み · すべて端末内で処理','Import directly · Everything runs on your device'],
    export:['输出当前图片','現在の画像を保存','Export Current Image'],
    noImage:['尚未导入图片','画像が読み込まれていません','No image imported'],
    grayscaleInfo:[' · 8-bit灰度',' · 8-bitグレースケール',' · 8-bit grayscale'],
    topLeft:['左上','左上','Top left'],
    topRight:['右上','右上','Top right'],
    bottomRight:['右下','右下','Bottom right'],
    bottomLeft:['左下','左下','Bottom left'],
    welcome:['192像素切片、75%重叠。每次处理从原始导入图片开始，只输出当前最终图片。','192ピクセルのタイル、重なり率75%。毎回、最初に読み込んだ原画像から処理し、現在の最終画像のみを保存します。','192 px tiles, 75% overlap. Each run starts from the original import; only the current final image is exported.'],
    dirty:['参数或ROI已更改，请点击处理生成新的最终图片。','設定またはROIが変更されました。「処理」で最終画像を更新してください。','Parameters or ROI changed. Click Process to generate a new final image.'],
    readFailed:['图片读取失败。','画像の読み込みに失敗しました。','Could not read the image.'],
    decodeFailed:['浏览器无法解码此图片，请使用PNG、JPEG、BMP或WebP。','この画像をブラウザーで開けません。PNG、JPEG、BMP、WebPを使用してください。','The browser cannot decode this image. Use PNG, JPEG, BMP or WebP.'],
    needOriginal:['请先导入原始图片。','先に原画像を読み込んでください。','Import the original image first.'],
    needCorners:['请先选择四个ROI角点。','先にROIの四隅を選択してください。','Select all four ROI corners first.'],
    needProcess:['请先从原图运行处理。','先に原画像から処理を実行してください。','Run Process from the original image first.'],
    processFailed:['图片处理失败。','画像処理に失敗しました。','Image processing failed.'],
    workerFailed:['本机图像线程无法完成处理：{message}','端末内の画像処理スレッドで処理できませんでした：{message}','The local image worker could not complete processing: {message}'],
    encoding:['正在本机编码完整单通道灰度PNG…','端末内で原寸の単チャンネル・グレースケールPNGを作成中…','Encoding the full-size, single-channel grayscale PNG on your device…'],
    progress:['{stage}\n保持原始几何坐标；全部计算仅在本机进行。','{stage}\n元の幾何座標を保持します。計算はすべて端末内で行います。','{stage}\nOriginal geometry is preserved. All computation runs on your device.'],
    invalidQuad:['四边形不能交叉或凹陷，请按四角顺序选择。','四角形が交差または凹形にならないよう、四隅を順番に選択してください。','The quadrilateral must not cross or be concave. Select the corners in order.'],
    imageTooLarge:['图片最多支持3600万像素。','画像は最大3,600万ピクセルまで対応しています。','Images up to 36 million pixels are supported.'],
    imported:['已导入图片。请核对四个角点，点击处理进行透视矫正与灰度重建。','画像を読み込みました。四隅を確認し、「処理」で透視補正と階調の再構成を実行してください。','Image imported. Check the four corners, then click Process for perspective correction and grayscale reconstruction.'],
    selectCorners:['依次点击左上、右上、右下、左下四个角。','左上、右上、右下、左下の順に四隅をクリックしてください。','Click the four corners: top left, top right, bottom right, bottom left.'],
    starting:['从最初导入的原始图片重新开始处理…','最初に読み込んだ原画像から処理を開始…','Starting again from the originally imported image…'],
    complete:['处理完成。当前为完整连续灰度图；图片处理与PNG编码全部在本机完成，图片不上传。','処理が完了しました。現在の表示は画像全体の連続階調です。画像処理とPNG作成は端末内で完了し、画像は送信されません。','Processing complete. The full continuous grayscale image is displayed. Image processing and PNG encoding stay on your device; images are not uploaded.'],
    needImage:['请先导入图片。','先に画像を読み込んでください。','Import an image first.'],
    thresholding:['对完整融合灰度图执行一次最终阈值…','結合後の階調画像全体に最終しきい値を1回適用中…','Applying the final threshold once to the full fused grayscale image…'],
    binaryReady:['完整最终二值图：黑色目标、白色背景、灰色128不确定。','画像全体の最終二値画像：対象は黒、背景は白、不確かな部分は灰色128です。','Full final binary image: black target, white background, gray 128 for uncertainty.'],
    grayReady:['当前为完整连续灰度图。','現在の表示は画像全体の連続階調です。','The full continuous grayscale image is displayed.'],
    needFinal:['请先显示当前最终图片。','先に現在の最終画像を表示してください。','Display the current final image first.'],
    exported:['已输出当前最终图片 preprocessed_current.png。单通道8-bit灰度PNG，保持完整矫正尺寸。','現在の最終画像を preprocessed_current.png として保存しました。単チャンネル8-bitグレースケールPNGで、補正後の原寸を保持します。','Exported the current final image as preprocessed_current.png: single-channel 8-bit grayscale PNG at the full rectified size.'],
    useWebsite:['请打开部署后的网页地址使用。','公開されたウェブページのURLから開いてください。','Open the deployed website URL to use this tool.'],
    stageRectify:['原图透视矫正…','原画像の透視補正中…','Correcting the original image perspective…'],
    stageBackground:['原始光度置信度与连续背景场…','原画像の明暗の信頼度と連続背景場を推定中…','Estimating source confidence and the continuous background field…'],
    stageNormalize:['低频分离、共享百分位与MAD归一化…','低周波を分離し、共通のパーセンタイルとMADで正規化中…','Separating low frequencies and normalizing with shared percentile and MAD references…'],
    stageStructure:['多尺度DoG / LoG / 梯度结构保持…','多尺度DoG・LoG・勾配による構造保持処理中…','Preserving structure with multiscale DoG, LoG and gradients…'],
    stageFuse:['同坐标Gain/Offset校正与Hann重叠融合…','共通座標でゲイン・オフセットを補正し、Hann窓で重複領域を結合中…','Matching gain and offset in the same coordinates and blending Hann overlaps…'],
    stageReconstruct:['完整灰度重建与反光抑制…','画像全体の階調を再構成し、反射を抑制中…','Reconstructing full grayscale and suppressing reflections…'],
    backgroundWarning:['背景半径：{radius} px；局部百分位/MAD窗口半径：{localRadius} px。','背景推定半径：{radius} px、局所パーセンタイル・MAD窓半径：{localRadius} px。','Background radius: {radius} px; local percentile/MAD window radius: {localRadius} px.'],
    reflectionWarning:['反光只抑制；完全过曝或缺失信息保留灰色128。','反射は抑制のみ行います。完全に露出過多または情報が失われた部分は灰色128で保持します。','Reflections are suppressed only. Fully overexposed or missing information stays gray 128.'],
    degenerateCorners:['四角退化，请重新选择。','四隅が重なるか一直線上にあります。選び直してください。','The corners are degenerate. Select them again.'],
    invalidSourceSize:['无效的原始图片尺寸。','原画像のサイズが無効です。','Invalid original image dimensions.'],
    cornersOutside:['四个ROI角点必须在原图内。','ROIの四隅は原画像の内側で指定してください。','All four ROI corners must be inside the original image.'],
    concaveRoi:['ROI不能交叉或凹陷。','ROIが交差または凹形にならないようにしてください。','The ROI must not cross or be concave.'],
    roiTooSmall:['ROI太小。','ROIが小さすぎます。','The ROI is too small.'],
    invalidRectifiedSize:['矫正尺寸超出范围。','補正後のサイズが許容範囲を超えています。','Rectified dimensions are outside the supported range.'],
    invalidTile:['无效的切片大小或重叠比例。','タイルサイズまたは重なり率が無効です。','Invalid Tile Size or Overlap.'],
    invalidParams:['预处理参数超出范围。','前処理の設定値が許容範囲を超えています。','Preprocessing parameters are outside the supported range.'],
    invalidPolarity:['请选择亮色目标或暗色目标。','明るい対象または暗い対象を選択してください。','Select Bright Target or Dark Target.'],
    invalidThreshold:['无效的最终阈值。','最終しきい値が無効です。','Invalid final threshold.'],
    invalidTask:['未知图片处理请求。','画像処理の要求が不明です。','Unknown image-processing request.'],
    invalidPng:['无效的灰度PNG尺寸或像素长度。','グレースケールPNGのサイズまたは画素数が無効です。','Invalid grayscale PNG dimensions or pixel length.']
  };
  for(const entry of Object.values(catalog))Object.freeze(entry);
  Object.freeze(catalog);
  const legacy={
    '原图透视矫正…':'stageRectify','原始光度置信度与连续背景场…':'stageBackground',
    '低频分离、共享百分位与MAD归一化…':'stageNormalize','多尺度DoG / LoG / 梯度结构保持…':'stageStructure',
    '同坐标Gain/Offset校正与Hann重叠融合…':'stageFuse','完整灰度重建与反光抑制…':'stageReconstruct',
    '反光只抑制；完全过曝或缺失信息保留灰色128。':'reflectionWarning',
    '四角退化，请重新选择。':'degenerateCorners','无效的原始图片尺寸。':'invalidSourceSize',
    '四个ROI角点必须在原图内。':'cornersOutside','ROI不能交叉或凹陷。':'concaveRoi','ROI太小。':'roiTooSmall',
    '矫正尺寸超出范围。':'invalidRectifiedSize','无效的Tile Size或Overlap。':'invalidTile',
    '预处理参数超出范围。':'invalidParams','请选择Bright或Dark。':'invalidPolarity','无效的最终阈值。':'invalidThreshold',
    '请先从原始图片运行Process。':'needProcess','未知图片处理请求。':'invalidTask','图片处理失败。':'processFailed',
    '无效的灰度PNG尺寸或像素长度。':'invalidPng'
  };
  const storageKey='panelLite.interfaceLanguage';
  const defaultKey='panelLite.interfaceLanguage.defaultVersion';
  const defaultVersion='english-primary-v1';
  let language='en';
  try{
    if(localStorage.getItem(defaultKey)===defaultVersion){
      const saved=localStorage.getItem(storageKey);
      if(Object.hasOwn(languages,saved))language=saved;
    }else{
      // Apply the new English default once, then respect explicit language choices.
      localStorage.setItem(storageKey,language);
      localStorage.setItem(defaultKey,defaultVersion);
    }
  }catch(_){/* Storage can be disabled. English remains the default; switching still works. */}
  function t(key,params={}){
    const template=catalog[key]?.[languages[language]]??key;
    return template.replace(/\{(\w+)\}/g,(_,name)=>String(params[name]??'{'+name+'}'));
  }
  function runtime(message){
    const text=String(message??'');
    if(Object.hasOwn(legacy,text))return t(legacy[text]);
    const match=text.match(/^Background Radius：(\d+) px；局部百分位\/MAD窗口半径：(\d+) px。$/);
    return match?t('backgroundWarning',{radius:match[1],localRadius:match[2]}):text;
  }
  function setLanguage(value){
    if(!Object.hasOwn(languages,value))return;
    language=value;
    try{localStorage.setItem(storageKey,value);localStorage.setItem(defaultKey,defaultVersion)}catch(_){/* Optional preference only. */}
  }
  return Object.freeze({t,runtime,setLanguage,getLanguage:()=>language,catalog,languages});
})();
