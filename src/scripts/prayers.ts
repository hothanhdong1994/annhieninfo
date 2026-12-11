const fold=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().trim();
export function setupPrayers(){
 const input=document.querySelector<HTMLInputElement>('#prayer-search');if(!input)return;
 const buttons=[...document.querySelectorAll<HTMLButtonElement>('[data-prayer-group]')];
 const rows=[...document.querySelectorAll<HTMLElement>('[data-prayer-entry]')];
 let group='Tất cả';
 const filter=()=>{
  const tokens=fold(input.value).split(/\s+/).filter(Boolean);let count=0;
  for(const row of rows){row.hidden=!((group==='Tất cả'||row.dataset.group===group)&&tokens.every(t=>fold(row.dataset.search||'').includes(t)));if(!row.hidden)count++;}
  document.querySelectorAll<HTMLElement>('[data-prayer-section]').forEach(section=>section.hidden=![...section.querySelectorAll<HTMLElement>('[data-prayer-entry]')].some(row=>!row.hidden));
  buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.prayerGroup===group)));
  document.querySelector('#prayer-results-status')!.textContent=`${count} bài phù hợp · Lời khấn tham khảo do An Nhiên biên soạn`;
  (document.querySelector('#prayer-empty') as HTMLElement).hidden=count>0;
 };
 input.addEventListener('input',filter);
 buttons.forEach(button=>button.addEventListener('click',()=>{group=button.dataset.prayerGroup!;filter();}));
 document.querySelector('#prayer-clear')?.addEventListener('click',()=>{group='Tất cả';input.value='';filter();input.focus();});
 filter();
 input.disabled=false;buttons.forEach(button=>button.disabled=false);
}
