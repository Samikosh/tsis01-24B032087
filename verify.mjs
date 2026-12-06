import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('./src/index.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const checks = [];
function check(id, criterion, description, condition) {
  assert.ok(condition, description);
  checks.push([id, criterion, description]);
}
const sections = [...html.matchAll(/data-section="([^"]+)"/g)].map(match => match[1]);
check('T-01','AC-01','Eight required section markers', ['intro','education','subjects','activities','projects','plans','contact','privacy'].every(key => sections.includes(key)));
check('T-02','AC-02','Three named projects', ['Family Budget','Flutter Users App','Smart Campus'].every(name => html.includes('<h3>'+name+'</h3>')));
check('T-03','AC-03','Five decorative interest motifs', (html.match(/class="interest-motif" aria-hidden="true"/g)||[]).length===5);
check('T-04','AC-05','Samikosh profile link', html.includes('href="https://github.com/Samikosh"'));
check('T-05','AC-06','Privacy text and preference disclosure', html.includes('data-i="priv"') && html.includes('localStorage.setItem'));
check('T-06','','All external links use HTTPS', !/href="http:/.test(html));
check('T-07','','Responsive viewport metadata', html.includes('width=device-width'));
check('T-08','','Reduced-motion CSS present', html.includes('prefers-reduced-motion:reduce'));
const fields = [...html.matchAll(/data-i="([^"]+)">([^<]*)</g)].map(m=>({dataset:{i:m[1]},textContent:m[2]}));
const buttons = [...html.matchAll(/data-testid="lang-([^"]+)"/g)].map(m=>({lang:m[1], attrs:{}, setAttribute(k,v){this.attrs[k]=v;},addEventListener(_,fn){this.click=fn;}}));
const document={title:'',documentElement:{},querySelectorAll(selector){return selector==='[data-i]'?fields:buttons;}};
const storage=new Map();
vm.runInNewContext(script,{document,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}});
for (const [index, button] of buttons.entries()) {
 button.click();
 check('T-'+String(index+9).padStart(2,'0'),'AC-04','Simulated language switch to '+button.lang,document.documentElement.lang===button.lang && fields.every(f=>typeof f.textContent==='string' && f.textContent.trim()) && button.attrs['aria-pressed']==='true');
}
check('T-12','AC-04','Selected locale is written to browser storage',storage.get('samira-portfolio-language')==='en');
console.log(JSON.stringify(checks));
