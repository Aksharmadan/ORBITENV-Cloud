'use client';

/** Layered cinematic backdrop: drifting aurora blobs, faint grid, film grain.
 *  Pure CSS — cheap, GPU-friendly, sits behind all content. */
export default function AmbientBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <div className="aurora" />
      <div className="grid-overlay" />
      <div className="grain" />
    </div>
  );
}
