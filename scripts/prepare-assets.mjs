import sharp from 'sharp';
import { mkdir, copyFile } from 'node:fs/promises';
import path from 'node:path';
const source=process.argv[2];
if(!source) throw new Error('Pass the original logo image path.');
await mkdir('public/brand',{recursive:true});
await copyFile(source,'public/brand/original-logo.jpg');
await sharp(source).webp({quality:88}).toFile('public/brand/logo.webp');
// Pixel crop of the supplied artwork, never a redrawn mark.
const mark=await sharp(source).extract({left:578,top:164,width:250,height:298}).toBuffer();
await sharp(mark).resize(500,596).webp({quality:95}).toFile('public/brand/monogram.webp');
await sharp(mark).resize(64,64,{fit:'contain',background:'#090c0c'}).png().toFile('public/brand/favicon.png');
await sharp(mark).resize(180,180,{fit:'contain',background:'#090c0c'}).png().toFile('public/brand/apple-touch-icon.png');
console.log('Original logo preserved; optimized assets created.');
