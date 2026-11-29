const fs = require('node:fs');
const assert = require('node:assert/strict');
const [input, output] = process.argv.slice(2);
const {nodes, edges, layers} = JSON.parse(fs.readFileSync(input));
assert.ok(nodes.length && layers.length);
const byId = new Map(nodes.map(node => [node.id,node]));
const ins = new Map(nodes.map(node => [node.id,new Set()]));
const outs = new Map(nodes.map(node => [node.id,new Set()]));
const forward = new Map(nodes.map(node=>[node.id,new Set()]));
for(const edge of edges) {
  ins.get(edge.target)?.add(edge.source);
  outs.get(edge.source)?.add(edge.target);
  if (['imports','calls'].includes(edge.type) && edge.direction !== 'backward') forward.get(edge.source)?.add(edge.target);
}
const rank=(list, label)=>nodes.map(({id,name})=>({id,name,[label]:list.get(id).size})).sort((a,b)=>b[label]-a[label]).slice(0,20);
const fanInRanking=rank(ins,'fanIn'), fanOutRanking=rank(outs,'fanOut');
const codeFiles=nodes.filter(n=>n.type==='file');
const percentile=(values,q)=>values.sort((a,b)=>a-b)[Math.floor(q*(values.length-1))];
const important=percentile(codeFiles.map(n=>outs.get(n.id).size),.9);
const leastImported=percentile(codeFiles.map(n=>ins.get(n.id).size),.25);
const entryNames=new Set('index.ts index.js main.ts main.js app.ts app.js server.ts server.js mod.rs main.go main.py main.rs manage.py app.py wsgi.py asgi.py run.py __main__.py Application.java Main.java Program.cs config.ru index.php main.cpp main.c'.split(' '));
const candidates=nodes.flatMap(({id,filePath,name,type,summary})=>{
 if(!filePath)return [];
 if(filePath==='README.md'&&type==='document') return [{id,name,summary,score:5}];
 if(type==='document'&&!filePath.includes('/')) return [{id,name,summary,score:2}];
 if(type!=='file')return [];
 const score=(entryNames.has(name)?3:0)+(filePath.split('/').length<=2?1:0)+(outs.get(id).size>=important?1:0)+(ins.get(id).size<=leastImported?1:0);
 return score>=3?[{id,name,summary,score}]:[];
}).sort((a,b)=>b.score-a.score||((b.id==='document:README.md')-(a.id==='document:README.md'))||a.id.localeCompare(b.id));
const entryPointCandidates=candidates.slice(0,5);
const startNode=candidates.find(c=>byId.get(c.id).type==='file').id;
const depthMap={[startNode]:0},order=[startNode],byDepth={0:[startNode]};
for(let i=0;i<order.length;i++){
 const node=order[i];
 for(const next of forward.get(node)) {
  if(Object.hasOwn(depthMap,next)||!byId.has(next))continue;
  const d=depthMap[node]+1;depthMap[next]=d;(byDepth[d]??=[]).push(next);order.push(next);
 }
}
const edgeType=(types)=>nodes.filter(n=>types.includes(n.type)).map(({id,name,summary,type})=>({id,name,summary,type}));
const nonCodeFiles={documentation:edgeType(['document']),infrastructure:edgeType(['service','pipeline','resource']),data:edgeType(['table','schema','endpoint']),config:edgeType(['config'])};
const clusters=[];
const seen=new Set();
for(const [a,destinations] of forward) for(const b of destinations) {
 if(a.localeCompare(b)>=0 || !forward.get(b)?.has(a))continue;
 const group=[a,b];
 for(const c of new Set([...ins.get(a),...outs.get(a),...ins.get(b),...outs.get(b)])) {
  if(group.length>=5) break;
  if(!group.includes(c)&&group.filter(d=>ins.get(c)?.has(d)||outs.get(c)?.has(d)).length>=2)group.push(c);
 }
 group.sort();const key=group.join('|');if(seen.has(key))continue;seen.add(key);
 const edgeCount=edges.filter(e=>group.includes(e.source)&&group.includes(e.target)).length;
 clusters.push({nodes:group,edgeCount});
}
clusters.sort((a,b)=>b.edgeCount-a.edgeCount);
const nodeSummaryIndex=Object.fromEntries(nodes.map(({id,name,summary,type})=>[id,{name,summary,type}]));
fs.writeFileSync(output,JSON.stringify({scriptCompleted:true,entryPointCandidates,fanInRanking,fanOutRanking,bfsTraversal:{startNode,order,depthMap,byDepth},nonCodeFiles,clusters:clusters.slice(0,10),layers:{count:layers.length,list:layers},nodeSummaryIndex,totalNodes:nodes.length,totalEdges:edges.length},null,2));
