/**
 * Greyscale "manga panel" texture used behind the light paper panels —
 * the series banner, desaturated and multiplied into the paper, plus a
 * halftone screentone dot layer.
 */
export function MangaTexture({ src, strength = 0.16 }: { src: string | null; strength?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          className="absolute inset-0 h-full w-full object-cover grayscale contrast-125 mix-blend-multiply"
          style={{ opacity: strength }}
        />
      )}
      {/* Halftone screentone */}
      <div
        className="absolute inset-0 opacity-[0.10]"
        style={{
          backgroundImage: 'radial-gradient(#14151a 0.9px, transparent 1.1px)',
          backgroundSize: '7px 7px',
        }}
      />
      {/* Paper grain fade at the edges */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(238,236,232,0.85)_100%)]" />
    </div>
  );
}
