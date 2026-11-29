import { useState } from 'react';
import Alert from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import FormActions from '../../components/FormActions.jsx';
import FormField from '../../components/FormField.jsx';
import Icon from '../../components/Icon.jsx';
import { controlClass } from '../../components/formControl.js';
import {
  actualizarCuestionario,
  actualizarPregunta,
  crearPregunta,
  eliminarPregunta,
} from '../../services/pregunta.service.js';
import { toFieldErrors } from '../../utils/validation.js';
import {
  NOTA_MINIMA_POR_DEFECTO,
  quitarOpcion,
  toPreguntaErrors,
  validarNotaMinima,
  validarPregunta,
} from './quizForm.js';

const emptyPregunta = { enunciado: '', opciones: ['', ''], indiceCorrecto: -1 };

export function QuestionFields({
  values,
  errors,
  onChange,
  onChangeOpcion,
  onAddOpcion,
  onRemoveOpcion,
}) {
  return (
    <>
      <FormField
        label="Enunciado de la pregunta"
        maxLength={500}
        required
        error={errors.enunciado}
        value={values.enunciado}
        onChange={(event) => onChange('enunciado', event.target.value)}
      />

      <fieldset className="space-y-2">
        <legend className="mb-1.5 block text-label-md text-secondary">
          Opciones de respuesta <span className="text-error">*</span>
        </legend>

        {values.opciones.map((opcion, index) => {
          const esCorrecta = values.indiceCorrecto === index;

          return (
            <div
              key={index}
              className={`flex items-center gap-2 rounded-control border p-2 sm:gap-3 ${
                esCorrecta ? 'border-success bg-success-light/40' : 'border-outline bg-surface'
              }`}
            >
              <label className="flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center">
                <input
                  type="radio"
                  name="opcion-correcta"
                  checked={esCorrecta}
                  onChange={() => onChange('indiceCorrecto', index)}
                  aria-label={`Marcar opción ${index + 1} como correcta`}
                  className="h-5 w-5 accent-primary"
                />
              </label>
              <input
                type="text"
                value={opcion}
                maxLength={300}
                onChange={(event) => onChangeOpcion(index, event.target.value)}
                aria-label={`Texto de la opción ${index + 1}`}
                className={controlClass}
              />
              <button
                type="button"
                onClick={() => onRemoveOpcion(index)}
                disabled={values.opciones.length <= 2}
                aria-label={`Eliminar opción ${index + 1}`}
                title="Eliminar opción"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-error transition-colors hover:bg-error-light disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon name="delete" className="text-[18px]" />
              </button>
            </div>
          );
        })}

        {errors.opciones && (
          <p role="alert" className="text-label-sm font-medium text-error">
            {errors.opciones}
          </p>
        )}
        {errors.indiceCorrecto && (
          <p role="alert" className="text-label-sm font-medium text-error">
            {errors.indiceCorrecto}
          </p>
        )}

        <button
          type="button"
          onClick={onAddOpcion}
          className="inline-flex min-h-11 items-center gap-1 text-label-sm font-semibold text-primary hover:underline"
        >
          <Icon name="add" className="text-[16px]" />
          Añadir otra opción
        </button>
      </fieldset>
    </>
  );
}

function QuestionForm({
  values,
  errors,
  editing,
  saving,
  onChange,
  onChangeOpcion,
  onAddOpcion,
  onRemoveOpcion,
  onSubmit,
  onCancel,
}) {
  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="space-y-4 rounded-control border border-outline bg-surface-variant/30 p-4"
    >
      <QuestionFields
        values={values}
        errors={errors}
        onChange={onChange}
        onChangeOpcion={onChangeOpcion}
        onAddOpcion={onAddOpcion}
        onRemoveOpcion={onRemoveOpcion}
      />

      <FormActions flush>
        <Button type="submit" icon="save" iconPosition="start" loading={saving}>
          {saving ? 'Guardando…' : editing ? 'Guardar pregunta' : 'Crear pregunta'}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={saving}>
          Cancelar
        </Button>
      </FormActions>
    </form>
  );
}

export default function QuestionEditor({ leccion, onUpdate, onClose }) {
  const [preguntas, setPreguntas] = useState(leccion.preguntas ?? []);
  const [nota, setNota] = useState(leccion.notaMinima ?? NOTA_MINIMA_POR_DEFECTO);
  const [notaInput, setNotaInput] = useState(String(leccion.notaMinima ?? NOTA_MINIMA_POR_DEFECTO));
  const [notaError, setNotaError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [values, setValues] = useState(emptyPregunta);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savingNota, setSavingNota] = useState(false);
  const [pending, setPending] = useState(null);
  const [preguntaAEliminar, setPreguntaAEliminar] = useState(null);

  function notificar(nextPreguntas, nextNota = nota) {
    onUpdate({ ...leccion, notaMinima: nextNota, preguntas: nextPreguntas });
  }

  function abrirNueva() {
    setEditingId(null);
    setValues({ ...emptyPregunta, opciones: ['', ''] });
    setErrors({});
    setNotice(null);
    setFormOpen(true);
  }

  function abrirEdicion(pregunta) {
    setEditingId(pregunta.id);
    setValues({
      enunciado: pregunta.enunciado,
      opciones: [...pregunta.opciones],
      indiceCorrecto: pregunta.indiceCorrecto,
    });
    setErrors({});
    setNotice(null);
    setFormOpen(true);
  }

  function cerrarFormulario() {
    if (saving) return;
    setFormOpen(false);
    setEditingId(null);
    setValues({ ...emptyPregunta, opciones: ['', ''] });
    setErrors({});
  }

  function cambiarCampo(name, value) {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
    setNotice(null);
  }

  function cambiarOpcion(index, value) {
    setValues((previous) => ({
      ...previous,
      opciones: previous.opciones.map((opcion, posicion) => (
        posicion === index ? value : opcion
      )),
    }));
    setErrors((previous) => ({ ...previous, opciones: undefined }));
    setNotice(null);
  }

  function agregarOpcion() {
    setValues((previous) => ({
      ...previous,
      opciones: [...previous.opciones, ''],
    }));
    setNotice(null);
  }

  function eliminarOpcion(index) {
    setValues((previous) => ({
      ...previous,
      ...quitarOpcion(previous.opciones, previous.indiceCorrecto, index),
    }));
    setErrors((previous) => ({ ...previous, opciones: undefined, indiceCorrecto: undefined }));
    setNotice(null);
  }

  async function guardarPregunta(event) {
    event.preventDefault();
    if (saving) return;

    const { datos, errores } = validarPregunta(values);
    setErrors(errores);
    setNotice(null);

    if (Object.keys(errores).length) return;

    setSaving(true);
    try {
      const result = editingId
        ? await actualizarPregunta(editingId, datos)
        : await crearPregunta(leccion.id, datos);
      const guardada = result.pregunta;
      const next = editingId
        ? preguntas.map((pregunta) => (pregunta.id === editingId ? guardada : pregunta))
        : [...preguntas, guardada];

      setPreguntas(next);
      notificar(next);
      setNotice({
        variant: 'success',
        message: editingId ? 'Pregunta actualizada.' : 'Pregunta creada.',
      });
      setFormOpen(false);
      setEditingId(null);
      setValues({ ...emptyPregunta, opciones: ['', ''] });
      setErrors({});
    } catch (err) {
      setErrors(toPreguntaErrors(err.details));
      setNotice({ variant: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  }

  function pedirBorradoPregunta(pregunta) {
    if (pending) return;
    setPreguntaAEliminar(pregunta);
  }

  async function borrarPregunta(pregunta) {
    if (pending) return;

    setPending(`eliminar-${pregunta.id}`);
    setNotice(null);
    try {
      await eliminarPregunta(pregunta.id);
      const next = preguntas.filter((item) => item.id !== pregunta.id);
      setPreguntas(next);
      notificar(next);
      if (editingId === pregunta.id) {
        setFormOpen(false);
        setEditingId(null);
        setValues({ ...emptyPregunta, opciones: ['', ''] });
        setErrors({});
      }
      setNotice({ variant: 'success', message: 'Pregunta eliminada.' });
    } catch (err) {
      setNotice({ variant: 'error', message: err.message });
    } finally {
      setPending(null);
    }
  }

  async function guardarNota(event) {
    event.preventDefault();
    if (savingNota) return;

    const { valor, error } = validarNotaMinima(notaInput);
    setNotaError(error);
    setNotice(null);

    if (error) return;

    setSavingNota(true);
    try {
      const result = await actualizarCuestionario(leccion.id, { notaMinima: valor });
      setNota(valor);
      setNotaInput(String(valor));
      onUpdate({ ...result.leccion, preguntas });
      setNotice({ variant: 'success', message: 'Nota mínima actualizada.' });
    } catch (err) {
      const fieldErrors = toFieldErrors(err.details, ['notaMinima']);
      setNotaError(fieldErrors.notaMinima ?? null);
      setNotice({ variant: 'error', message: err.message });
    } finally {
      setSavingNota(false);
    }
  }

  return (
    <section className="space-y-5 rounded-panel border border-outline bg-surface p-5 shadow-card md:p-6">
      <header className="flex flex-col gap-3 border-b border-outline pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-label-sm font-semibold uppercase tracking-wide text-on-surface-variant">
            Editor de preguntas
          </p>
          <h3 className="break-words text-headline-sm text-secondary">{leccion.titulo}</h3>
          <p className="text-body-sm text-on-surface-variant">
            Define enunciados, opciones y marca la respuesta correcta. La calificación se
            resuelve en el servidor y nunca se envía al estudiante.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded bg-surface-variant px-2.5 py-0.5 text-label-sm font-semibold text-secondary">
            Nota mínima: {nota}/100
          </span>
          {onClose && (
            <Button variant="ghost" onClick={onClose} aria-label="Cerrar editor de preguntas">
              Cerrar
            </Button>
          )}
        </div>
      </header>

      {notice && <Alert variant={notice.variant}>{notice.message}</Alert>}

      <form
        noValidate
        onSubmit={guardarNota}
        className="flex flex-col gap-3 rounded-control border border-outline bg-surface-variant/30 p-4 sm:flex-row sm:items-end"
      >
        <FormField
          id="nota-minima-cuestionario"
          label="Nota mínima de aprobación"
          type="number"
          min={1}
          max={100}
          step={1}
          required
          hint="Valor entero entre 1 y 100."
          error={notaError}
          value={notaInput}
          onChange={(event) => {
            setNotaInput(event.target.value);
            setNotaError(null);
            setNotice(null);
          }}
          className="sm:max-w-xs"
        />
        <Button type="submit" variant="secondary" icon="save" iconPosition="start" loading={savingNota}>
          {savingNota ? 'Guardando…' : 'Guardar nota'}
        </Button>
      </form>

      {formOpen && (
        <QuestionForm
          values={values}
          errors={errors}
          editing={Boolean(editingId)}
          saving={saving}
          onChange={cambiarCampo}
          onChangeOpcion={cambiarOpcion}
          onAddOpcion={agregarOpcion}
          onRemoveOpcion={eliminarOpcion}
          onSubmit={guardarPregunta}
          onCancel={cerrarFormulario}
        />
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-body-sm text-on-surface-variant">
          {preguntas.length} {preguntas.length === 1 ? 'pregunta configurada' : 'preguntas configuradas'}
        </p>
        <Button icon="add" iconPosition="start" onClick={abrirNueva} disabled={saving || pending !== null}>
          Agregar pregunta
        </Button>
      </div>

      {preguntas.length === 0 ? (
        <div className="rounded-control border border-dashed border-outline bg-surface-variant/30 p-6 text-center">
          <p className="text-body-md font-semibold text-secondary">Todavía no hay preguntas</p>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            Agrega la primera pregunta de opción múltiple para este cuestionario.
          </p>
        </div>
      ) : (
        <ol className="space-y-3">
          {preguntas.map((pregunta, index) => (
            <li
              key={pregunta.id}
              className="flex flex-col gap-3 rounded-control border border-outline bg-surface p-4 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0">
                <p className="break-words text-label-md font-semibold text-secondary">
                  {index + 1}. {pregunta.enunciado}
                </p>
                <ul className="mt-2 space-y-1">
                  {pregunta.opciones.map((opcion, posicion) => (
                    <li
                      key={posicion}
                      className={`flex items-start gap-1.5 text-label-sm ${
                        posicion === pregunta.indiceCorrecto
                          ? 'font-semibold text-success'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      <Icon
                        name={posicion === pregunta.indiceCorrecto ? 'check_circle' : 'radio_button_unchecked'}
                        filled={posicion === pregunta.indiceCorrecto}
                        className="mt-0.5 text-[16px]"
                      />
                      <span className="break-words">{opcion}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => abrirEdicion(pregunta)}
                  disabled={pending !== null || saving}
                  aria-label={`Editar pregunta ${index + 1}`}
                  title="Editar pregunta"
                  className="flex h-11 w-11 items-center justify-center rounded-control text-on-surface-variant transition-colors hover:bg-surface-variant hover:text-secondary disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Icon name="edit" className="text-[18px]" />
                </button>
                <button
                  type="button"
                  onClick={() => pedirBorradoPregunta(pregunta)}
                  disabled={pending !== null || saving}
                  aria-label={`Eliminar pregunta ${index + 1}`}
                  title="Eliminar pregunta"
                  className="flex h-11 w-11 items-center justify-center rounded-control text-error transition-colors hover:bg-error-light disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Icon name="delete" className="text-[18px]" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <ConfirmDialog
        open={Boolean(preguntaAEliminar)}
        title="¿Eliminar esta pregunta?"
        description={`«${preguntaAEliminar?.enunciado ?? ''}» dejará de formar parte del cuestionario. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar pregunta"
        onCancel={() => setPreguntaAEliminar(null)}
        onConfirm={() => {
          const pregunta = preguntaAEliminar;
          setPreguntaAEliminar(null);
          if (pregunta) borrarPregunta(pregunta);
        }}
      />
    </section>
  );
}
