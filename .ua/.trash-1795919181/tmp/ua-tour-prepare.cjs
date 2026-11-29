const fs = require('node:fs');
const graph = require('../intermediate/assembled-graph.json');
const layers = require('../intermediate/layers.json').map(({id,name,description})=>({id,name,description}));
fs.writeFileSync('.ua/tmp/ua-tour-input.json',JSON.stringify({nodes:graph.nodes,edges:graph.edges,layers}));
