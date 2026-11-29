import { Link } from 'react-router';

const sizes = {
  sm: 'h-7 w-32',
  md: 'h-8 w-40',
};

export default function Logo({ to = '/', size = 'md', instructor = false }) {
  return (
    <Link
      to={to}
      aria-label={instructor ? 'MiniAula para instructores' : 'MiniAula, ir al inicio'}
      className="inline-flex min-h-11 shrink-0 flex-col justify-center rounded-lg"
    >
      <img
        src="/miniaula-wordmark-green.png"
        alt=""
        width="2172"
        height="724"
        className={`block object-cover ${sizes[size] ?? sizes.md}`}
      />
      {instructor && (
        <span className="self-end text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
          Instructor
        </span>
      )}
    </Link>
  );
}
