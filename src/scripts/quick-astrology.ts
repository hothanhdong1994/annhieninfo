import {yearOverview}from'../lib/year-overview';
export function setupQuickAstrology(){
 const form=document.querySelector<HTMLFormElement>('#quick-astrology-form');if(!form)return;
 const year=document.querySelector<HTMLInputElement>('#quick-birth-year')!,gender=document.querySelector<HTMLSelectElement>('#quick-gender')!,output=document.querySelector<HTMLElement>('#quick-astrology-result')!,status=document.querySelector<HTMLElement>('#quick-astrology-status')!;
 const text=(tag:string,value:string,cls='')=>{const n=document.createElement(tag);n.textContent=value;n.className=cls;return n;};
 form.addEventListener('submit',event=>{
  event.preventDefault();output.replaceChildren();output.hidden=true;
  try{
   const info=yearOverview(year.value,gender.value);
   const header=document.createElement('div');header.className='quick-reading-heading';header.append(text('span','Tổng quan theo năm sinh','badge'),text('h2',`${info.canChi} · Tuổi ${info.branch}`),text('p',`Tra theo năm ${info.year}${info.genderLabel?' · '+info.genderLabel:''}. Chưa dùng ngày, tháng hoặc giờ sinh.`,'source-note'));output.append(header);
   const grid=document.createElement('dl');grid.className='quick-year-grid';
   for(const [label,value]of[['Con giáp',info.animal],['Can chi',info.canChi],['Ngũ hành nạp âm',info.element],['Tuổi mụ theo năm',info.lunarAge?`${info.lunarAge} (năm âm ${info.currentLunarYear})`:'Chưa bắt đầu năm âm tương ứng'],['Âm dương năm sinh',info.polarity],...(info.direction?[['Quy ước chiều an đại hạn',info.direction]]:[])]){const cell=document.createElement('div');cell.append(text('dt',label),text('dd',value));grid.append(cell);}output.append(grid);
   const relations=document.createElement('section');relations.className='quick-year-relations';relations.append(text('h3','Các nhóm tuổi theo quan niệm truyền thống'),text('p',`Tam hợp: ${info.triad.join(' – ')}. Lục hợp: ${info.branch} – ${info.pair}. Đối xung: ${info.branch} – ${info.opposite}.`),text('p','Đây là phân nhóm dân gian, chưa phải đánh giá mức độ phù hợp của hai người.','source-note'));
   if(info.sameBranchYears.length)relations.append(text('p',`Một số năm cùng con giáp: ${info.sameBranchYears.join(', ')}.`,'source-note'));output.append(relations);
   output.append(text('p','Nếu sinh trước Tết âm lịch, tuổi âm có thể thuộc năm trước. Có ngày sinh đầy đủ sẽ xác định đúng mốc đổi năm.','quick-year-note'));
   const row=document.createElement('div');row.className='row';const detailed=document.createElement('a');detailed.href='#la-so';detailed.className='button';detailed.textContent='Thêm ngày giờ để xem kỹ hơn';const birthday=document.createElement('a');birthday.href='/tuoi-con-giap/';birthday.className='button-secondary';birthday.textContent='Tra đúng tuổi theo ngày sinh';row.append(detailed,birthday);output.append(row);
   status.textContent='Đã tra thông tin chung theo năm. Chưa lập lá số 12 cung hoặc luận đoán cá nhân.';output.hidden=false;
  }catch(error){status.textContent=error instanceof Error?error.message:'Chưa tra được năm sinh này.';}
 });
 const submit=form.querySelector<HTMLButtonElement>('button[type="submit"]');if(submit)submit.disabled=false;
 status.textContent='Thông tin tra nhanh chỉ dùng trên trang này, không lưu vào hồ sơ.';
}
