const fs = require('node:fs');
const assert = require('node:assert/strict');
const batchIds = [1, 6, 8, 10];
const inventory = require('../intermediate/scan-result.json');
const batches = require('../intermediate/batches.json').batches.filter(b => batchIds.includes(b.batchIndex));
const summaries = {
 'api/app.js': 'Assembles the Express API, shared middleware, static cover serving, route mounts, and terminal error handling.',
 'api/config/uploads.js': 'Resolves the API upload directory, the cover-image storage location, and its public URL prefix.',
 'api/controllers/curso.js': 'Adapts course requests to catalog, ownership, lifecycle, and analytics service calls.',
 'api/controllers/health.js': 'Reports a lightweight HTTP health status for deployment probes.',
 'api/controllers/inscripcion.js': 'Adapts enrollment, roster, outline, and progress requests to the enrollment service.',
 'api/controllers/intento.js': 'Submits validated quiz answers to the grading service and returns the resulting attempt.',
 'api/controllers/leccion.js': 'Adapts student lesson reads and instructor lesson editing to the lesson service.',
 'api/controllers/portada.js': 'Accepts raw cover uploads and dispatches authorized cover replacement or removal.',
 'api/controllers/pregunta.js': 'Adapts validated question creation, editing, and deletion to instructor-owned quiz services.',
 'api/controllers/progreso.js': 'Returns the progress record after an enrolled student completes a content lesson.',
 'api/middlewares/auth.js': 'Reads bearer authentication, validates the access token, loads the user, and enforces route roles.',
 'api/middlewares/notFound.js': 'Forwards unmatched requests to the shared HTTP error formatter.',
 'api/middlewares/recurso.js': 'Enforces resource ownership and lesson enrollment and checks course cover payloads before dispatch.',
 'api/models/index.js': 'Registers Sequelize relations among courses, lessons, questions, users, enrollment, and progress.',
 'api/routes/cursos.js': 'Mounts public courses alongside instructor management, analytics, and student enrollment and progress routes.',
 'api/routes/index.js': 'Mounts the API route groups under their resource prefixes and registers the health check.',
 'api/routes/inscripciones.js': 'Exposes the authenticated student enrollment listing.',
 'api/routes/instructor.js': 'Exposes instructor course and summary aliases under the instructor API namespace.',
 'api/routes/lecciones.js': 'Mounts student lesson, quiz, attempt, and completion handlers and instructor lesson-editing handlers.',
 'api/routes/preguntas.js': 'Mounts instructor question updates and deletions with role, validation, and ownership guards.',
 'api/schemas/curso.js': 'Defines Zod validation for course mutation bodies, identifiers, lifecycle state, and catalog query filters.',
 'api/schemas/intento.js': 'Defines the accepted payload for a student quiz attempt.',
 'api/schemas/leccion.js': 'Defines validation for lesson creation, type-specific edits, route identifiers, and ordering.',
 'api/schemas/pregunta.js': 'Validates question identifiers, answer choices, correct indexes, and quiz settings.',
 'api/services/acceso-leccion.service.js': 'Resolves a lesson and checks that the given student has an enrollment in its course.',
 'api/services/curso.service.js': 'Implements the published catalog and instructor course management while enforcing ownership and lifecycle rules.',
 'api/services/inscripcion.service.js': 'Creates student enrollments, derives lesson availability and completion, and serves student outlines and instructor rosters.',
 'api/services/intento.service.js': 'Validates and grades quiz submissions, caps attempts, and preserves each student’s strongest grade.',
 'api/services/leccion.service.js': 'Retrieves unlocked lessons and student-safe quizzes and implements instructor-owned lesson editing and ordering.',
 'api/config/database.js': 'Constructs the Sequelize connection from validated MySQL configuration.',
 'api/config/env.js': 'Loads and validates runtime settings, applies optional mounted credential files, and exposes parsed CORS origins.',
 'api/config/umzug.js': 'Configures independent Umzug registries for schema migrations and development seed data.',
 'api/index.js': 'Starts the API after database authentication and closes resources when the process shuts down.',
 'api/models/curso.js': 'Defines the Course model with its publication state, discovery metadata, and owning instructor.',
 'api/models/inscripcion.js': 'Defines the enrollment association between an individual student and a course.',
 'api/models/leccion.js': 'Defines ordered content and quiz lessons with optional video and passing grade.',
 'api/models/pregunta.js': 'Defines quiz questions with answer options and a correct answer index.',
 'api/models/progreso.js': 'Defines per-enrollment lesson state, attempt counters, and best quiz scores.',
 'api/models/usuario.js': 'Defines user identity, email, password-hash, and student or instructor role fields.',
 'api/scripts/docker-start.js': 'Prepares database connectivity, applies migrations and seeds, and starts the API in Docker.',
 'api/scripts/migrate.js': 'Runs the configured migration command from Node and closes the database connection.',
 'api/scripts/seed.js': 'Applies pending development seeds and closes the Sequelize connection.',
 'api/seeders/20261125000000-demo-data.js': 'Initializes demo users, published courses, lessons, and quizzes in a database transaction.',
 'api/seeders/20261128000000-cursos-extra-demo.js': 'Adds seven published sample courses with instructional media and quizzes to the two demo instructors.',
 'api/services/auth.service.js': 'Registers users with hashed passwords and creates access tokens after successful logins.',
 'api/services/usuario.service.js': 'Serializes safe user details and updates authenticated accounts while enforcing email uniqueness.',
 'api/test/usuario-service.test.js': 'Exercises public profile serialization and profile-update service behavior with controlled model fixtures.',
 'api/utils/password.js': 'Provides asynchronous password hashing and verification using bcrypt.',
 'api/.dockerignore': 'Excludes local dependencies, test files, environment files, and uploads from the API build context.',
 'api/Dockerfile': 'Packages the API on Node.js, installs production dependencies, and starts the service without root privileges.',
 '.env.example': 'Lists safe Docker Compose configuration examples for HTTP ports, browser origin, and database setup.',
 'README.md': 'Explains the learning platform, Docker and local setup, demo data, application routes, APIs, and verification workflows.',
 'docker-compose.yml': 'Orchestrates the API, web frontend, and MySQL containers with health dependencies, persistent volumes, and local port bindings.',
};
const verbs = {
 extractBearerToken: 'Parses the bearer value from an authorization header.',
 listarLeccionesDeCurso: 'Loads the course lessons in order with their question data.',
 listar:'Lists published courses with catalog filters and pagination.',detalle:'Returns public course metadata and the outline.',misCursos:'Lists courses owned by the authenticated instructor.',metricas:'Returns metrics across the instructor’s own courses.',analiticas:'Returns analytics for a specific instructor-owned course.',resumen:'Returns the summarized metrics for an instructor-owned course.',detallePropio:'Returns an owned course with its editable lessons.',publicar:'Publishes an eligible owned course.',archivar:'Archives an owned course.',actualizarEstado:'Dispatches the requested course publication or archive state.',getHealth:'Returns the HTTP health status payload.',inscribir:'Creates a student enrollment from validated request data.',listarMias:'Lists the authenticated student’s enrollments and completion.',estudiantesCurso:'Lists the students enrolled in an owned course.',obtenerTemario:'Returns the enrolled student’s course outline.',obtenerProgreso:'Returns the enrolled student’s course progress and outline.',registrar:'Grades an authenticated student quiz submission.',obtener:'Returns a student-accessible lesson.',obtenerCuestionario:'Returns an accessible quiz and hides answer keys from the student.',actualizarCuestionario:'Updates settings on an instructor-owned quiz.',reordenar:'Persists the requested order of owned course lessons.',subir:'Stores the uploaded cover for an owned course.',completar:'Persists completion of an accessible content lesson.',
 authenticate:'Verifies the bearer token and loads the active user on the request.',authorize:'Builds middleware that permits the configured application roles.',notFoundHandler:'Forwards a not-found error when no router matches.',exigirCursoPropio:'Requires the authenticated instructor to own the addressed course.',validarImagenPortada:'Validates the uploaded cover image format.',exigirLeccionPropia:'Requires the authenticated instructor to own the addressed lesson.',exigirPreguntaPropia:'Requires the authenticated instructor to own the addressed question.',exigirInscripcionEnLeccion:'Builds middleware that checks student enrollment for the addressed lesson.',obtenerAccesoLeccion:'Loads the requested lesson and verifies that the student is enrolled in its course.',
 escaparLike:'Escapes wildcard characters used by the catalog search pattern.',construirFiltroCatalogo:'Builds the database filter for published courses, title search, category, and level.',construirPaginacion:'Formats result totals and page bounds for the catalog response.',toPublicCurso:'Serializes course metadata for public catalog views.',toTemarioItem:'Serializes outline-safe lesson metadata.',obtenerCursoPublicado:'Loads a published course and its ordered public outline.',toInstructorCurso:'Serializes instructor-view course data and aggregate counts.',asegurarPropiedadCurso:'Rejects a missing course or a course owned by another instructor.',contarRelacionadosPorCurso:'Aggregates lesson or enrollment row counts grouped by course.',contarRelacionadosCurso:'Counts the lessons and enrollments associated with a course.',listarCursosPropios:'Lists an instructor’s courses along with aggregate counts.',obtenerCursoPropio:'Loads a single owned course with count metadata.',crearCurso:'Creates an instructor-owned draft course.',actualizarCursoPropio:'Updates supported fields on an instructor-owned course.',obtenerCursoBloqueado:'Acquires the course row lock used by transactional lifecycle operations.',publicarCursoPropio:'Publishes an owned course after checking its lessons and current state.',archivarCursoPropio:'Archives an owned course under a transaction.',eliminarCursoPropio:'Deletes an eligible instructor-owned course and cleans up its cover file.',listarCursosPublicados:'Filters and paginates published courses using Sequelize.',
 toInscripcion:'Serializes the public fields of an enrollment record.',agruparPor:'Groups result records by a numeric key.',toInscripcionConAvance:'Adds derived completion and progress to an enrollment response.',estadoDeLeccion:'Determines lesson access by examining prior completion or passing quiz grades.',construirTemarioEstudiante:'Combines the ordered lesson outline with completion and availability state.',obtenerTemarioEstudiante:'Loads the course outline and progress for an enrolled student.',listarInscripcionesEstudiante:'Lists a student’s enrollments with calculated progress for each course.',listarEstudiantesCurso:'Lists enrolled students for the owning instructor.',inscribirEstudiante:'Creates a unique enrollment in a published course under a transaction.',
 validarRespuestas:'Checks submitted question identifiers and option indexes against the quiz.',calificarRespuestas:'Computes a quiz score from submitted answers and the correct choices.',toIntentoEstado:'Summarizes stored quiz status and remaining attempts.',toIntentoResultado:'Separates the latest attempt grade from the overall quiz status.',registrarIntento:'Grades a valid accessible quiz, saves the best result, and increments the attempt count.',
 toLeccionDetalle:'Serializes editable lesson and quiz details for instructors.',toLeccionEstudiante:'Serializes student lesson data without exposing correct quiz answers.',listarLeccionesPropias:'Lists an owned course’s editable lessons.',obtenerLeccionEstudiante:'Returns lesson content after checking enrollment and sequential access.',obtenerCuestionarioEstudiante:'Returns quiz questions and attempt status without answer keys.',crearLeccionPropia:'Creates a lesson with the next course position under a transaction.',actualizarLeccionPropia:'Updates supported fields of an instructor-owned lesson.',actualizarCuestionarioPropia:'Updates settings for an instructor-owned quiz lesson.',eliminarLeccionPropia:'Removes an owned lesson and adjusts its course’s ordering.',reordenarLeccionesPropias:'Validates and applies a complete lesson order to an instructor-owned course.',
 main:'Authenticates database connectivity, starts the API, and installs shutdown handling.',eliminarDatosDemo:'Removes the demo fixtures controlled by the seed.',crearUsuariosDemo:'Creates or reuses demo accounts within the seed transaction.',crearCursoDemo:'Writes an example course, its lessons, and quiz questions.',prepararCurso:'Formats supplemental demo course content and derives cover and video URLs.',down:'Removes demo fixtures served by this seed.',registrarUsuario:'Creates a user with a hashed password and returns an access token.',iniciarSesion:'Checks credentials and returns an access token with safe user data.',toPublicUsuario:'Excludes sensitive fields when serializing a user.',actualizarPerfil:'Updates the selected profile fields after checking email uniqueness.',usuarioFalso:'Creates a model-like user fixture for service tests.',hashPassword:'Hashes a password before user persistence.',verifyPassword:'Compares a password with its stored hash.',
};
const controllerDomain = {
 'api/controllers/curso.js':'course',
 'api/controllers/leccion.js':'lesson',
 'api/controllers/pregunta.js':'question',
 'api/controllers/portada.js':'cover image',
};
const controllerAction = {crear:'Creates the requested',actualizar:'Updates the requested',eliminar:'Removes the requested'};
const routes = {
 curso:['GET|/cursos/mios|curso|misCursos','GET|/cursos/mios/metricas|curso|metricas','GET|/cursos/mios/:id/analiticas|curso|analiticas','GET|/cursos/mios/:id/estudiantes|inscripcion|estudiantesCurso','GET|/cursos/mios/:id|curso|detallePropio','POST|/cursos/:id/inscripcion|inscripcion|inscribir','GET|/cursos/:id/temario|inscripcion|obtenerTemario','GET|/cursos/:id/progreso|inscripcion|obtenerProgreso','POST|/cursos/:id/portada|portada|subir','DELETE|/cursos/:id/portada|portada|eliminar','POST|/cursos/:id/lecciones|leccion|crear','PATCH|/cursos/:id/lecciones/orden|leccion|reordenar','POST|/cursos|curso|crear','PUT|/cursos/:id|curso|actualizar','PATCH|/cursos/:id/publicar|curso|publicar','PATCH|/cursos/:id/archivar|curso|archivar','PATCH|/cursos/:id/estado|curso|actualizarEstado','DELETE|/cursos/:id|curso|eliminar','GET|/cursos|curso|listar','GET|/cursos/:id|curso|detalle'],
 inscripcion:['GET|/inscripciones/mias|inscripcion|listarMias'],
 instructor:['GET|/instructor/cursos|curso|misCursos','GET|/instructor/cursos/:id/resumen|curso|resumen'],
 leccion:['GET|/lecciones/:id|leccion|obtener','GET|/lecciones/:id/cuestionario|leccion|obtenerCuestionario','POST|/lecciones/:id/completar|progreso|completar','POST|/lecciones/:id/intentos|intento|registrar','POST|/lecciones/:id/preguntas|pregunta|crear','PATCH|/lecciones/:id/cuestionario|leccion|actualizarCuestionario','PUT|/lecciones/:id|leccion|actualizar','DELETE|/lecciones/:id|leccion|eliminar'],
 pregunta:['PUT|/preguntas/:id|pregunta|actualizar','DELETE|/preguntas/:id|pregunta|eliminar'],
};
const endpointGroups = {'api/routes/cursos.js':routes.curso,'api/routes/inscripciones.js':routes.inscripcion,'api/routes/instructor.js':routes.instructor,'api/routes/lecciones.js':routes.leccion,'api/routes/preguntas.js':routes.pregunta,'api/routes/index.js':['GET|/health|health|getHealth']};
function nodeType(file) {
 return ({docs:'document',config:'config',infra:'service',data:'schema'})[file.fileCategory] ?? 'file';
}
const fileTypes = Object.fromEntries(inventory.files.map(file=>[file.path,nodeType(file)]));
const fileId = path => fileTypes[path] + ':' + path;
const complexity = lines => lines < 50 ? 'simple' : lines <= 200 ? 'moderate' : 'complex';
function tagsFor(file) {
 if (file.fileCategory==='infra') return ['docker','infrastructure','containerization'];
 if (file.fileCategory==='docs') return ['documentation','setup','mini-lms'];
 if (file.fileCategory==='config') return ['configuration','docker','environment'];
 if (file.path.includes('/controllers/')) return ['express','controller','api-handler'];
 if (file.path.includes('/routes/')) return ['express','routing','api'];
 if (file.path.includes('/middlewares/')) return ['express','middleware','request-processing'];
 if (file.path.includes('/schemas/')) return ['zod','validation','api-schema'];
 if (file.path.includes('/models/')) return ['database','sequelize','data-model'];
 if (file.path.includes('/seeders/')) return ['database','demo-data','seed'];
 if (file.path.includes('/services/')) return ['api','service','business-rules'];
 if (file.path.includes('/config/')) return ['api','configuration','runtime'];
 if (file.path.includes('/test/')) return ['test','node-test','user-profile'];
 if (file.path.includes('/scripts/')) return ['database','cli','nodejs'];
 return ['api','nodejs','runtime'];
}
function functionSummary(path, name) {
 if (controllerAction[name] && controllerDomain[path]) return controllerAction[name]+' '+controllerDomain[path]+'.';
 if (name==='up') return path.includes('cursos-extra') ? 'Adds supplemental courses for both demo instructors.' : 'Creates the standard collection of users, courses, and lesson fixtures.';
 assert.ok(verbs[name], path + ' has no semantic summary for ' + name);
 return verbs[name];
}
const allEx = new Map(batches.flatMap(b => require('./ua-file-extract-results-'+b.batchIndex+'.json').results).map(f=>[f.path,f]));
const emitted = new Map();
for (const [path,f] of allEx) {
 const ex = new Set(f.exports?.map(e=>e.name));
 const symbols = new Map();
 for (const fn of f.functions ?? []) if (fn.endLine-fn.startLine+1>=10 || ex.has(fn.name)) symbols.set(fn.name,'function');
 for (const c of f.classes ?? []) if (c.endLine-c.startLine+1>=20 || c.methods?.length>=2 || ex.has(c.name)) symbols.set(c.name,'class');
 emitted.set(path,symbols);
}
for(const batch of batches) {
 const index=batch.batchIndex;
 const extract = require('./ua-file-extract-results-'+index+'.json');
 assert.equal(extract.filesUnreadable.length,0);
 assert.equal(extract.filesAnalyzed+extract.filesSkipped.length,batch.files.length);
 const nodes = []; const edges = [];
 const edgeKeys = new Set();
 function edge(source,target,type,weight) {
  assert(source && target && !target.startsWith('undefined:'), type+' '+String(target));
  if (source===target) return;
  const key=JSON.stringify([source,target,type]);
  if (edgeKeys.has(key)) return;
  edgeKeys.add(key);
  edges.push({source,target,type,direction:'forward',weight});
 }
 for(const file of batch.files) {
  const path = file.path, f=allEx.get(path), pid=fileId(path), tags=tagsFor(file);
  assert.ok(summaries[path],path+' has no semantic file summary');
  nodes.push({id:pid,type:fileTypes[path],name:path.split('/').at(-1),filePath:path,summary:summaries[path],tags,complexity:complexity(f?.nonEmptyLines??file.sizeLines)});
  for(const target of batch.batchImportData[path] ?? []) edge(pid,fileId(target),'imports',0.7);
  const exported = new Set(f?.exports?.map(e=>e.name));
  for(const s of [...(f?.functions??[]),...(f?.classes??[])]) {
   const type=emitted.get(path)?.get(s.name);
   if (!type) continue;
   const id = type+':'+path+':'+s.name;
   nodes.push({id,type,name:s.name,filePath:path,lineRange:[s.startLine,s.endLine],summary:functionSummary(path,s.name),tags:[...tags,type],complexity:complexity(s.endLine-s.startLine+1)});
   edge(pid,id,'contains',1);
   if (exported.has(s.name)) edge(pid,id,'exports',0.8);
  }
  for(const call of f?.callGraph ?? []) {
   const callerType = emitted.get(path)?.get(call.caller);
   if(!callerType) continue;
   const imported = batch.batchImportData[path] ?? [];
   const cross = (batch.neighborMap[path]??[]).filter(x=>imported.includes(x.path)&&x.symbols.includes(call.callee)&&!allEx.has(x.path));
   const own = [path,...imported].filter(p=>emitted.get(p)?.get(call.callee)==='function');
   if(own.length+cross.length===1) {
    const target=own[0]??cross[0].path;
    const classNames = new Set(['AppError']);
    if (!classNames.has(call.callee)) edge(callerType+':'+path+':'+call.caller,'function:'+target+':'+call.callee,'calls',0.8);
   }
  }
  for(const entry of endpointGroups[path]??[]) {
   const [method,route,controller,handler]=entry.split('|');
   const handlerPath='api/controllers/'+controller+'.js';
   assert.ok(emitted.get(handlerPath)?.has(handler));
   const name=method+' /api'+route;
   const id='endpoint:'+path+':'+name;
   const summary=functionSummary(handlerPath,handler);
   nodes.push({id,type:'endpoint',name,filePath:path,summary,tags:['http','express','endpoint'],complexity:'simple'});
   edge(pid,id,'contains',1);
   edge(id,'function:'+handlerPath+':'+handler,'routes',0.5);
  }
  const services = path==='docker-compose.yml' ? [
   {name:'api',summary:'Starts and probes the Express backend after MySQL becomes healthy.'},
   {name:'web',summary:'Builds and serves the React application after the API becomes healthy.'},
   {name:'mysql',summary:'Runs MySQL 8.4 with persistent data and initial credential setup.'},
  ] : (f?.services??[]).map(s=>({...s,summary:'Runs the API in the Node.js '+s.image+' container stage.'}));
  for(const service of services) {
   const id='service:'+path+':'+service.name;
   const node={id,type:'service',name:service.name,filePath:path,summary:service.summary,tags:['docker','containerization','runtime'],complexity:'simple'};
   if(service.startLine) node.lineRange=[service.startLine,Math.min(service.endLine,file.sizeLines)];
   nodes.push(node);
   edge(pid,id,'contains',1);
   if(path==='docker-compose.yml'&&service.name==='api') edge(id,fileId('api/Dockerfile'),'depends_on',0.6);
   if(path==='docker-compose.yml'&&service.name==='web') edge(id,fileId('web/Dockerfile'),'depends_on',0.6);
   if(path==='api/Dockerfile') edge(id,fileId('api/scripts/docker-start.js'),'deploys',0.5);
  }
  if(path==='api/.dockerignore') edge(pid,fileId('api/Dockerfile'),'configures',0.5);
  if(path==='.env.example') edge(pid,fileId('docker-compose.yml'),'configures',0.5);
  if(path==='README.md') for(const target of ['docker-compose.yml','api/routes/index.js','web/src/routes/AppRoutes.jsx']) edge(pid,fileId(target),'documents',0.5);
  if(path==='api/test/usuario-service.test.js') edge(fileId('api/services/usuario.service.js'),pid,'tested_by',0.7);
 }
 const existing = new Set(nodes.map(n=>n.id));
 assert.equal(existing.size,nodes.length);
 const fileSet=new Set(batch.files.map(f=>fileId(f.path)));
 assert.equal(nodes.filter(n=>fileSet.has(n.id)).length,batch.files.length);
 const externalById=new Set(inventory.files.map(f=>fileId(f.path)));
 for(const e of edges) {
  assert(existing.has(e.source)||externalById.has(e.source),e.source);
  assert(existing.has(e.target)||externalById.has(e.target)||Object.values(batch.neighborMap).flat().some(n=>n.symbols.some(s=>e.target==='function:'+n.path+':'+s)),e.target);
 }
 const partCount=Math.ceil(Math.max(nodes.length/60,edges.length/120));
 const filesPerPart=Math.ceil(batch.files.length/partCount);
 const sorted=batch.files.map(f=>f.path).sort();
 const base='.ua/intermediate/batch-'+index;
 for(let p=0;p<partCount;p++){
  const paths = new Set(sorted.slice(p*filesPerPart,(p+1)*filesPerPart));
  const partNodes=nodes.filter(n=>paths.has(n.filePath));
  const partIds=new Set(partNodes.map(n=>n.id));
  const partEdges=edges.filter(e=>partIds.has(e.source)||(!existing.has(e.source)&&partIds.has(e.target)));
  const output=base+(partCount>1?'-part-'+(p+1):'')+'.json';
  fs.writeFileSync(output,JSON.stringify({nodes:partNodes,edges:partEdges},null,2)+'\n');
  const saved=JSON.parse(fs.readFileSync(output,'utf8'));
  assert.equal(saved.nodes.length,partNodes.length);
  assert.equal(saved.edges.length,partEdges.length);
 }
 console.log(JSON.stringify({index,files:batch.files.length,parts:partCount,nodes:nodes.length,edges:edges.length,unsupported:extract.filesSkipped}));
}

