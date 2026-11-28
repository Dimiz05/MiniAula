import assert from 'node:assert/strict';
import { test } from 'node:test';
import { API_URL } from '../src/config/http.js';
import { sugerirCursos } from '../src/services/curso.service.js';

test('catalog suggestions request published courses by title and category and forward cancellation', async (t) => {
  const controller = new AbortController();
  const curso = { id: 7, titulo: 'React desde cero' };
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json({ cursos: [curso] }));

  assert.deepEqual(await sugerirCursos({ q: 'React', categoria: 'Programación', nivel: 'intermedio' }, controller.signal), [curso]);
  const [[url, options]] = request.mock.calls.map((call) => call.arguments);
  assert.equal(url.slice(API_URL.length), '/cursos?q=React&categoria=Programaci%C3%B3n&nivel=intermedio&limit=6');
  assert.equal(options.method, 'GET');
  assert.equal(options.headers.Authorization, undefined);
  assert.equal(options.signal, controller.signal);
});
