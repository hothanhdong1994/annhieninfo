import {LunarUtil}from'lunar-typescript';
import {writeFileSync}from'node:fs';
const map={'金':'Kim','木':'Mộc','水':'Thủy','火':'Hỏa','土':'Thổ'};
const values=LunarUtil.JIA_ZI.map(name=>({sourceName:LunarUtil.NAYIN[name],element:map[LunarUtil.NAYIN[name].slice(-1)]}));
if(values.length!==60||values.some(v=>!v.element))throw Error('Incomplete nạp âm table');
writeFileSync('src/data/year-elements.json',JSON.stringify({source:'lunar-typescript 1.8.7 · LunarUtil.JIA_ZI / NAYIN',sourceUrl:'https://github.com/6tail/lunar-typescript',license:'MIT',licenseUrl:'/licenses/lunar-typescript.txt',cycleStartsAt:1984,values},null,2));
