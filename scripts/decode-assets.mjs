// Binary assets travel as base64 text (connector is UTF-8 only); decode
// them into public/ before dev/build so Next serves the real files.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const assets=['public/images/pam-portrait-light.webp','public/images/pam-cyborg-light.webp'];
for(const target of assets){
  const src=target+'.b64';
  if(!existsSync(src))continue;
  writeFileSync(target,Buffer.from(readFileSync(src,'utf8').replace(/\s/g,''),'base64'));
  console.log('decoded',target);
}
