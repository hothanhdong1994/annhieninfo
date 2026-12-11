// Web delivery derivatives only. Original generated artwork is retained intact.
import sharp from 'sharp';
import{copyFile,mkdir,writeFile,readFile}from'node:fs/promises';
import{createHash}from'node:crypto';
import{existsSync}from'node:fs';
const names=[['buddha-reading-v2',320],['approved-header-art',720],['approved-mai-photo',320]];
await mkdir('source-assets/design',{recursive:true});const results=[];
for(const[name,width]of names){
 const original=`source-assets/design/${name}.png`,output=`public/assets/design/${name}.webp`;
 const input=existsSync(original)?original:`public/assets/design/${name}.png`;
 if(input!==original)await copyFile(input,original);await sharp(input).resize({width,withoutEnlargement:true}).webp({quality:86,alphaQuality:95}).toFile(output);
 const a=await readFile(original),b=await readFile(output);results.push({original,output,originalSha256:createHash('sha256').update(a).digest('hex'),originalBytes:a.length,outputBytes:b.length,change:'Resolution/encoding for web delivery; composition and artwork unchanged.'});
}
await writeFile('source-assets/design/web-derivatives.json',JSON.stringify(results,null,2));console.log(results);
