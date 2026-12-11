import {loadData,updateData} from '../lib/store';
export function setupSutraReader(){
 const reader=document.querySelector<HTMLElement>('[data-sutra-reading]');
 const slider=document.querySelector<HTMLInputElement>('#verified-reader-size');if(!reader||!slider)return;
 const id=`sutra-${reader.dataset.sutraReading}`;
 slider.value=String(loadData().readerSize);
 const resize=()=>reader.style.setProperty('--reading-size',`${Number(slider.value)/16}rem`);
 slider.addEventListener('input',resize);slider.addEventListener('change',()=>{try{updateData(d=>d.readerSize=Number(slider.value));}catch{/* Reading still works without storage. */}});resize();slider.disabled=false;
 try{updateData(d=>d.lastChapter=id);}catch{/* Resume is optional. */}
 void document.fonts.ready.then(()=>{if(location.hash)return;try{const y=Number(localStorage.getItem(`anNhien.offset.${id}`));if(y>0&&Number.isFinite(y))window.scrollTo(0,Math.min(y,document.documentElement.scrollHeight-innerHeight));}catch{/* Optional. */}});
 window.addEventListener('pagehide',()=>{try{localStorage.setItem(`anNhien.offset.${id}`,String(scrollY));}catch{/* Optional. */}});
}
