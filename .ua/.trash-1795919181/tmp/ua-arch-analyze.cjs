const fs = require('node:fs');
const assert = require('node:assert/strict');
const graph = JSON.parse(fs.readFileSync('.ua/intermediate/assembled-graph.json', 'utf8'));
const fileTypes = new Set(['file','config','document','service','pipeline','table','schema','resource','endpoint']);
const fileNodes = graph.nodes.filter(node => fileTypes.has(node.type));
const byId = new Map(fileNodes.map(node => [node.id, node]));
const allEdges = graph.edges.filter(edge => byId.has(edge.source) && byId.has(edge.target));
const importEdges = allEdges.filter(edge => edge.type === 'imports');
fs.writeFileSync('.ua/tmp/ua-arch-input.json', JSON.stringify({fileNodes, importEdges, allEdges}, null, 2));

const groupedByDir = new Map();
const groupedByType = new Map();
const increment = (map, key) => map.set(key, (map.get(key) ?? 0) + 1);
const put = (map, key, value) => {
  if (!map.has(key)) map.set(key, []);
  map.get(key).push(value);
};
const directories = new Map();
const classifyDirectory = (p) => {
  const parts = p.split('/');
  if (parts[0] === 'api' && parts.length > 2) return parts.slice(0,2).join('/');
  if (parts[0] === 'web' && parts[1] === 'src' && parts.length > 3) return parts.slice(0,3).join('/');
  if (parts[0] === 'web' && parts.length > 2) return parts.slice(0,2).join('/');
  return parts.length > 1 ? parts[0] : '(root)';
};
const patterns = {
  controllers:'api', routes:'api', services:'service', models:'data',
  migrations:'data', seeders:'data', middlewares:'middleware', schemas:'types',
  utils:'utility', config:'config', test:'test', components:'ui', pages:'ui',
  hooks:'hooks', assets:'assets', public:'assets', docs:'documentation',
};
for (const node of fileNodes) {
  const p = node.filePath ?? node.id.split(':').slice(1,-1).join(':');
  const dirname = classifyDirectory(p);
  directories.set(node.id, dirname);
  put(groupedByDir, dirname, node.id);
  put(groupedByType, node.type, node.id);
}
const importsByFile = new Map(fileNodes.map(node => [node.id, []]));
const fanIn = new Map(fileNodes.map(node => [node.id, 0]));
const fanOut = new Map(fileNodes.map(node => [node.id, 0]));
const importPairs = new Map();
const countsByType = new Map();
const totalByDir = new Map();
const withinByDir = new Map();
for (const edge of allEdges) {
  const from = byId.get(edge.source).type, to = byId.get(edge.target).type;
  if (from !== to || from !== 'file') increment(countsByType, [from,to,edge.type].join('|'));
}
for (const edge of importEdges) {
  const a = directories.get(edge.source), b = directories.get(edge.target);
  increment(fanIn, edge.target);
  increment(fanOut, edge.source);
  importsByFile.get(edge.source).push(edge.target);
  increment(importPairs, [a,b].join('|'));
  increment(totalByDir, a);
  if (a !== b) increment(totalByDir, b);
  else increment(withinByDir, a);
}
const density = {};
const interGroupImports = [];
const directional = [];
for (const [key,count] of importPairs) {
  const [from,to] = key.split('|');
  if (from !== to) {
    interGroupImports.push({from,to,count});
    const reverse = importPairs.get([to,from].join('|')) ?? 0;
    if (count > reverse) directional.push({dependent:from,dependsOn:to,forward:count,reverse});
  }
}
for (const key of groupedByDir.keys()) {
  const totalEdges = totalByDir.get(key) ?? 0;
  const internalEdges = withinByDir.get(key) ?? 0;
  density[key] = {internalEdges,totalEdges,density:totalEdges ? internalEdges / totalEdges : 0};
}
const p = (node) => node.filePath ?? '';
const infraPaths = [...new Set(fileNodes.filter(node => ['service','pipeline','resource'].includes(node.type) || /nginx\.conf$/.test(p(node))).map(p))];
const docsByDirectory = new Set(fileNodes.filter(node => node.type === 'document').map(node => directories.get(node.id)));
for (const edge of allEdges) if (byId.get(edge.source).type === 'document' && edge.type === 'documents') docsByDirectory.add(directories.get(edge.target));
const structural = {
  scriptCompleted: true,
  directoryGroups:Object.fromEntries(groupedByDir),
  nodeTypeGroups:Object.fromEntries(groupedByType),
  importAdjacency:Object.fromEntries(importsByFile),
  crossCategoryEdges:[...countsByType].map(([key,count])=>{const [fromType,toType,edgeType]=key.split('|');return {fromType,toType,edgeType,count};}),
  interGroupImports:interGroupImports.sort((a,b)=>b.count-a.count),
  intraGroupDensity:density,
  patternMatches:Object.fromEntries([...groupedByDir.keys()].flatMap(key=>{const v=patterns[key.split('/').at(-1)];return v?[[key,v]]:[];})),
  dependencyDirection:directional.sort((a,b)=>b.forward-a.forward),
  deploymentTopology:{
    hasDockerfile:infraPaths.some(p=>p.endsWith('Dockerfile')),hasCompose:infraPaths.some(p=>/docker-compose/.test(p)),
    hasK8s:infraPaths.some(p=>/k8s|kubernetes/.test(p)),hasTerraform:infraPaths.some(p=>/\.tf$/.test(p)),
    hasCI:fileNodes.some(n=>n.type==='pipeline'),infraFiles:infraPaths,
  },
  dataPipeline:{
    schemaFiles:[...new Set(fileNodes.filter(n=>n.type==='schema'||p(n).startsWith('api/schemas/')).map(p))],
    migrationFiles:[...new Set(fileNodes.filter(n=>p(n).startsWith('api/migrations/')).map(p))],
    dataModelFiles:fileNodes.filter(n=>p(n).startsWith('api/models/')).map(p),
    apiHandlerFiles:fileNodes.filter(n=>n.type==='file' && p(n).startsWith('api/controllers/')).map(p),
  },
  docCoverage:{groupsWithDocs:docsByDirectory.size,totalGroups:groupedByDir.size,coverageRatio:docsByDirectory.size/groupedByDir.size,undocumentedGroups:[...groupedByDir.keys()].filter(x=>!docsByDirectory.has(x))},
  fileStats:{
    totalFileNodes:fileNodes.length,
    filesPerGroup:Object.fromEntries([...groupedByDir].map(([k,v])=>[k,v.length])),
    nodeTypeCounts:Object.fromEntries([...groupedByType].map(([k,v])=>[k,v.length])),
  },
  fileFanIn:Object.fromEntries(fanIn),
  fileFanOut:Object.fromEntries(fanOut),
};
fs.writeFileSync('.ua/tmp/ua-arch-results.json', JSON.stringify(structural, null, 2));
console.log('Structural:',fileNodes.length,'file-level nodes,',importEdges.length,'imports,',allEdges.length,'file-level edges.');
console.log(structural.interGroupImports.slice(0,10).map(x=>x.from+' -> '+x.to+' '+x.count).join('\n'));
const descriptions = [
  ['web-interface','Web Interface','React screens, route composition, and reusable components implement the catalog, student learning experience, and instructor workspace.'],
  ['web-client','Browser State and API Client','Session, data-fetching hooks, browser utilities, and service clients connect the React interface to the MiniAula API.'],
  ['http-api','HTTP API','Express routers, controller modules, request schemas, and endpoint definitions translate HTTP requests to MiniAula operations.'],
  ['request-security','Middleware and Request Security','Authentication, role and resource authorization, validation, rate limiting, and API helpers protect requests and normalize errors.'],
  ['domain-services','Learning Domain Services','Domain services implement course publishing, enrollment, sequential lessons, quiz attempts and grading, cover images, and instructor metrics.'],
  ['persistence','Persistence and Demo Data','Sequelize models and associations, schema migrations, seeders, and database tooling maintain and initialize the MySQL data model.'],
  ['deployment','Container Deployment','Docker and Nginx definitions build and run the web app, the API, and MySQL, with local upload serving and startup orchestration.'],
  ['project-config','Project and Runtime Configuration','Environment examples, runtime configuration, package manifests, and Vite settings define how the backend and frontend start and build.'],
  ['verification','Automated Verification','API and frontend test suites check access controls, learning rules, course management, and UI behavior.'],
  ['documentation','Documentation and Design References','README and project guidance explain MiniAula, the Postman collection documents its endpoints, and design references describe its screens.'],
];
const classify = (node) => {
  const file = p(node);
  if (/\/(test|tests)\/|\.test\.[^.]+$/.test(file)) return 'verification';
  if (node.type === 'document' || file.startsWith('docs/')) return 'documentation';
  if (['service','resource','pipeline'].includes(node.type) || /\.dockerignore$|nginx\.conf$|docker-start\.js$/.test(file)) return 'deployment';
  if (node.type === 'table' || /^api\/(models|seeders|migrations)\//.test(file) || /^api\/(scripts\/(migrate|seed)\.js|config\/(database|umzug)\.js)$/.test(file)) return 'persistence';
  if (node.type === 'endpoint' || /^api\/(routes|controllers|schemas)\//.test(file) || /^api\/(app|index)\.js$/.test(file)) return 'http-api';
  if (/^api\/(middlewares|utils)\//.test(file)) return 'request-security';
  if (file.startsWith('api/services/')) return 'domain-services';
  if (/^web\/src\/(config|hooks|services|utils)\//.test(file)) return 'web-client';
  if (file.startsWith('web/src/') || file.startsWith('web/public/') || file === 'web/index.html') return 'web-interface';
  if (node.type === 'config' || /\.config\.|\.git(ignore|attributes)$|\/package(-lock)?\.json$|^api\/config\//.test(file)) return 'project-config';
  if (/\.md$/.test(file)) return 'documentation';
  throw Error('Unassigned: ' + node.id + ' ' + file);
};
const layers = descriptions.map(([key,name,description])=>({id:'layer:'+key,name,description,nodeIds:[]}));
const byLayer = new Map(layers.map(l=>[l.id.slice(6),l]));
for (const node of fileNodes) byLayer.get(classify(node)).nodeIds.push(node.id);
for (const layer of layers) {
  layer.nodeIds.sort((a,b)=>a.localeCompare(b));
  assert(layer.nodeIds.length > 0, layer.name);
  console.log(layer.name + ': ' + layer.nodeIds.length);
}
const included = layers.flatMap(l=>l.nodeIds);
assert.equal(included.length,fileNodes.length);
assert.equal(new Set(included).size,fileNodes.length);
assert(included.every(id=>byId.has(id)));
fs.writeFileSync('.ua/intermediate/layers.json', JSON.stringify(layers, null, 2)+'\n');
