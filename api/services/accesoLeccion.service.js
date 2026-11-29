import { Inscripcion, Leccion } from '../models/index.js';
import { AppError } from '../utils/errors.js';

export const ACCESO_LECCION = 'acceder a sus lecciones';
export const ACCESO_CUESTIONARIO = 'rendir este cuestionario';
export const ACCESO_PROGRESO = 'registrar tu progreso';

export async function obtenerAccesoLeccion(estudianteId, leccionId, accion, transaction) {
  const opciones = transaction ? { transaction } : {};
  const leccion = await Leccion.findByPk(leccionId, opciones);

  if (!leccion) {
    throw new AppError(404, 'LECCION_NO_ENCONTRADA', 'La lección no existe.');
  }

  const inscripcion = await Inscripcion.findOne({
    where: { estudianteId, cursoId: leccion.cursoId },
    ...opciones,
  });

  if (!inscripcion) {
    throw new AppError(403, 'NO_INSCRITO', `Debes estar inscrito en el curso para ${accion}.`);
  }

  return { leccion, inscripcion };
}
