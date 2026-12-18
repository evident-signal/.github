import fs from "node:fs";
import path from "node:path";

const roots = ["src", "_site"].filter(fs.existsSync);
const forbiddenGeneric = [
  /\b\d{3}[-.)\s]\d{3}[-.\s]\d{4}\b/g,
  /\b\d{3}-\d{2}-\d{4}\b/g,
  /\b[A-Z]{3}-[A-Z]-\d{6}-\d{2}\b/g,
  /streetAddress/gi,
  /social security/gi,
  /driver'?s license number/gi
];
const extra = (process.env.SCRUB_PATTERNS || "")
  .split("|").filter(Boolean).map(v => new RegExp(v, "gi"));
const patterns = [...forbiddenGeneric, ...extra];
const textExt = new Set([".html",".njk",".md",".json",".js",".mjs",".css",".xml",".txt"]);
let hits = [];
function walk(p){
  for(const entry of fs.readdirSync(p,{withFileTypes:true})){
    const full=path.join(p,entry.name);
    if(entry.isDirectory()) walk(full);
    else if(textExt.has(path.extname(entry.name))){
      const text=fs.readFileSync(full,"utf8");
      for(const pattern of patterns){
        pattern.lastIndex=0;
        if(pattern.test(text)) hits.push(`${full}: ${pattern}`);
      }
    }
  }
}
for(const root of roots) walk(root);
if(hits.length){ console.error(hits.join("\n")); process.exit(1); }
console.log("PASS: public-surface scrub checks found no configured patterns.");
