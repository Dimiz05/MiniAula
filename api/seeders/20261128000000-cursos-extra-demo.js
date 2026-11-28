import { Curso, Usuario, sequelize } from '../models/index.js';
import { crearCursoDemo } from './20261125000000-demo-data.js';

const LUCIA = 'lucia.instructora@miniaula.test';
const MATEO = 'mateo.instructor@miniaula.test';

const cursos = [
  {
    instructorEmail: LUCIA,
    titulo: 'HTML y CSS para tu primera página',
    descripcion: 'Construye una página con HTML semántico, estilos reutilizables y un diseño que se adapta a móviles.',
    categoria: 'Programación',
    nivel: 'basico',
    video: 'a_iQb1lnAEQ',
    lecciones: [
      ['Estructura y semántica', 'Define el idioma y el título del documento. Organiza la página con header, main y footer. Escribe un encabezado que describa el contenido y añade dos secciones con sus propios títulos.'],
      ['Cascada y selectores', 'Usa clases para agrupar estilos y comprueba cómo la especificidad resuelve declaraciones en conflicto. Aplica un mismo estilo a dos tarjetas y modifica solo una mediante una clase adicional.'],
      ['Modelo de caja', 'El contenido, relleno, borde y margen ocupan partes distintas de una caja. Aplica box-sizing: border-box y compara el ancho de una tarjeta antes y después de añadir relleno.'],
      ['Diseño adaptable', 'Construye primero una columna legible en una pantalla estrecha. Añade columnas cuando haya espacio, usa imágenes de ancho flexible y comprueba que no aparezca desplazamiento horizontal.'],
    ],
    preguntas: [
      ['¿Qué elemento representa el contenido principal de la página?', ['footer', 'main', 'aside'], 1],
      ['¿Qué propiedad controla el espacio entre el contenido y el borde?', ['padding', 'margin', 'gap'], 0],
      ['¿Qué conviene revisar a 375 px?', ['El nombre del archivo CSS', 'El orden de las clases', 'Que no haya desbordamiento horizontal'], 2],
    ],
  },
  {
    instructorEmail: LUCIA,
    titulo: 'Git y GitHub para trabajar en equipo',
    descripcion: 'Practica commits, ramas y pull requests con un flujo de trabajo de revisión.',
    categoria: 'Programación',
    nivel: 'basico',
    video: 'RGOj5yH7evk',
    lecciones: [
      ['Repositorio e historial', 'Crea un repositorio de práctica y revisa su estado con git status. Modifica un archivo y compara el cambio con git diff antes de registrar el primer commit.'],
      ['Preparar un commit', 'Selecciona los cambios relacionados con git add y revisa el área de preparación con git diff --cached. Describe la intención del cambio en el mensaje del commit.'],
      ['Crear una rama', 'Usa git switch -c para aislar una mejora. Haz un commit en la nueva rama y comprueba que la rama principal todavía conserva su versión anterior.'],
      ['Revisión de un pull request', 'Explica qué cambió, cómo lo probaste y qué revisar. Al dar feedback, señala un comportamiento observable y sugiere una corrección concreta.'],
    ],
    preguntas: [
      ['¿Qué comando muestra el contenido ya preparado para el commit?', ['git status', 'git diff --cached', 'git branch'], 1],
      ['¿Para qué sirve una rama de trabajo?', ['Para aislar cambios', 'Para borrar el historial', 'Para omitir la revisión'], 0],
      ['¿Qué ayuda a revisar un pull request?', ['Ocultar cambios relacionados', 'Evitar ejemplos', 'Explicar cómo se verificó el cambio'], 2],
    ],
  },
  {
    instructorEmail: LUCIA,
    titulo: 'JavaScript y manipulación del DOM',
    descripcion: 'Crea interfaces interactivas con eventos, formularios y contenido dinámico.',
    categoria: 'Programación',
    nivel: 'intermedio',
    video: '5fb2aPlgoys',
    lecciones: [
      ['Seleccionar nodos', 'El DOM representa la página como un árbol. Usa querySelector para localizar un nodo y comprueba que la consulta devuelve un resultado antes de modificarlo.'],
      ['Responder a eventos', 'Registra un manejador con addEventListener. Compara target, el elemento que originó el evento, con currentTarget, el elemento que tiene registrado el manejador.'],
      ['Crear una lista dinámica', 'Crea elementos con document.createElement y asigna texto con textContent. Añade cada elemento a una lista y verifica que el orden coincide con el arreglo de datos.'],
      ['Validar el envío de formularios', 'Escucha el evento submit del formulario. Si hay un error, evita el envío, muestra un mensaje específico y lleva el foco al campo que necesita corrección.'],
    ],
    preguntas: [
      ['¿Qué método devuelve el primer elemento que coincide con un selector?', ['querySelectorAll', 'querySelector', 'addEventListener'], 1],
      ['¿Qué propiedad asigna texto sin interpretarlo como HTML?', ['textContent', 'innerHTML', 'outerHTML'], 0],
      ['¿Qué evento permite detectar el envío con botón o teclado?', ['mouseover', 'resize', 'submit'], 2],
    ],
  },
  {
    instructorEmail: MATEO,
    titulo: 'Fundamentos de diseño en Figma',
    descripcion: 'Diseña una pantalla desde cero con jerarquía visual, retícula y estilos coherentes.',
    categoria: 'Diseño',
    nivel: 'basico',
    video: 'jwCmIBJ8Jtc',
    lecciones: [
      ['Frames y organización', 'Crea un frame del tamaño de una pantalla móvil y nombra sus capas según su función. Separa cabecera, contenido y acciones para poder localizar cada bloque.'],
      ['Jerarquía tipográfica', 'Usa tamaño, peso y posición para distinguir título, descripción y textos auxiliares. Comprueba que la acción principal se reconoce antes de leer todos los detalles.'],
      ['Color y contraste', 'Reserva un color para acciones principales y usa un tono neutro para el texto. Verifica el contraste de las etiquetas antes de fijar la paleta.'],
      ['Retícula y espaciado', 'Alinea los bordes de los elementos a una retícula y mantén consistentes los márgenes. Compara dos pantallas para comprobar que sus acciones tienen la misma posición relativa.'],
    ],
    preguntas: [
      ['¿Qué ayuda a organizar una pantalla completa?', ['Una capa de texto', 'Un frame', 'Un color de fondo'], 1],
      ['¿Qué debe comprobarse al escoger colores para texto?', ['El contraste con el fondo', 'La cantidad de capas', 'El tamaño del lienzo'], 0],
      ['¿Qué aporta una retícula?', ['Elimina la necesidad de espaciado', 'Cambia el idioma de la interfaz', 'Da referencias de alineación'], 2],
    ],
  },
  {
    instructorEmail: MATEO,
    titulo: 'Auto Layout en Figma',
    descripcion: 'Crea componentes que mantienen sus proporciones cuando cambia el texto o el espacio disponible.',
    categoria: 'Diseño',
    nivel: 'intermedio',
    video: '1odqpkfkDL8',
    lecciones: [
      ['Dirección y separación', 'Convierte un grupo de elementos en un frame con Auto Layout. Elige dirección horizontal para icono y etiqueta, y vertical para título y descripción. Ajusta la separación entre sus hijos.'],
      ['Relleno del contenedor', 'Distingue el espacio entre elementos del relleno entre el contenido y el borde. Prueba dos botones con etiquetas de distinta longitud y verifica que mantienen su relleno.'],
      ['Hug y Fill', 'Hug contents ajusta el frame a sus hijos. Fill container ocupa el espacio disponible dentro del padre. Prueba una etiqueta en Hug y una tarjeta en Fill para observar la diferencia.'],
      ['Composición de tarjetas', 'Combina contenedores verticales y horizontales para una tarjeta. Cambia el ancho del frame y prueba títulos de dos líneas para detectar superposiciones.'],
    ],
    preguntas: [
      ['¿Qué ajuste separa los hijos entre sí?', ['Gap', 'Padding', 'Fill'], 0],
      ['¿Qué hace Hug contents?', ['Fija siempre 100 px', 'Ajusta al contenido', 'Oculta capas'], 1],
      ['¿Qué conviene hacer antes de entregar una tarjeta?', ['Probar solo títulos cortos', 'Aplanar todas las capas', 'Probar distintos anchos y textos'], 2],
    ],
  },
  {
    instructorEmail: MATEO,
    titulo: 'Prototipos y componentes en Figma',
    descripcion: 'Prepara componentes con estados y enlaza pantallas para probar un recorrido de usuario.',
    categoria: 'Diseño',
    nivel: 'avanzado',
    video: 'mT_Jjn8RJdo',
    lecciones: [
      ['Componentes e instancias', 'Crea un componente para una acción reutilizable e inserta instancias en dos pantallas. Cambia el componente principal y comprueba qué decisiones se propagan.'],
      ['Variantes de estado', 'Define variantes para la acción normal, deshabilitada y en carga. Usa propiedades con nombres consistentes y comprueba que cada variante mantiene el área de interacción esperada.'],
      ['Flujo navegable', 'Selecciona un frame inicial y conecta la acción principal con el frame de destino. Añade un camino para volver y comprueba que los pasos se pueden recorrer sin callejones sin salida.'],
      ['Prueba de recorrido', 'Pide a alguien que complete una tarea breve y observa dónde duda. Registra el problema con la pantalla y acción exactas, corrige y repite la prueba.'],
    ],
    preguntas: [
      ['¿Qué permite reutilizar el diseño y propagar cambios?', ['Una captura plana', 'Una instancia de componente', 'Un grupo sin origen'], 1],
      ['¿Para qué sirven las variantes?', ['Para representar estados relacionados', 'Para duplicar pantallas completas', 'Para borrar interacciones'], 0],
      ['¿Qué debe tener un flujo navegable?', ['Solo la pantalla final', 'Una conexión sin destino', 'Un punto de inicio y destinos claros'], 2],
    ],
  },
  {
    instructorEmail: MATEO,
    titulo: 'Maquetación adaptable con Flexbox',
    descripcion: 'Convierte una maqueta de interfaz en filas y columnas que se acomodan al ancho disponible.',
    categoria: 'Diseño',
    nivel: 'intermedio',
    video: 'u044iM9xsWU',
    lecciones: [
      ['Eje principal y eje transversal', 'Aplica display: flex a un contenedor y cambia flex-direction. Identifica cómo cambia el eje principal y cuál es el eje transversal en cada dirección.'],
      ['Alinear y distribuir', 'Usa justify-content para distribuir sobre el eje principal y align-items para ordenar sobre el transversal. Construye una cabecera con el título al inicio y una acción al final.'],
      ['Saltos de línea', 'Permite que una fila se adapte con flex-wrap. Usa gap para conservar la separación entre elementos sin añadir márgenes individuales.'],
      ['Anchos flexibles', 'Compara flex-basis, flex-grow y flex-shrink en dos tarjetas. Prueba con un texto largo y usa min-width: 0 cuando el contenido impida que un elemento se reduzca.'],
    ],
    preguntas: [
      ['¿Qué propiedad elige la dirección del eje principal?', ['align-items', 'flex-direction', 'flex-wrap'], 1],
      ['¿Qué permite pasar elementos a otra línea?', ['flex-wrap', 'flex-grow', 'justify-content'], 0],
      ['¿Qué propiedad define el tamaño inicial de un elemento flexible?', ['gap', 'order', 'flex-basis'], 2],
    ],
  },
];

function prepararCurso({ video, lecciones, preguntas, ...curso }) {
  const videoUrl = `https://www.youtube.com/watch?v=${video}`;
  return {
    ...curso,
    portada: `https://i.ytimg.com/vi/${video}/hqdefault.jpg`,
    lecciones: [
      ...lecciones.map(([titulo, contenido]) => ({ titulo, contenido, videoUrl, tipo: 'contenido' })),
      {
        titulo: 'Cuestionario final',
        tipo: 'cuestionario',
        notaMinima: 60,
        preguntas: preguntas.map(([enunciado, opciones, indiceCorrecto]) => ({
          enunciado, opciones, indiceCorrecto,
        })),
      },
    ],
  };
}

export async function up() {
  await sequelize.transaction(async (transaction) => {
    const instructores = new Map();
    for (const email of [LUCIA, MATEO]) {
      const instructor = await Usuario.findOne({ where: { email, rol: 'instructor' }, transaction });
      if (!instructor) throw new Error(`No se encontró al instructor de demostración ${email}.`);
      instructores.set(email, instructor);
    }

    for (const curso of cursos) {
      const instructor = instructores.get(curso.instructorEmail);
      const existente = await Curso.findOne({
        where: { instructorId: instructor.id, titulo: curso.titulo },
        transaction,
      });
      if (!existente) await crearCursoDemo(prepararCurso(curso), instructor, transaction);
    }
  });
}
