const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const batches = JSON.parse(fs.readFileSync('.ua/intermediate/batches.json')).batches;
const assigned = new Set([4,12,13,15]);
const inventory = new Map(batches.flatMap(b => b.files).map(f => [f.path, f]));

const descriptions = {
  'Alert.jsx': ['Presents feedback with semantic alert or status roles and visual variants.', 'component feedback accessibility'],
  'AuthIllustration.jsx': ['Chooses the original authentication illustration according to the current screen and account role.', 'component authentication illustrations'],
  'AuthShell.jsx': ['Provides the shared authentication page layout with role-specific illustration, copy, and footer content.', 'component authentication layout'],
  'Button.jsx': ['Renders a styled button or link with visual variants, loading state, and optional icons.', 'component actions accessibility'],
  'Card.jsx': ['Defines a reusable card surface with configurable wrapper, padding, elevation, and interaction styling.', 'component layout styling'],
  'ConfirmDialog.jsx': ['Wraps native dialog modality to confirm an action and restore focus to the previously active element.', 'component dialog accessibility'],
  'CourseCard.jsx': ['Composes a course cover, description, metadata, and action into a reusable course summary card.', 'component catalog courses'],
  'CourseCover.jsx': ['Resolves course-cover URLs and falls back to an icon when no usable image loads.', 'component courses media'],
  'CoursePagination.jsx': ['Shows numbered course pages with accessible previous and next controls and compact ellipses.', 'component courses pagination'],
  'CourseProgressRing.jsx': ['Normalizes course completion data and renders the result as a progress ring with a textual milestone.', 'component learning progress'],
  'FormActions.jsx': ['Groups related form actions with optional status and busy-state messaging.', 'component form accessibility'],
  'FormField.jsx': ['Links a label, hint, validation error, and input while supporting password visibility controls.', 'component validation accessibility'],
  'Icon.jsx': ['Displays a Material Symbols glyph for use by other interface components.', 'component icon styling'],
  'Logo.jsx': ['Renders the MiniAula brand link and logo with an optional instructor label.', 'component navigation branding'],
  'RowActions.jsx': ['Opens a compact contextual menu for row actions and manages dismissal and focus.', 'component actions accessibility'],
  'ScrollToTop.jsx': ['Resets scrolling on path changes without resetting position for filter-only URL changes.', 'component navigation scrolling'],
  'SiteLayout.jsx': ['Provides the application shell with role-aware navigation, an outlet for route content, and the footer.', 'component navigation authentication'],
  'StatCard.jsx': ['Presents a metric with an icon, label, supporting detail, and visual tone.', 'component metric dashboard'],
  'formControl.js': ['Exports a shared class for consistent styling of form inputs.', 'utility form styling'],
  'useAuth.jsx': ['Coordinates persisted authentication, token propagation to the HTTP client, and the session context consumed by routes.', 'hook context authentication'],
  'useFetch.js': ['Runs and refreshes an asynchronous loader while tracking data, loading, and failure.', 'hook requests state'],
  'main.jsx': ['Mounts the React application with the browser router, authentication provider, and global stylesheet.', 'entry-point react routing'],
  'CatalogPage.jsx': ['Renders published courses with URL-backed filtering, server pagination, and cancellable title suggestions.', 'page catalog search pagination'],
  'HomePage.jsx': ['Presents the landing page, learning workflow, and instructor invitation with session-aware main actions.', 'page landing learning'],
  'NotFoundPage.jsx': ['Shows a fallback page with links out of unmatched application routes.', 'page routing navigation'],
  'LoginPage.jsx': ['Validates credentials, starts an authenticated session, and routes the user to a permitted destination.', 'page authentication login'],
  'ProfilePage.jsx': ['Displays and edits the signed-in user’s profile, with validation and account actions.', 'page authentication profile'],
  'RegisterPage.jsx': ['Registers students and instructors, preselects the role from a supported URL parameter, and opens the corresponding panel.', 'page authentication registration'],
  'web/.env.example': ['Provides a shareable Vite API-base setting for local frontend configuration.', 'configuration frontend environment'],
  'web/AGENTS.md': ['Documents local frontend development conventions for architecture, tooling, and verification.', 'documentation frontend development'],
  'web/index.html': ['Defines the browser entry document, font links, metadata, and React mount point.', 'markup frontend entry-point'],
  'web/package.json': ['Declares frontend dependencies and the development, build, preview, and test commands.', 'configuration frontend build-system'],
  '.atl/.skill-registry.cache.json': ['Stores a cached revision for the project’s local skill registry.', 'configuration tooling registry'],
  '.atl/skill-registry.md': ['Lists local tooling skills and their available workflow entry points.', 'documentation tooling registry'],
  'create-usuarios': ['Creates user accounts with unique email addresses, password hashes, and a student or instructor role.', 'database migration authentication'],
  'create-cursos': ['Creates the course catalog table with an instructor relationship and publication status.', 'database migration courses'],
  'create-lecciones': ['Creates ordered course lessons with content and video fields or a quiz pass mark.', 'database migration lessons'],
  'create-preguntas': ['Creates multiple-choice questions with stored options and correct-option indexes linked to lessons.', 'database migration quizzes'],
  'create-inscripciones': ['Creates student-course enrollments with a uniqueness constraint for each student and course pair.', 'database migration enrollment'],
  'create-progresos': ['Creates per-enrollment lesson completion and quiz-attempt records, with one record per lesson and enrollment.', 'database migration progress'],
  'add-portada-cursos': ['Adds a course-cover field to the existing course catalog table.', 'database migration media'],
  'api/test/setup.js': ['Supplies isolated test defaults for database connection, JWT verification, hashing, and allowed origins.', 'test configuration isolation'],
  'routes.test.js': ['Uses server-rendered routing and in-memory session storage to test public pages, account flows, and role guards.', 'test routing authentication'],
  'scroll-to-top.test.js': ['Checks that scrolling resets on path navigation and remains stable when only search parameters change.', 'test navigation scrolling'],
  'vite.config.js': ['Enables React and Tailwind, and forwards local API and upload requests to the backend in development.', 'configuration frontend proxy'],
};
const visualSpecs = {
  anal_ticas_del_curso: 'Static design reference for the instructor’s course analytics and completion views.',
  cat_logo_de_cursos: 'Static design reference for filtering and browsing the public course catalog.',
  cuestionario_y_resultados: 'Static design reference for answering a questionnaire and viewing the outcome.',
  detalle_del_curso: 'Static design reference for the course summary, lesson outline, and enrollment action.',
  editor_de_curso_y_lecciones: 'Static design reference for instructor course metadata and lesson editing.',
};
const symbols = {
  pageNumbers: 'Selects visible page numbers around the current page while retaining the first and last pages.',
  normalizarProgresoCurso: 'Coerces progress inputs to finite numbers and normalizes their ranges for display.',
  resetScroll: 'Immediately moves a scroll-capable window back to the top.',
  debeReiniciarScroll: 'Checks whether the pathname changed enough to justify resetting scroll.',
  AuthProvider: 'Restores and persists sessions and exposes registration, login, logout, and profile refresh through context.',
  useAuth: 'Reads the current authentication context and checks that a provider exists.',
  CatalogFilterGroup: 'Presents a labeled group of selectable catalog filter values.',
  SectionHeading: 'Renders a landing-page section title with supporting context.',
  LessonRow: 'Displays a lesson with a completed, current, or locked state.',
  RouteRow: 'Represents one item in the guided learning preview.',
  RoutePanel: 'Shows the sample learning route and progress in the signed-in hero.',
  HeroCopy: 'Presents session-aware landing content and actions for visitors or learners.',
  resolveDestination: 'Selects a safe post-login destination based on the current role and the original requested path.',
  getInitials: 'Derives a short avatar label from the name used in the account profile.',
  formatDate: 'Formats a profile date for the local interface.',
  createMemoryStorage: 'Provides a Map-backed implementation of browser storage for route tests.',
};
function typeFor(f) {
  if (f.path.endsWith('/vite.config.js')) return 'file';
  return {config:'config', docs:'document', infra:'service'}[f.fileCategory] ?? 'file';
}
function migrationTopic(p) {
  return /\/\d+-(create-[a-z]+|add-portada-cursos)\.js$/.exec(p)?.[1];
}
function detail(f) {
  const name = path.posix.basename(f.path);
  const entry = descriptions[f.path] ?? descriptions[migrationTopic(f.path)] ?? descriptions[name];
  if (entry) return [entry[0], entry[1].split(' ')];
  if (name === '.gitkeep') {
    const directory = path.posix.basename(path.posix.dirname(f.path));
    return ['Preserves the ' + directory + ' directory in version control.', ['repository', 'placeholder', 'structure']];
  }
  const summary = visualSpecs[f.path.split('/').at(-2)];
  assert.ok(summary, 'Missing summary for ' + f.path);
  return [summary, ['documentation','design-reference','markup']];
}
function baseId(f) { return typeFor(f) + ':' + f.path; }
const complexity = (n) => n < 50 ? 'simple' : n <= 200 ? 'moderate' : 'complex';
const tested = {
  'web/test/routes.test.js': ['web/src/routes/AppRoutes.jsx','web/src/hooks/useAuth.jsx','web/src/services/session.js'],
  'web/test/scroll-to-top.test.js': ['web/src/components/ScrollToTop.jsx'],
};
const related = {
  'web/.env.example': [['configures','web/src/config/http.js',0.6]],
  'web/index.html': [['depends_on','web/src/main.jsx',0.6]],
  'web/package.json': [['configures','web/vite.config.js',0.6]],
  'web/vite.config.js': [['configures','web/src/main.jsx',0.6],['routes','api/app.js',0.6]],
  'docs/MiniAula_Disenos_Revisados/anal_ticas_del_curso/code.html': [['documents','web/src/pages/instructor/AnalyticsPage.jsx',0.5]],
  'docs/MiniAula_Disenos_Revisados/cat_logo_de_cursos/code.html': [['documents','web/src/pages/CatalogPage.jsx',0.5]],
  'docs/MiniAula_Disenos_Revisados/detalle_del_curso/code.html': [['documents','web/src/pages/CourseDetailPage.jsx',0.5]],
  'docs/MiniAula_Disenos_Revisados/editor_de_curso_y_lecciones/code.html': [['documents','web/src/pages/instructor/CourseEditorPage.jsx',0.5]],
};
function chooseFunctions(f) {
  return (f.functions ?? []).filter(s => s.endLine - s.startLine + 1 >= 10 || (f.exports ?? []).some(ex => ex.name === s.name));
}

for (const batch of batches.filter(b => assigned.has(b.batchIndex))) {
  const n = batch.batchIndex;
  const ext = JSON.parse(fs.readFileSync('.ua/tmp/ua-file-extract-results-' + n + '.json'));
  assert.ok(ext.scriptCompleted);
  assert.equal(ext.filesUnreadable.length, 0);
  const extraction = new Map(ext.results.map(f => [f.path, f]));
  const nodes = [];
  const edges = new Map();
  const edge = (source,target,type,weight) => {
    if (source === target) return;
    const value = {source,target,type,direction:'forward',weight};
    edges.set([source,target,type].join('|'),value);
  };
  for (const f of batch.files) {
    const extracted = extraction.get(f.path);
    const [summary, tags] = detail(f);
    const type = typeFor(f), id = baseId(f);
    nodes.push({id,type,name:path.posix.basename(f.path),filePath:f.path,summary,tags,complexity:complexity(extracted?.nonEmptyLines ?? f.sizeLines)});
    for (const target of batch.batchImportData[f.path] ?? []) {
      assert.ok(inventory.has(target), target);
      edge(id,baseId(inventory.get(target)),'imports',0.7);
    }
    const mig = migrationTopic(f.path);
    for (const s of chooseFunctions(extracted ?? {})) {
      const symbolId = 'function:' + f.path + ':' + s.name;
      const symbolSummary = symbols[s.name] ?? (mig
        ? (s.name === 'up' ? summary : 'Reverses the schema changes for this migration.')
        : summary);
      nodes.push({id:symbolId,type:'function',name:s.name,filePath:f.path,lineRange:[s.startLine,s.endLine],summary:symbolSummary,tags,complexity:complexity(s.endLine - s.startLine + 1)});
      edge(id,symbolId,'contains',1);
      if (extracted.exports?.some(ex => ex.name === s.name)) edge(id,symbolId,'exports',0.8);
    }
    if (mig) {
      const table = mig.replace(/^create-/,'');
      if (mig === 'add-portada-cursos') {
        edge(id,'table:api/migrations/20261118000200-create-cursos.js:cursos','migrates',0.7);
      } else {
        const tableId = 'table:' + f.path + ':' + table;
        nodes.push({id:tableId,type:'table',name:table,filePath:f.path,summary,tags,complexity:'simple'});
        edge(id,tableId,'migrates',0.7);
      }
    }
    for (const check of tested[f.path] ?? []) if (inventory.has(check)) edge(id,baseId(inventory.get(check)),'tested_by',0.5);
    for (const [type,target,weight] of related[f.path] ?? []) if (inventory.has(target)) edge(id,baseId(inventory.get(target)),type,weight);
  }
  const knownIds = new Set(nodes.map(node => node.id));
  for (const f of ext.results) {
    const available = new Map();
    for (const s of chooseFunctions(f)) available.set(s.name,'function:' + f.path + ':' + s.name);
    for (const target of batch.batchImportData[f.path] ?? []) {
      const neighbor = (batch.neighborMap[f.path] ?? []).find(item => item.path === target);
      const exported = extraction.get(target)?.exports?.map(x => x.name) ?? neighbor?.symbols ?? [];
      for (const symbol of exported) {
        const symbolId = 'function:' + target + ':' + symbol;
        if (!knownIds.has(symbolId) && !neighbor) continue;
        if (available.has(symbol)) {
          if (available.get(symbol) !== symbolId) available.set(symbol,null);
        } else available.set(symbol,symbolId);
      }
    }
    for (const call of f.callGraph ?? []) {
      const source = 'function:' + f.path + ':' + call.caller;
      const target = available.get(call.callee);
      if (knownIds.has(source) && target) edge(source,target,'calls',0.8);
    }
  }
  assert.equal(nodes.length, knownIds.size);
  const output = [...edges.values()];
  assert.equal(output.filter(e => e.type === 'imports').length,Object.values(batch.batchImportData).flat().length);
  assert.equal(new Set(nodes.map(x=>x.filePath)).size,batch.files.length);
  const count = Math.ceil(Math.max(nodes.length / 60, output.length / 120));
  const files = [...batch.files].sort((a,b) => a.path.localeCompare(b.path));
  const chunk = Math.ceil(files.length / count);
  let parts = 0;
  for(let start=0;start<files.length;start+=chunk) {
    parts++;
    const paths = new Set(files.slice(start,start+chunk).map(f=>f.path));
    const partNodes = nodes.filter(x=>paths.has(x.filePath));
    const partIds = new Set(partNodes.map(node=>node.id));
    const partEdges = output.filter(x=>partIds.has(x.source));
    const outputPath = '.ua/intermediate/batch-' + n + (count > 1 ? '-part-' + parts : '') + '.json';
    fs.writeFileSync(outputPath,JSON.stringify({nodes:partNodes,edges:partEdges},null,2)+'\n','utf8');
    const saved = JSON.parse(fs.readFileSync(outputPath));
    assert.equal(saved.nodes.length,partNodes.length);
    assert.equal(saved.edges.length,partEdges.length);
  }
  console.log('Batch',n, {files:batch.files.length,parts,nodes:nodes.length,edges:output.length,imports:output.filter(e=>e.type==='imports').length,parserFallback:ext.filesSkipped.length});
}
