import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { useThree } from '@react-three/fiber';
import type * as THREE from 'three';

/**
 * Carga diferida de objetos pesados (utilería glTF con texturas): la sala se muestra sin
 * esperarlos y, cuando terminan de descargarse, sus shaders se compilan en paralelo con el
 * grupo invisible; recién entonces aparecen, sin congelar la imagen.
 * Las luces no deben ir aquí dentro: una luz nueva obliga a recompilar toda la escena.
 */
export function Deferred({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Reveal>{children}</Reveal>
    </Suspense>
  );
}

function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const [ready, setReady] = useState(false);
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const group = ref.current;
    if (!group) return;
    let alive = true;
    gl.compileAsync(group, camera, scene)
      .catch(() => undefined)
      .then(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, [gl, camera, scene]);
  return (
    <group ref={ref} visible={ready}>
      {children}
    </group>
  );
}
