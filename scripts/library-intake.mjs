// Local operator preflight and private quarantine import.
import { createHash } from "node:crypto";
import { open, lstat, realpath, mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { constants } from "node:fs";
import { resolve, relative, sep, extname, isAbsolute } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { TextDecoder } from "node:util";
export const formats=["guide","audio","video","slides","concept-map","visual-summary","recall","practice"];
const subjects=["pathophysiology","pharmacology","geriatric-primary-care"];
export const extensions={guide:[".md",".txt",".pdf"],audio:[".mp3",".wav",".m4a"],video:[".mp4",".webm"],slides:[".pdf",".pptx"],"concept-map":[".png",".jpg",".jpeg",".pdf"],"visual-summary":[".png",".jpg",".jpeg",".pdf"],recall:[".json"],practice:[".json"]};
const id=x=>typeof x==="string"&&/^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/.test(x);
const digest=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
const version=x=>typeof x==="string"&&/^[0-9]+\.[0-9]+\.[0-9]+$/.test(x)&&x.length<=40;
const str=(x,max)=>typeof x==="string"&&x.trim().length>0&&x.length<=max;
const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const safePath=p=>typeof p==="string"&&p.length<=240&&!isAbsolute(p)&&!p.includes("\\")&&p.split("/").every(x=>id(x)&&x!=="."&&x!=="..");
const utf8=new TextDecoder("utf-8",{fatal:true});
const MAX_MANIFEST=2*1024*1024,MAX_TEXT=8*1024*1024,MAX_FILE=512*1024*1024,MAX_BATCH=10*1024*1024*1024;
function fail(code){throw new Error(code)}
async function safeOpen(root,p){
 if(!safePath(p))fail("unsafe_path");
 let current=root;
 for(const segment of p.split("/")){
   current=resolve(current,segment);
   const stat=await lstat(current);
   if(stat.isSymbolicLink())fail("symlink_rejected");
 }
 const actual=await realpath(current), rel=relative(root,actual);
 if(!rel||rel.startsWith(".."+sep)||rel===".."||isAbsolute(rel))fail("unsafe_path");
 const h=await open(actual,constants.O_RDONLY|constants.O_NOFOLLOW);
 try{const st=await h.stat();if(!st.isFile())fail("not_regular_file");return {h,st}}catch(e){await h.close();throw e}
}
async function readManifest(root){
 const {h,st}=await safeOpen(root,"manifest.json");
 try{if(st.size<2||st.size>MAX_MANIFEST)fail("manifest_size");const bytes=await h.readFile();if(bytes.length>MAX_MANIFEST)fail("manifest_size");return JSON.parse(utf8.decode(bytes))}finally{await h.close()}
}
function shape(r){
 if(!obj(r)||!id(r.id)||!version(r.version)||!subjects.includes(r.subject)||!formats.includes(r.format)||!safePath(r.path)||!digest(r.sha256)||!str(r.sourceRef,500)||!["owned_original","permission_confirmed","open_licensed","unverified","link_only"].includes(r.rightsStatus))return false;
 // An explicit null records a classification pending review. Missing or malformed fields still fail.
 if((r.objectiveId!==null&&!id(r.objectiveId))||![null,"undergraduate","graduate"].includes(r.level))return false;
 return !("approved" in r)&&!("status" in r)&&!("released" in r);
}
function envelope(ext,head,text,format){
 const ascii=(start,len)=>head.subarray(start,start+len).toString("ascii");
 if(ext===".pdf")return ascii(0,5)==="%PDF-";
 if(ext===".png")return head.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
 if([".jpg",".jpeg"].includes(ext))return head[0]===255&&head[1]===216&&head[2]===255;
 if(ext===".mp4"||ext===".m4a")return ascii(4,4)==="ftyp";
 if(ext===".webm")return head.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3]));
 if(ext===".wav")return ascii(0,4)==="RIFF"&&ascii(8,4)==="WAVE";
 if(ext===".mp3")return ascii(0,3)==="ID3"||(head[0]===255&&(head[1]&224)===224);
 if(ext===".pptx")return ascii(0,2)==="PK"&&head[2]===3&&head[3]===4;
 if(ext===".md"||ext===".txt")return !!text?.trim()&&!text.includes("\0");
 if(ext===".json"){
   let data;try{data=JSON.parse(text)}catch{return false}
   if(!Array.isArray(data)||!data.length||data.length>10000||new Set(data.map(x=>x?.id)).size!==data.length)return false;
   if(format==="recall")return data.every(x=>obj(x)&&id(x.id)&&str(x.front,10000)&&str(x.back,30000));
   return data.every(x=>obj(x)&&id(x.id)&&str(x.stem,30000)&&Array.isArray(x.options)&&x.options.length>=2&&x.options.length<=12&&x.options.every(o=>obj(o)&&id(o.id)&&str(o.text,10000)&&str(o.rationale,30000))&&new Set(x.options.map(o=>o.id)).size===x.options.length&&Array.isArray(x.correct)&&x.correct.length>0&&new Set(x.correct).size===x.correct.length&&x.correct.every(c=>x.options.some(o=>o.id===c)));
 }
 return false;
}
async function inspect(root,r,remaining,destination,ext=extname(r.path).toLowerCase()){
 if(!extensions[r.format].includes(ext))fail("unsupported_extension");
 const {h,st}=await safeOpen(root,r.path);
 try{
   const textual=[".md",".txt",".json"].includes(ext);
   if(st.size<1||st.size>MAX_FILE||st.size>remaining||(textual&&st.size>MAX_TEXT))fail("file_size_limit");
   const hash=createHash("sha256"), head=Buffer.alloc(16), chunks=[];
   const buf=Buffer.alloc(65536);let total=0;
   while(true){
     const {bytesRead:n}=await h.read(buf,0,buf.length,null);if(!n)break;
     if(total<16)buf.copy(head,total,0,Math.min(n,16-total));
     total+=n;if(total>st.size||total>remaining)fail("file_changed");
     const piece=buf.subarray(0,n);hash.update(piece);if(textual)chunks.push(Buffer.from(piece));
     if(destination) {
       for(let offset=0;offset<n;){
         const {bytesWritten}=await destination.write(piece,offset,n-offset);
         if(!bytesWritten)fail("quarantine_write_failed");
         offset+=bytesWritten;
       }
     }
   }
   const after=await h.stat();if(total!==st.size||after.size!==st.size||after.mtimeMs!==st.mtimeMs)fail("file_changed");
   const sha=hash.digest("hex");if(sha!==r.sha256)fail("digest_mismatch");
   let t;try{t=textual?utf8.decode(Buffer.concat(chunks)):undefined}catch{fail("invalid_utf8")}
   if(!envelope(ext,head,t,r.format))fail("format_envelope_invalid");
   return {bytes:total,sha256:sha};
 }finally{await h.close()}
}
async function processLibrary(directory, stage){
 const report={schemaVersion:1,mode:stage?"local-quarantine":"local-preflight",publishAllowed:false,libraryId:null,resources:[],counts:Object.fromEntries(formats.map(f=>[f,0])),errors:[]};
 let root,m;
 try{const st=await lstat(resolve(directory));if(!st.isDirectory()||st.isSymbolicLink())fail("unsafe_root");root=await realpath(directory);m=await readManifest(root)}catch{report.errors.push("manifest_unreadable_or_unsafe");return report}
 if(!obj(m)||m.schemaVersion!==1||!id(m.libraryId)||!Array.isArray(m.resources)||m.resources.length<1||m.resources.length>2000){report.errors.push("invalid_manifest");return report}
 report.libraryId=m.libraryId;
 const seen=new Map(),paths=new Map();
 for(const r of m.resources){if(obj(r)&&id(r.id)){seen.set(r.id,(seen.get(r.id)||0)+1)}if(obj(r)&&safePath(r.path)){paths.set(r.path,(paths.get(r.path)||0)+1)}}
 let bytes=0;
 for(let i=0;i<m.resources.length;i++){
   const r=m.resources[i], record={index:i,id:obj(r)&&id(r.id)?r.id:null,status:"blocked",publishAllowed:false};
   try{
     if(!shape(r))fail("invalid_resource_metadata");
     if(seen.get(r.id)!==1||paths.get(r.path)!==1)fail("duplicate_identity_or_path");
     const actual=stage
       ? await stage(root,m.libraryId,r,MAX_BATCH-bytes)
       : await inspect(root,r,MAX_BATCH-bytes);
     bytes+=actual.bytes;
     Object.assign(record,actual,{format:r.format,subject:r.subject,level:r.level,objectiveId:r.objectiveId,version:r.version,status:"pending_review",rightsStatus:r.rightsStatus});
     report.counts[r.format]++;
   }catch(e){const allowed=["unsafe_path","symlink_rejected","not_regular_file","unsupported_extension","file_size_limit","file_changed","digest_mismatch","invalid_utf8","format_envelope_invalid","invalid_resource_metadata","duplicate_identity_or_path","version_conflict","quarantine_write_failed"];record.reason=allowed.includes(e.message)?e.message:"file_unreadable"}
   report.resources.push(record);
 }
 report.totalVerifiedBytes=bytes;report.missingFormats=formats.filter(f=>!report.counts[f]);
 report.preflightPassed=report.errors.length===0&&report.resources.every(r=>r.status==="pending_review");
 return report;
}
export function preflight(directory) {
 return processLibrary(directory);
}

async function privateDirectory(path) {
 const stat=await lstat(path);
 if(!stat.isDirectory()||stat.isSymbolicLink()||(stat.mode&0o077)!==0)fail("unsafe_quarantine_directory");
}

async function syncDirectory(path) {
 const handle=await open(path,constants.O_RDONLY|constants.O_DIRECTORY|constants.O_NOFOLLOW);
 try{await handle.sync()}finally{await handle.close()}
}

async function stageAsset(store,root,libraryId,resource,remaining) {
 const parent=resolve(store,`library-${libraryId}`,`asset-${resource.id}`);
 const library=resolve(store,`library-${libraryId}`);
 for(const dir of [library,parent]){
   try{await mkdir(dir,{mode:0o700})}catch(error){if(error.code!=="EEXIST")throw error}
   await privateDirectory(dir);
 }
 const target=resolve(parent,resource.version);
 const temporary=await mkdtemp(resolve(parent,"incoming-"));
 try{
   const asset=await open(resolve(temporary,"asset"),"wx",0o600);
   let actual;
   try{actual=await inspect(root,resource,remaining,asset);await asset.sync()}finally{await asset.close()}
   const {id,version,format,subject,level,objectiveId,sourceRef,rightsStatus}=resource;
   const receipt={schemaVersion:1,libraryId,id,version,format,subject,level,objectiveId,sourceRef,rightsStatus,
     extension:extname(resource.path).toLowerCase(),...actual,status:"pending_review",publishAllowed:false};
   const contents=JSON.stringify(receipt);
   const handle=await open(resolve(temporary,"receipt.json"),"wx",0o600);
   try{await handle.writeFile(contents);await handle.sync()}finally{await handle.close()}
   await syncDirectory(temporary);
   try{
     await rename(temporary,target);
   }catch(error){
     if(!["EEXIST","ENOTEMPTY"].includes(error.code))throw error;
     await privateDirectory(target);
     const existing=await safeOpen(target,"receipt.json");
     try{
       if(existing.st.size!==Buffer.byteLength(contents)||await existing.h.readFile("utf8")!==contents)fail("version_conflict");
     }finally{await existing.h.close()}
     // The stored file is extensionless. Inspect its bytes using the original format.
     await inspect(target,{...resource,path:"asset"},remaining,undefined,receipt.extension);
   }
   for(const dir of [parent,library,store])await syncDirectory(dir);
   return actual;
 }finally{await rm(temporary,{recursive:true,force:true})}
}

export async function quarantine(directory,destination) {
 const store=resolve(destination);
 const source=await realpath(directory);
 const repo=await realpath(fileURLToPath(new URL("../",import.meta.url)));
 await privateDirectory(store);
 if(store!==await realpath(store)||[source,repo].some(path=>store===path||store.startsWith(path+sep)))fail("unsafe_quarantine_directory");
 return processLibrary(directory,(...args)=>stageAsset(store,...args));
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [, , source, ...options]=process.argv;
 if(!source||!(options.length===0||options.length===2&&options[0]==="--quarantine")){
   console.error("Usage: node scripts/library-intake.mjs /path/to/library [--quarantine /path/to/private-store]");
   process.exitCode=2;
 }else{
   try{
     const report=options.length?await quarantine(source,options[1]):await preflight(source);
     console.log(JSON.stringify(report,null,2));
     if(!report.preflightPassed)process.exitCode=1;
   }catch{
     console.error("Intake could not open the requested private store or source.");
     process.exitCode=1;
   }
 }
}
