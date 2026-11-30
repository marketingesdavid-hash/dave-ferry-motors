/* Release gate: run with node scripts/verify-v7-release.cjs.
   This intentionally fails until the approved portrait binaries are committed. */
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const names=['jack','sophie','ben','emma'];
let missing=[];
for(const name of names){
 const p=path.join(root,'assets','models-v7',name+'-tshirt-black.webp');
 if(!fs.existsSync(p)){missing.push(path.relative(root,p));continue}
 const b=fs.readFileSync(p);
 assert.ok(b.length>8000, 'Portrait unexpectedly small: '+p);
 assert.equal(b.toString('ascii',0,4),'RIFF','Invalid WebP container: '+p);
 assert.equal(b.toString('ascii',8,12),'WEBP','Invalid WebP signature: '+p);
}
if(missing.length){console.error('RELEASE BLOCKED: approved portraits not committed:\n'+missing.join('\n'));process.exitCode=1}
else console.log('Approved portrait binaries present and valid. This does not certify supplier variants or all garments.');
