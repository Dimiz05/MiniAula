import loginIllustration from '../assets/login-illustration.jpg';
import estudianteIllustration from '../assets/signup-estudiante-transparente.png';
import instructorIllustration from '../assets/signup-instructor-brazo-corto.png';

const signupFrame = 'aspect-[3/4] object-contain object-center';

const illustrations = {
  login: {
    src: loginIllustration,
    alt: 'Ilustración de una persona subiendo escalones de cursos completados hacia una meta',
    frame: 'aspect-square object-cover object-center',
    width: 736,
    height: 736,
  },
  estudiante: {
    src: estudianteIllustration,
    alt: 'Ilustración de una silueta de graduado con una planta de estudiantes aprendiendo',
    frame: signupFrame,
    width: 892,
    height: 1763,
  },
  instructor: {
    src: instructorIllustration,
    alt: 'Ilustración de un docente rodeado de escenas de enseñanza',
    frame: signupFrame,
    width: 1086,
    height: 1448,
  },
};

export default function AuthIllustration({ variant = 'login', className = '' }) {
  const entry = illustrations[variant] ?? illustrations.login;

  return (
    <img
      src={entry.src}
      alt={entry.alt}
      width={entry.width}
      height={entry.height}
      loading="lazy"
      decoding="async"
      className={`block h-auto w-full ${entry.frame} ${className}`}
    />
  );
}
