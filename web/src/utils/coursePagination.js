import { paginaDentroDeRango } from './catalogParams.js';

export const COURSES_PER_PAGE = 9;

export function paginarCursos(cursos, requestedPage) {
  const totalPages = Math.ceil(cursos.length / COURSES_PER_PAGE);
  const page = paginaDentroDeRango(requestedPage, totalPages);
  const offset = (page - 1) * COURSES_PER_PAGE;

  return {
    items: cursos.slice(offset, offset + COURSES_PER_PAGE),
    page,
    totalPages,
  };
}
