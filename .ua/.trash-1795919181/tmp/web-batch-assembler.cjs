const fs = require('node:fs');
const path = require('node:path');
const batches = require('../intermediate/batches.json');
const inventory = require('../intermediate/scan-result.json');
const fileTypes = new Map(inventory.files.map(f => [f.path,
  /^docs\/postman\//.test(f.path) ? 'document' :
  /(?:^|\/)Dockerfile$/.test(f.path) ? 'service' :
  /docker-compose\./.test(f.path) ? 'service' :
  f.fileCategory === 'docs' ? 'document' :
  ['infra', 'config', 'data'].includes(f.fileCategory) ? 'config' : 'file',
]));
const fileId = p => (fileTypes.get(p) || 'file') + ':' + p;
const summary = {
  'web/src/components/CourseProgress.jsx': 'Presents course completion with a normalized percentage and a progress indicator.',
  'web/src/components/LessonOutline.jsx': 'Renders ordered lesson links with lesson type and pending, available, or completed states.',
  'web/src/components/LessonVideo.jsx': 'Resolves video sources and renders a supported embedded or direct video player.',
  'web/src/components/QuizAttempt.jsx': 'Builds the student quiz UI, collects answers, and distinguishes the most recent grade from the cumulative passing result.',
  'web/src/config/http.js': 'Provides the frontend HTTP client with credential headers, cancellation, response parsing, and normalized API errors.',
  'web/src/pages/CourseDetailPage.jsx': 'Shows public course details, checks student enrollment, and upgrades the lesson outline to private progression states.',
  'web/src/pages/instructor/StudentsList.jsx': 'Shows instructors a roster for their selected course and formats enrollment dates.',
  'web/src/pages/instructor/lessonForm.js': 'Validates content and quiz lesson forms and computes revised lesson order.',
  'web/src/pages/student/LessonPage.jsx': 'Loads the current lesson and enrollment outline and renders content or quiz UI subject to access results.',
  'web/src/pages/student/dashboardStats.js': 'Aggregates the student’s enrolled and completed course metrics.',
  'web/src/services/auth.service.js': 'Maps authentication and profile form actions onto REST requests.',
  'web/src/services/inscripcion.service.js': 'Requests enrollments and instructor rosters, and normalizes enrollment and progress data for the UI.',
  'web/src/services/leccion.service.js': 'Requests lessons, outlines, quiz attempts, completion, and instructor lesson edits.',
  'web/src/services/pregunta.service.js': 'Sends instructor actions for questions and quiz configuration to the API.',
  'web/src/utils/courseError.js': 'Translates course API errors into messages suitable for course workflows.',
  'web/src/utils/initials.js': 'Derives display initials from names for avatar fallbacks.',
  'web/src/utils/lessonState.js': 'Normalizes lesson state, maps blocked or unenrolled errors, and identifies lesson navigation targets.',
  'web/src/utils/media.js': 'Normalizes API-hosted asset URLs and classifies supported video sources.',
  'web/src/utils/quizState.js': 'Normalizes server attempt data and converts UI answer selection into the attempt payload.',
  'web/test/auth-api.test.js': 'Tests REST client calls for login, registration, profile updates, and authentication error handling.',
  'web/test/catalog-suggestions.test.js': 'Checks the suggestion request query, public access, and cancellation behavior.',
  'web/test/course-error.test.js': 'Checks display message selection for course API errors.',
  'web/test/course-students.test.js': 'Checks instructor roster requests and roster rendering.',
  'web/test/dashboard-stats.test.js': 'Checks student learning metrics derived from enrollment progress.',
  'web/test/inscripciones-frontend.test.js': 'Checks enrollment requests, duplicate enrollment handling, and progress normalization.',
  'web/test/instructor-lessons.test.js': 'Checks instructor lesson services and validation and ordering helpers.',
  'web/test/instructor-questions.test.js': 'Checks instructor question services and quiz form validation.',
  'web/test/lesson-view.test.js': 'Checks student lesson access presentation, navigation, and outline states.',
  'web/test/quiz-attempt.test.js': 'Checks quiz operation requests and feedback, including failed retries after a passing grade.',
  'web/src/pages/instructor/AnalyticsOverview.jsx': 'Composes enrollment, retention, progress, and quiz performance visualizations for one course.',
  'web/src/pages/instructor/AnalyticsPage.jsx': 'Loads instructor analytics based on the selected owned course and provides loading, empty, and error states.',
  'web/src/pages/instructor/CourseEditorPage.jsx': 'Implements create and edit flows for owned courses and presents lesson management for an existing course.',
  'web/src/pages/instructor/CoverField.jsx': 'Handles cover image preview, selection, drag and drop, and upload or removal feedback.',
  'web/src/pages/instructor/InstructorMetrics.jsx': 'Renders an instructor’s summary metrics and course performance panels.',
  'web/src/pages/instructor/LessonEditor.jsx': 'Renders lesson authoring forms and manages lesson creation, updates, deletion, and reordering.',
  'web/src/pages/instructor/MyCoursesPage.jsx': 'Lists and filters instructor-owned courses, presents course metrics, and exposes course lifecycle actions.',
  'web/src/pages/instructor/QuestionEditor.jsx': 'Renders question editing fields and handles instructor question creation, changes, and deletion.',
  'web/src/pages/instructor/analytics.js': 'Derives visualization lengths and course analytics summary labels from API measurements.',
  'web/src/pages/instructor/courseForm.js': 'Validates course fields and cover uploads and selects actions for a course’s current state.',
  'web/src/pages/instructor/panelMetrics.js': 'Formats instructor metric values and the description of student drop-off.',
  'web/src/pages/instructor/quizForm.js': 'Validates questions and passing scores and maps server errors to quiz editing fields.',
  'web/src/pages/student/DashboardPage.jsx': 'Displays the student’s learning summary, enrollment status, and recommended catalog courses.',
  'web/src/pages/student/MyCoursesPage.jsx': 'Loads student enrollments and displays a paginated list with completion indicators.',
  'web/src/pages/student/RecommendedCourses.jsx': 'Renders a responsive, horizontally navigable row of recommended course cards.',
  'web/src/routes/AppRoutes.jsx': 'Registers public, student, instructor, and guest-only React Router branches.',
  'web/src/routes/guards.jsx': 'Implements session and role-based client route access, plus redirection of authenticated guests.',
  'web/src/services/curso.service.js': 'Builds catalog filters and communicates with public course and instructor course endpoints.',
  'web/src/services/session.js': 'Reads, validates, writes, and clears the browser-persisted authentication session.',
  'web/src/utils/catalogParams.js': 'Builds shareable catalog filter URLs and keeps requested pages within valid bounds.',
  'web/src/utils/catalogParams.test.js': 'Tests catalog parameter serialization and page bounds.',
  'web/src/utils/coursePagination.js': 'Slices course listings into pages and clamps navigation to the available range.',
  'web/src/utils/validation.js': 'Validates profile and authentication fields and converts backend issues into field errors.',
  'web/test/course-cover-field.test.js': 'Checks cover selection UX and image preview rendering.',
  'web/test/instructor-analytics.test.js': 'Checks instructor course analytics rendering, chart summaries, and student drop-off messaging.',
  'web/test/instructor-courses.test.js': 'Checks private instructor course requests, lifecycle actions, and form rules.',
  'web/test/instructor-panel.test.js': 'Checks dashboard summary presentation and instructor metrics requests.',
  'web/test/ui-components.test.js': 'Checks reusable course cards, feedback dialogs, buttons, and pagination controls.',
  'web/.dockerignore': 'Excludes local files, dependencies, generated bundles, and tests from the frontend container build context.',
  'web/Dockerfile': 'Builds the frontend with Node and Vite, then serves the static bundle from Nginx with a health check.',
};
const symbolSummary = {
  ApiError: 'Carries an API error code, HTTP status, message, and optional structured validation details.',
  apiRequest: 'Sends a request to the API, optionally attaches the access token, and normalizes failed responses.',
  QuizResultado: 'Shows the latest attempt score separately from cumulative approval and best grade.',
  QuizAttempt: 'Owns quiz loading, answer selection, and attempt submission state.',
  CourseDetailPage: summary['web/src/pages/CourseDetailPage.jsx'],
  LessonPage: summary['web/src/pages/student/LessonPage.jsx'],
  AppRoutes: summary['web/src/routes/AppRoutes.jsx'],
  DashboardPage: summary['web/src/pages/student/DashboardPage.jsx'],
  RecommendedCourses: summary['web/src/pages/student/RecommendedCourses.jsx'],
  validarQuiz: 'Validates quiz settings, especially the allowed minimum passing score.',
  listarCursos: 'Fetches published courses with pagination, category, title query, and level filters.',
  sugerirCursos: 'Fetches a short list of catalog suggestions and supports cancellation while typing.',
  reordenarLecciones: 'Sends the ordered lesson identifiers for a course to the instructor endpoint.',
  normalizarIntento: 'Coerces fields in the attempt payload and preserves current and best grade separately.',
  calcularResumenAprendizaje: 'Calculates enrollment and completion counts from the student’s course list.',
  paginarCursos: summary['web/src/utils/coursePagination.js'],
  RequireStudent: 'Allows student accounts and redirects other roles out of student-only routes.',
  RequireInstructor: 'Allows instructor accounts and redirects other roles to their profile.',
  GuestOnly: 'Restricts guest routes and redirects authenticated users to the appropriate dashboard.',
  RequireAuth: 'Requires an authenticated session and preserves the requested path for post-login navigation.',
};
function tags(p) {
  if (p.includes('.test.')) return ['frontend', 'testing', p.includes('instructor') ? 'instructor' : 'verification'];
  if (p.endsWith('Dockerfile') || p.endsWith('.dockerignore')) return ['frontend', 'docker', 'deployment'];
  const role = p.includes('/instructor/') ? 'instructor' : p.includes('/student/') ? 'student' : 'shared';
  const kind = p.includes('/services/') ? 'api-client' : p.includes('/routes/') ? 'routing' : p.endsWith('.jsx') ? 'react' : 'utility';
  return ['frontend', role, kind];
}
const complexity = (n) => n > 200 ? 'complex' : n >= 50 ? 'moderate' : 'simple';
function generatedSymbolSummary(name, description) {
  const english = name.replace(/([a-z])([A-Z])/g, '$1 $2');
  const replacements = {
    formatear: 'Format', validar: 'Validate', listar: 'List', obtener: 'Load', crear: 'Create', actualizar: 'Update', eliminar: 'Remove',
    calcular: 'Calculate', construir: 'Build', normalizar: 'Normalize', analizar: 'Inspect', describir: 'Describe',
    seleccionar: 'Select', quitar: 'Remove', reordenar: 'Reorder', mover: 'Move', completar: 'Complete', archivar: 'Archive',
    publicar: 'Publish', subir: 'Upload', enviar: 'Send', resolver: 'Resolve', buscar: 'Find',
  };
  const words = english.split(' ');
  const verb = replacements[words[0]];
  if (verb) return verb + ' ' + words.slice(1).join(' ').toLowerCase() + ' for this workflow.';
  return name + ' supports this workflow. ' + description;
}
for (const idx of [3, 5, 9]) {
  const batch = batches.batches.find(b => b.batchIndex === idx);
  const extraction = require('./ua-file-extract-results-' + idx + '.json');
  if (!extraction.scriptCompleted || extraction.filesUnreadable.length) throw Error('Incomplete extraction for batch ' + idx);
  const byPath = new Map(extraction.results.map(f=>[f.path,f]));
  const nodes = [], edges = [];
  const seen = new Set();
  function link(source, target, type, weight) {
    if (source === target) return;
    const key = JSON.stringify([source, target, type]);
    if (!seen.has(key)) {
      seen.add(key);
      edges.push({source, target, type, weight, direction:'forward'});
    }
  }
  const symbols = new Map();
  for (const { path:p, sizeLines, fileCategory } of batch.files) {
    const f = byPath.get(p) ?? {};
    const parent = fileId(p);
    const description = summary[p];
    if (!description) throw Error('Missing semantic summary for '+p);
    nodes.push({ id:parent, type:fileTypes.get(p), name:path.posix.basename(p), filePath:p, summary:description, complexity:complexity(f.nonEmptyLines ?? sizeLines), tags:tags(p) });
    const exported = new Set((f.exports ?? []).map(e => e.name));
    const items = new Map();
    symbols.set(p, items);
    for (const [type, entries] of [['function', f.functions], ['class', f.classes]]) {
      for (const entry of entries ?? []) {
        const count = entry.endLine - entry.startLine + 1;
        const external = exported.has(entry.name);
        if (!external && (type === 'function' ? count < 10 : count < 20 && (entry.methods?.length ?? 0) < 2)) continue;
        if (items.has(entry.name)) continue;
        const id = type+':'+p+':'+entry.name;
        items.set(entry.name,id);
        nodes.push({id, type, name:entry.name, filePath:p, lineRange:[entry.startLine,entry.endLine], summary:symbolSummary[entry.name] ?? generatedSymbolSummary(entry.name, description), complexity:complexity(count), tags:tags(p)});
        link(parent,id,'contains',1);
        if (external) link(parent,id,'exports',0.8);
      }
    }
    for (const stage of f.services ?? []) {
      const id = 'service:'+p+':'+stage.name;
      nodes.push({id,type:'service',name:stage.name,filePath:p,lineRange:[stage.startLine,stage.endLine],summary:stage.name === 'build' ? 'Installs dependencies, embeds the configured API URL, and compiles the Vite bundle.' : 'Serves the copied production bundle and checks HTTP availability on port 80.',tags:tags(p),complexity:'simple'});
      link(parent,id,'contains',1);
    }
    for (const target of batch.batchImportData[p] ?? []) {
      link(parent,fileId(target),'imports',0.7);
      if (p.includes('.test.') && !target.includes('.test.')) link(fileId(target),parent,'tested_by',0.5);
    }
  }
  for (const f of extraction.results) {
    for (const call of f.callGraph ?? []) {
      const sourceId = symbols.get(f.path)?.get(call.caller);
      if (!sourceId || !/^[a-zA-Z_$][\w$]*$/.test(call.callee)) continue;
      const local = symbols.get(f.path)?.get(call.callee);
      if (local) {
        link(sourceId,local,'calls',0.8);
        continue;
      }
      const imports = batch.batchImportData[f.path] ?? [];
      const targets = imports.flatMap(p => {
        const exact = symbols.get(p)?.get(call.callee);
        if (exact) return [exact];
        if (!symbols.has(p) && (batches.exportsByPath[p] ?? []).includes(call.callee)) {
          const neighbor = batch.neighborMap[f.path]?.find(n => n.path === p);
          if (neighbor?.symbols.includes(call.callee)) return ['function:'+p+':'+call.callee];
        }
        return [];
      });
      if (targets.length === 1) link(sourceId,targets[0],'calls',0.8);
    }
  }
  if(idx === 9) {
    link(fileId('web/Dockerfile'), fileId('web/.dockerignore'), 'depends_on', 0.6);
    link('service:web/Dockerfile:nginx','service:web/Dockerfile:build','depends_on',0.6);
    link('service:web/Dockerfile:nginx',fileId('web/index.html'),'serves',0.5);
  }
  const expectedImports = batch.files.reduce((n,f)=>n+(batch.batchImportData[f.path]?.length ?? 0),0);
  if (edges.filter(e=>e.type==='imports').length !== expectedImports) throw Error('Dropped import edge: '+idx);
  if (batch.files.some(f=>!nodes.some(n=>n.id===fileId(f.path)))) throw Error('Dropped file: '+idx);
  if(new Set(nodes.map(n=>n.id)).size!==nodes.length) throw Error('Duplicate node: '+idx);
  const parts = Math.ceil(Math.max(nodes.length/60, edges.length/120));
  const output = (suffix,data) => fs.writeFileSync('.ua/intermediate/batch-'+idx+suffix+'.json',JSON.stringify(data,null,2));
  if(parts<=1) output('',{nodes,edges});
  else {
    const ordered=batch.files.map(f=>f.path).sort();
    const groupSize=Math.ceil(ordered.length/parts);
    const representedEdges=new Set();
    for(let i=0;i<parts;i++){
      const group=new Set(ordered.slice(i*groupSize,(i+1)*groupSize));
      const subset=nodes.filter(n=>group.has(n.filePath));
      const ids=new Set(subset.map(n=>n.id));
      const subsetEdges=edges.filter(e=>ids.has(e.source)||(!nodes.some(n=>n.id===e.source)&&ids.has(e.target)));
      subsetEdges.forEach(e=>representedEdges.add(e));
      output('-part-'+(i+1),{nodes:subset, edges:subsetEdges});
    }
    if(representedEdges.size!==edges.length) throw Error('Unassigned edge: '+idx);
  }
  console.log('batch',idx,'files',batch.files.length,'nodes',nodes.length,'edges',edges.length,'imports',expectedImports);
}
