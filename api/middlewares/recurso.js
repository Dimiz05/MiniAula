import { Curso } from '../models/index.js';
import { obtenerAccesoLeccion } from '../services/acceso-leccion.service.js';
import { asegurarPropiedadCurso } from '../services/curso.service.js';
import { obtenerLeccionPropia, obtenerPreguntaPropia } from '../services/pregunta.service.js';
import { validarFormatoPortada } from '../services/portada.service.js';

export async function exigirCursoPropio(request, _response, next) {
  const curso = await Curso.findByPk(request.validated.params.id);
  asegurarPropiedadCurso(curso, request.usuario.id);
  next();
}

export function validarImagenPortada(request, _response, next) {
  validarFormatoPortada(request.body);
  next();
}

export async function exigirLeccionPropia(request, _response, next) {
  await obtenerLeccionPropia(request.usuario.id, request.validated.params.id);
  next();
}

export async function exigirPreguntaPropia(request, _response, next) {
  await obtenerPreguntaPropia(request.usuario.id, request.validated.params.id);
  next();
}

export function exigirInscripcionEnLeccion(accion) {
  return async (request, _response, next) => {
    await obtenerAccesoLeccion(request.usuario.id, request.validated.params.id, accion);
    next();
  };
}
