'use strict';
const frame=document.querySelector('iframe'),back=document.getElementById('back-hub');
const labels={en:['← Tool Center','Panel Lite Studio V5 Workspace'],ja:['← ツール一覧','Panel Lite Studio V5 ワークスペース'],zh:['← 工具中心','Panel Lite Studio V5 工作区']};
function syncLanguage(){try{const code=frame.contentDocument.getElementById('studioLanguage')?.value||'en',text=labels[code]||labels.en;document.documentElement.lang=code==='zh'?'zh-CN':code;back.textContent=text[0];frame.title=text[1]}catch{}}
frame.addEventListener('load',()=>{try{frame.contentDocument.addEventListener('studio:language-text-updated',syncLanguage);syncLanguage()}catch{}});
