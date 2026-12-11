import {stems,branches,animals,mod,solarToLunar,todayVietnam}from'./calendar';
import elements from '../data/year-elements.json';
export function yearOverview(raw:unknown,gender:unknown='',today=todayVietnam()){
 const text=String(raw??'');const year=Number(text);
 if(!/^\d{4}$/.test(text)||!Number.isInteger(year)||year<1900||year>Number(today.slice(0,4)))throw Error('Nhập năm sinh từ 1900 đến năm hiện tại.');
 if(!['','male','female'].includes(String(gender)))throw Error('Giới tính không hợp lệ.');
 const stemIndex=mod(year-4,10),branchIndex=mod(year-4,12),element=elements.values[mod(year-elements.cycleStartsAt,60)].element;
 const currentLunar=solarToLunar(today);const age=currentLunar?currentLunar.lunarYear-year+1:null;
 const yang=stemIndex%2===0;
 return {year,canChi:`${stems[stemIndex]} ${branches[branchIndex]}`,stem:stems[stemIndex],branch:branches[branchIndex],animal:animals[branchIndex],element,polarity:yang?'Dương':'Âm',lunarAge:age&&age>0?age:null,currentLunarYear:currentLunar?.lunarYear,triad:[branchIndex,(branchIndex+4)%12,(branchIndex+8)%12].map(i=>branches[i]),pair:branches[mod(1-branchIndex,12)],opposite:branches[(branchIndex+6)%12],sameBranchYears:[year-24,year-12,year+12,year+24].filter(y=>y>=1900&&y<=Number(today.slice(0,4))),genderLabel:gender?`${yang?'Dương':'Âm'} ${gender==='male'?'nam':'nữ'}`:'',direction:gender?((yang&&gender==='male')||(!yang&&gender==='female')?'Thuận':'Nghịch'):''};
}
