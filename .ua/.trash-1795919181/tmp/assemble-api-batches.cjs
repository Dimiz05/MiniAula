const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const base = path.resolve('.ua');
const batches = JSON.parse(fs.readFileSync(path.join(base, 'intermediate/batches.json'), 'utf8')).batches;
const fileSummaries = {
  'metrica.service.js': 'Aggregates course enrollments, lessons, and student progress into instructor metrics, completion funnels, and quiz analytics.',
  'portada.service.js': 'Validates uploaded course cover bytes, checks course ownership, and coordinates local file and model updates during cover replacement or removal.',
  'pregunta.service.js': 'Manages instructor-owned quiz questions and produces public student and instructor-specific question representations.',
  'progreso.service.js': 'Calculates completed lessons and course progress, enforces sequential unlocking, and records lesson completion transactionally.',
  'alias-endpoints.test.js': 'Exercises API compatibility aliases for instructor courses, metrics, publishing, and course progress.',
  'analiticas-curso.test.js': 'Checks how instructor analytics present completion, lesson drop-off, progress distribution, and quiz performance.',
  'auth.test.js': 'Covers account registration, login, password handling, and authentication failure cases.',
  'avance-cuestionarios.test.js': 'Verifies when a graded quiz counts as completed and allows a student to advance.',
  'catalog.test.js': 'Checks public course filtering, level selection, and pagination against the catalog query contract.',
  'cuestionario-estudiante.test.js': 'Checks that enrolled students receive quiz questions and attempt status without the answer key.',
  'curso-admin.test.js': 'Exercises course administration and ownership checks for the authenticated instructor.',
  'curso-estados.test.js': 'Checks course state changes and the business rules governing publishing and archiving.',
  'error-handler.test.js': 'Exercises centralized Express error responses and validates the public error envelope.',
  'estudiantes-curso.test.js': 'Tests the enrollment roster and its ownership restrictions for instructors.',
  'health.test.js': 'Verifies the health endpoint used to check API availability.',
  'inscripciones.test.js': 'Exercises enrollment creation and listing, including duplicate enrollment and published-course constraints.',
  'intentos.test.js': 'Checks quiz submission validation, grading, attempt limits, and best-score retention.',
  'lecciones-acceso.test.js': 'Checks enrollment and sequence requirements for reading lesson content and verifies public outlines omit lesson details.',
  'lecciones-admin.test.js': 'Tests instructor lesson creation, edits, ordering, and removal within owned courses.',
  'models.test.js': 'Checks Sequelize model structure and relationships that connect users, courses, enrollments, and progress.',
  'panel-metricas.test.js': 'Exercises instructor dashboard aggregation across courses with different enrollment and completion states.',
  'portada.test.js': 'Exercises upload format validation, course cover persistence, and cleanup behavior.',
  'preguntas-admin.test.js': 'Checks management of quiz questions, including request validation and instructor ownership.',
  'progreso-porcentaje.test.js': 'Tests computation and serialization of enrollment completion and progress percentages.',
  'progreso.test.js': 'Checks recording content lesson completion and the enrollment and sequencing safeguards around progress writes.',
  'temario-estudiante.test.js': 'Exercises the enrolled student outline and its lesson and quiz progression states.',
  'errors.js': 'Defines the application error class used to pass public error codes, HTTP status, and details to Express.',
  'jwt.js': 'Signs access tokens and verifies their claims using the API authentication configuration.',
  'portadaFiles.js': 'Resolves local course-cover paths and deletes files managed by the uploads subsystem.',
  'api/controllers/auth.js': 'Adapts validated registration and login requests to the authentication service and sends the result as JSON.',
  'api/controllers/usuarios.js': 'Returns the authenticated user profile and forwards valid profile updates to the user service.',
  'errorHandler.js': 'Normalizes errors from Express and application services into a consistent HTTP error response.',
  'rateLimit.js': 'Builds separate rate limiters for login and registration using configured request limits.',
  'validate.js': 'Runs Zod request schemas, stores normalized input, and reports field validation failures.',
  'api/routes/auth.js': 'Registers the public login and registration endpoints with rate limits and request body validation.',
  'api/routes/usuarios.js': 'Registers current-user profile reads and updates behind authentication, including update payload validation.',
  'api/schemas/auth.js': 'Composes the registration and login payload schemas from the reusable user field validators.',
  'api/schemas/usuario.js': 'Defines user field requirements and the rules for editing the signed-in user profile.',
  'validation.test.js': 'Checks how request middleware accepts, normalizes, and rejects schema-constrained user input.',
  'zod.js': 'Converts Zod issues into the API’s public validation detail shape.',
  'api/.env.example': 'Lists sample settings for local API configuration, including database connectivity, authentication, and rate limits.',
  'api/AGENTS.md': 'Describes the API’s folder responsibilities, business rules, configuration, and verification conventions.',
  'api/package.json': 'Declares core API packages and scripts for startup, tests, database migrations, and demo data.',
  'iniciar_sesi_n': 'Contains the static design reference for MiniAula’s sign-in screen.',
  'mis_cursos_estudiante': 'Contains the static design reference for the student’s enrolled courses.',
  'panel_de_estudiante': 'Contains the static design reference for the student dashboard and learning progress.',
  'panel_de_instructor': 'Contains the static design reference for instructor course management and metrics.',
  'registro_de_usuario': 'Contains the static design reference for account registration and role selection.',
  'vista_de_lecci_n_y_temario': 'Contains the static design reference for lesson content and the course outline.',
  'miniaula_design_system.md': 'Documents the MiniAula interface system, including visual styling and reusable design decisions.',
  'MiniAula.postman_collection.json': 'Provides runnable Postman requests and response checks for the required API operations.',
  'nginx.conf': 'Serves the compiled frontend, handles client-side route fallback, and proxies uploaded media to the API.',
  'index.css': 'Defines shared Tailwind theme variables, typography, and global layout and motion styles.',
  'course-cover.test.js': 'Checks course-cover rendering, including media URLs and the fallback visual when cover data is unavailable.',
  'course-progress-ring.test.js': 'Tests the display and semantics of the circular progress indicator.',
  'course-progress.test.js': 'Tests how the course progress component represents completion values and labels.',
  'lesson-editor.test.js': 'Tests instructor lesson editor behavior and the form rules that vary by lesson type.',
  'lesson-video.test.js': 'Checks supported lesson video providers and their conversion to safe embeddable sources.',
};
const symbolSummaries = {
  agruparPor: 'Groups domain records by a caller-selected key for aggregate calculations.',
  calcularLeccionMayorDesercion: 'Finds the lesson with the largest learning drop-off from enrollment and completion data.',
  calcularMetricaCurso: 'Computes enrollment, completion, and learning metrics for one course.',
  construirResumen: 'Builds a combined overview from instructor course metrics.',
  construirEmbudo: 'Builds a lesson-by-lesson funnel from students reaching and completing steps.',
  construirDistribucionProgreso: 'Groups students by course completion level.',
  construirDesempenoCuestionario: 'Builds course quiz performance statistics from attempt and score records.',
  calcularAnaliticasDeCurso: 'Combines progress, funnel, quiz performance, and course metrics into the analytics result.',
  toMetricaPublica: 'Serializes the public portion of a computed instructor course metric.',
  obtenerMetricasCursos: 'Loads instructor-owned courses and combines their metrics into a dashboard result.',
  calcularMetricasDeCursos: 'Loads the data for several courses and groups it before calculating per-course metrics.',
  obtenerMetricaCurso: 'Verifies ownership and returns summary metrics for the requested course.',
  obtenerAnaliticasCurso: 'Verifies ownership and loads detailed analytics for the requested course.',
  detectarFormatoImagen: 'Identifies a supported image format from file signature bytes.',
  validarFormatoPortada: 'Rejects an upload that does not match a supported cover image format.',
  guardarPortadaPropia: 'Stores and associates a new cover after verifying that the instructor owns the course.',
  eliminarPortadaPropia: 'Clears an owned course’s cover and removes its managed local file.',
  toPreguntaDetalle: 'Serializes the complete quiz question record for the instructor view.',
  toPreguntaEstudiante: 'Serializes a student-visible quiz question without its correct answer.',
  obtenerLeccionPropia: 'Finds the lesson and verifies the instructor owns the containing course.',
  obtenerPreguntaPropia: 'Finds the question and verifies the instructor owns its lesson and course.',
  crearPreguntaPropia: 'Adds a question to an instructor-owned quiz lesson.',
  actualizarPreguntaPropia: 'Updates a quiz question after validating course ownership.',
  eliminarPreguntaPropia: 'Deletes an instructor-owned quiz question.',
  toProgreso: 'Serializes a lesson-progress record for an API response.',
  leccionAprobada: 'Determines lesson completion from saved progress or the quiz pass threshold.',
  calcularAvanceCurso: 'Computes course progress from completed content and passed quiz lessons.',
  asegurarLeccionDesbloqueada: 'Checks whether the prior lesson has been completed before allowing progress.',
  marcarLeccionContenidoCompletada: 'Persists content completion transactionally after validating enrollment and lesson sequence.',
  AppError: 'Represents a known application failure with HTTP status, machine-readable code, and details.',
  signAccessToken: 'Signs an expiring JWT for a user identity and role.',
  verifyAccessToken: 'Verifies the signature and configured claims of the supplied access token.',
  rutaPortadaLocal: 'Resolves a stored cover reference to a managed local uploads path.',
  borrarArchivoPortada: 'Removes a cover file when the reference resolves to a managed uploads path.',
  register: 'Passes the validated email, role, and account data to registration and returns the created account session.',
  login: 'Passes validated credentials to the authentication service and returns the authenticated session.',
  getMe: 'Returns the current user resolved by the authentication middleware.',
  updateMe: 'Applies validated changes to the authenticated user profile.',
  normalizeError: 'Maps application and request processing failures to the public HTTP error format.',
  errorHandler: 'Writes a normalized error response from the centralized Express error handler.',
  createRateLimiter: 'Configures request throttling and the corresponding API rejection response.',
  validate: 'Creates middleware that validates and normalizes body, path, or query input.',
  formatZodIssues: 'Formats Zod issues as public field and message pairs.',
  cursoInstancia: 'Builds a test course with Sequelize-like instance behavior and overrideable values.',
  leccionInstancia: 'Builds a test lesson linked to a course for endpoint checks.',
  inscripcionInstancia: 'Builds a test enrollment linked to a student and course.',
  cursoFalso: 'Builds a course fixture with test defaults and scenario-specific overrides.',
  cursoPublicoFalso: 'Builds a published-course fixture for testing the student-facing catalog or outline.',
  leccionFalsa: 'Builds a lesson fixture with scenario-specific type, ordering, or quiz overrides.',
  preguntaFalsa: 'Builds a quiz question fixture with configurable prompt, options, and correct choice.',
  progresoFalso: 'Builds a lesson-progress fixture with configurable completion and quiz values.',
  inscripcionFalsa: 'Builds an enrollment fixture for model stubs and progress tests.',
  prepararEscenario: 'Sets up mocked data for checking how quiz completion affects lesson progression.',
  prepararCuestionario: 'Sets up model stubs for a student quiz access scenario.',
  prepararIntento: 'Sets up mock model data for quiz attempt and grading scenarios.',
  crearDatos: 'Builds a set of related model fixtures used by the instructor test scenario.',
  leccion: 'Creates a lesson fixture for instructor analytics scenarios.',
  progreso: 'Creates a progress fixture for instructor analytics scenarios.',
  withServer: 'Starts and closes the test HTTP server around the supplied request scenario.',
  buildApp: 'Creates a small Express app for integration checks against the target middleware.',
  simularDatos: 'Configures model stubs for a course metrics aggregation scenario.',
};
const fileEntries = new Map(batches.flatMap((b) => b.files.map((f) => [f.path, f])));
const nodeType = (entry) => ({ config: 'config', docs: 'document', infra: /Dockerfile|docker-compose|nginx/.test(entry.path) ? 'service' : 'resource', data: 'schema' })[entry.fileCategory] ?? 'file';
const idForFile = (p) => (fileEntries.get(p) ? nodeType(fileEntries.get(p)) : 'file') + ':' + p;
function tagsFor(p, kind) {
  if (p.endsWith('/.gitkeep')) return ['repository', 'directory-layout', 'placeholder'];
  if (p.includes('/test/')) return ['test', p.startsWith('api/') ? 'api' : 'frontend', 'verification'];
  if (p.includes('/services/')) return ['api', 'service', /portada/.test(p) ? 'uploads' : /metrica/.test(p) ? 'analytics' : /pregunta/.test(p) ? 'quiz' : 'progress'];
  if (p.includes('/middlewares/')) return ['api', 'middleware', /rateLimit/.test(p) ? 'rate-limiting' : /errorHandler/.test(p) ? 'error-handling' : 'validation'];
  if (p.includes('/routes/')) return ['api', 'routing', 'http'];
  if (p.includes('/controllers/')) return ['api', 'api-handler', 'accounts'];
  if (p.includes('/schemas/')) return ['api', 'validation', 'zod'];
  if (p.includes('/utils/')) return ['api', 'utility', /jwt/.test(p) ? 'authentication' : /portada/.test(p) ? 'uploads' : 'validation'];
  if (/des[ií]gn|Disenos|code\.html/.test(p)) return ['documentation', 'frontend', 'design-reference'];
  if (p.includes('postman')) return ['documentation', 'api', 'postman'];
  if (kind === 'config') return ['configuration', 'api', 'development'];
  if (kind === 'document') return ['documentation', 'api', 'architecture'];
  if (p.endsWith('nginx.conf')) return ['frontend', 'deployment', 'static-hosting'];
  return ['frontend', 'stylesheet', 'design-system'];
}
const fixtures = (f) => f.path.includes('/test/');
const sortPath = (a, b) => a.localeCompare(b);
const crossCalls = [
  ['api/controllers/auth.js','register','api/services/auth.service.js','registrarUsuario'],
  ['api/controllers/auth.js','login','api/services/auth.service.js','iniciarSesion'],
  ['api/controllers/usuarios.js','updateMe','api/services/usuario.service.js','actualizarPerfil'],
  ...['api/services/metrica.service.js','api/services/portada.service.js','api/services/pregunta.service.js'].flatMap((file) => ['obtenerMetricaCurso','obtenerAnaliticasCurso','guardarPortadaPropia','eliminarPortadaPropia','obtenerLeccionPropia','obtenerPreguntaPropia'].map((caller) => [file,caller,'api/services/curso.service.js','asegurarPropiedadCurso'])),
];
const endpoints = {
  'api/routes/auth.js': [
    ['POST /api/auth/register','Creates an account and issues a session for the newly registered user.','api/controllers/auth.js','register'],
    ['POST /api/auth/login','Authenticates an existing user and issues an access token.','api/controllers/auth.js','login'],
  ],
  'api/routes/usuarios.js': [
    ['GET /api/users/me','Returns the authenticated user’s profile.','api/controllers/usuarios.js','getMe'],
    ['PUT /api/users/me','Updates permitted profile fields for the authenticated user.','api/controllers/usuarios.js','updateMe'],
  ],
};
for (const batch of batches.filter((b) => [2, 7, 11, 14].includes(b.batchIndex))) {
  const extraction = JSON.parse(fs.readFileSync(path.join(base,'tmp', 'ua-file-extract-results-' + batch.batchIndex + '.json'),'utf8'));
  assert(extraction.scriptCompleted);
  assert.equal(extraction.filesUnreadable.length, 0);
  const extracted = new Map(extraction.results.map((entry) => [entry.path, entry]));
  const nodes = new Map();
  const edges = new Map();
  const expectedImports = Object.values(batch.batchImportData).reduce((a, targets) => a + targets.length, 0);
  function addNode(node) { assert(!nodes.has(node.id), node.id); assert(node.summary && node.tags.length >= 3); nodes.set(node.id, node); }
  function addEdge(source, target, type, weight) {
    if (source !== target) edges.set([source,target,type].join('|'),{source,target,type,direction:'forward',weight});
  }
  for (const entry of batch.files) {
    const p = entry.path;
    const type = nodeType(entry);
    const basename = path.posix.basename(p);
    const dirname = path.posix.basename(path.posix.dirname(p));
    const result = extracted.get(p);
    const lines = result?.nonEmptyLines ?? entry.sizeLines;
    const complexity = lines > 200 ? 'complex' : lines >= 50 ? 'moderate' : 'simple';
    const id = idForFile(p);
    const tags = tagsFor(p, type);
    const summary = fileSummaries[p] ?? fileSummaries[basename] ?? fileSummaries[dirname] ?? (basename === '.gitkeep' ? 'Keeps the ' + dirname + ' directory present in version control.' : '');
    addNode({id,type,name:basename,filePath:p,summary,tags,complexity: basename === 'code.html' ? 'moderate' : complexity});
    for (const imp of batch.batchImportData[p] ?? []) {
      addEdge(id,idForFile(imp),'imports',0.7);
      if (fixtures(entry) && !imp.includes('/test/')) addEdge(idForFile(imp),id,'tested_by',0.5);
    }
    const exports = new Set(result?.exports?.map((item) => item.name));
    for (const [kind, symbols] of [['function',result?.functions],['class',result?.classes]]) {
      for (const symbol of symbols ?? []) {
        const size = symbol.endLine - symbol.startLine + 1;
        if (!exports.has(symbol.name) && (kind === 'function' ? size < 10 : size < 20 && (symbol.methods?.length ?? 0) < 2)) continue;
        const sid = kind + ':' + p + ':' + symbol.name;
        if (nodes.has(sid)) continue;
        const summary = symbolSummaries[symbol.name] ?? (fixtures(entry) ? 'Prepares isolated fixture state for ' + basename.replace(/\.test\.js$/, '').replaceAll('-', ' ') + ' tests.' : undefined);
        assert(summary, 'Missing summary: ' + sid);
        addNode({id:sid,type:kind,name:symbol.name,filePath:p,summary,tags,lineRange:[symbol.startLine,symbol.endLine],complexity:size > 200 ? 'complex' : size >= 50 ? 'moderate' : 'simple'});
        addEdge(id,sid,'contains',1);
        if (exports.has(symbol.name)) addEdge(id,sid,'exports',0.8);
      }
    }
    for (const call of result?.callGraph ?? []) {
      const source = 'function:' + p + ':' + call.caller;
      const target = 'function:' + p + ':' + call.callee;
      if (nodes.has(source) && nodes.has(target)) addEdge(source,target,'calls',0.8);
    }
    for (const [method,summary,handlerPath,handler] of endpoints[p] ?? []) {
      const eid = 'endpoint:' + p + ':' + method.replace(' ', '-');
      addNode({id:eid,type:'endpoint',name:method,filePath:p,summary,tags:['api','endpoint','accounts'],complexity:'simple'});
      addEdge(id,eid,'contains',1);
      addEdge(eid,'function:' + handlerPath + ':' + handler,'calls',0.8);
    }
  }
  const contextual = [
    ['api/.env.example','api/config/env.js','configures',0.6],
    ['api/AGENTS.md','api/app.js','documents',0.5],
    ['api/package.json','api/index.js','configures',0.6],
    ['web/nginx.conf','web/Dockerfile','related',0.5],
    ['web/nginx.conf','web/index.html','serves',0.7],
    ['web/nginx.conf','api/index.js','routes',0.6],
    ['docs/postman/MiniAula.postman_collection.json','api/routes/index.js','documents',0.5],
    ['docs/MiniAula_Disenos_Revisados/miniaula_design_system.md','web/src/index.css','documents',0.5],
    ['docs/MiniAula_Disenos_Revisados/iniciar_sesi_n/code.html','web/src/pages/auth/LoginPage.jsx','related',0.5],
    ['docs/MiniAula_Disenos_Revisados/registro_de_usuario/code.html','web/src/pages/auth/RegisterPage.jsx','related',0.5],
    ['docs/MiniAula_Disenos_Revisados/mis_cursos_estudiante/code.html','web/src/pages/student/MyCoursesPage.jsx','related',0.5],
    ['docs/MiniAula_Disenos_Revisados/panel_de_estudiante/code.html','web/src/pages/student/DashboardPage.jsx','related',0.5],
    ['docs/MiniAula_Disenos_Revisados/panel_de_instructor/code.html','web/src/pages/instructor/MyCoursesPage.jsx','related',0.5],
    ['docs/MiniAula_Disenos_Revisados/vista_de_lecci_n_y_temario/code.html','web/src/pages/student/LessonPage.jsx','related',0.5],
  ];
  for (const [from,to,type,weight] of contextual) {
    if (nodes.has(idForFile(from)) && fileEntries.has(to)) addEdge(idForFile(from),idForFile(to),type,weight);
  }
  for (const [from,caller,to,callee] of crossCalls) {
    const source = 'function:' + from + ':' + caller;
    const isActualCall = extracted.get(from)?.callGraph?.some((c) => c.caller === caller && c.callee === callee);
    const neighbor = batch.neighborMap?.[from]?.find?.((n) => n.path === to);
    if (nodes.has(source) && isActualCall && neighbor?.symbols?.includes(callee)) addEdge(source,'function:' + to + ':' + callee,'calls',0.8);
  }
  assert.equal([...edges.values()].filter((e) => e.type === 'imports').length,expectedImports);
  assert.equal(batch.files.filter((file) => nodes.has(idForFile(file.path))).length,batch.files.length);
  const partition = Math.ceil(Math.max(nodes.size / 60,edges.size / 120,1));
  const sorted = batch.files.map((file) => file.path).sort(sortPath);
  const chunkSize = Math.ceil(sorted.length / partition);
  const filenames = [];
  for (let offset=0; offset<sorted.length; offset+=chunkSize) {
    const paths = new Set(sorted.slice(offset,offset+chunkSize));
    const fragmentNodes = [...nodes.values()].filter((node) => paths.has(node.filePath));
    const localIds = new Set(fragmentNodes.map((node)=>node.id));
    const fragmentEdges = [...edges.values()].filter((edge) => localIds.has(edge.source));
    // A tested_by edge is attributed to a production node. Preserve those whose source lives outside this batch in the first shard.
    if (offset === 0) fragmentEdges.push(...[...edges.values()].filter((edge) => !nodes.has(edge.source)));
    const filename = 'batch-' + batch.batchIndex + (partition > 1 ? '-part-' + (offset/chunkSize+1) : '') + '.json';
    const outputPath = path.join(base,'intermediate',filename);
    fs.writeFileSync(outputPath, JSON.stringify({nodes:fragmentNodes,edges:fragmentEdges},null,2) + '\n');
    const saved = JSON.parse(fs.readFileSync(outputPath,'utf8'));
    assert.equal(saved.nodes.length,fragmentNodes.length);
    assert.equal(saved.edges.length,fragmentEdges.length);
    for (const edge of saved.edges) {
      for (const end of [edge.source,edge.target]) {
        if (nodes.has(end)) continue;
        if (fileEntries.has(end.slice(end.indexOf(':')+1))) continue;
        const neighbor = end.match(/^(function|class):(.+):([^:]+)$/);
        assert(neighbor && fileEntries.has(neighbor[2]), end);
      }
    }
    filenames.push(filename);
  }
  console.log('Batch',batch.batchIndex, batch.files.length + ' files',nodes.size + ' nodes',edges.size + ' edges',expectedImports + ' imports',filenames.join(', '));
}
