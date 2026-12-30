// Reads actual JSON role values. Pass a palette directory as the first argument.
import {mkdirSync,readFileSync as read,writeFileSync as write} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {fanInks, fontStyle, luaExample, neovimScenes} from './neovim-scenes.mjs'
import {readPalette} from './palettes.mjs'

const base=fileURLToPath(new URL('../',import.meta.url))
const dir=process.argv[2]||resolve(base,'palette')
const gallery=resolve(base,'assets','neovim')
// Prepare the entire gallery before writing any files.
const samples = ['sun','moon'].flatMap(id => {
 const p=readPalette(dir,id)
 const label=id==='sun'?'Sun':'Moon'
 const line=(y,t,color=p.ink,x=17)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'">'+t+'</text>'
 const code=luaExample().slice(0,7).map((tokens,i)=>{
  const indent=tokens[0][0].match(/^ */)[0].length
  const text=tokens.map(([word,role='ink',style],j)=>
   `<tspan fill="${p[role]}"${fontStyle(style)}>${j ? word : word.trimStart()}</tspan>`).join('')
  return line(75+20*i,text,p.ink,17+indent*8.5)
 })
 const icon=read(resolve(base,'assets','fan-'+id+'.svg'),'utf8').replace(/^[\s\S]*?<\/title>/,'').replace(/<\/svg>\s*$/,'')
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="388" height="268" viewBox="0 0 388 268" role="img" aria-labelledby="sample-label">
<title id="sample-label">Alola ${label} · Lua and diff palette study</title>
<rect width="388" height="268" rx="9" fill="${p.canvas}"/>
<g transform="translate(14 7) scale(.142)" fill="#102f4b" stroke-linejoin="round" stroke-linecap="round">${icon}</g>
<text x="60" y="32" fill="${p.ink}" font-family="Georgia,serif" font-size="23" font-weight="bold">${label}</text>
${fanInks.map((key,i)=>'<rect x="'+(242+26*i)+'" y="20" width="22" height="11" rx="2" fill="'+p[key]+'"/>').join('')}
<path d="M16 51H372" stroke="${p.line}"/>
<rect x="7" y="120" width="374" height="20" rx="2" fill="${p.row}"/>
<rect x="7" y="120" width="3" height="20" fill="${p.accent}"/>
<rect x="8" y="208" width="372" height="24" fill="${p.minus}"/>
<rect x="8" y="232" width="372" height="24" fill="${p.plus}"/>
<g font-family="ui-monospace,Consolas,'Liberation Mono',monospace" font-size="14.2" xml:space="preserve">
${code.join('\n')}
${line(225,'− local name = theme("dark")',p.remove)}
${line(249,'+ local name = theme(vim.o.background)',p.add)}
</g></svg>\n`
 const scenes=Object.entries(neovimScenes(p,label,icon))
 return [
  [resolve(base,'assets','sample-'+id+'.svg'),svg],
  ...scenes.map(([name,study]) => [resolve(gallery,name+'-'+id+'.svg'),study]),
 ]
})
mkdirSync(gallery,{recursive:true})
for (const [file, svg] of samples) write(file, svg)
