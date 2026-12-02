"use client";

import { useRef, useEffect, useLayoutEffect, useState, useCallback, useMemo } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsType } from "three-stdlib";
import { PumpModel, PumpModelProps } from "./PumpModel";
import { useDeviceCapability } from "./useDeviceCapability";

type EnvironmentPreset = "studio" | "apartment" | "city" | "dawn" | "forest" | "lobby" | "night" | "park" | "sunset" | "warehouse";

interface OptimizedCanvasProps extends Omit<PumpModelProps, "onLoad" | "onError"> {
  showLabels?: boolean;
  autoRotateSpeed?: number;
  fallbackImage: string;
  labelTop?: React.ReactNode;
  labelBottom?: React.ReactNode;
  environmentPreset?: EnvironmentPreset;
  shadows?: boolean;
  shadowMapSize?: number;
  className?: string;
  style?: React.CSSProperties;
}

function LoadingFallback() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#fafafa",
        borderRadius: "0.75rem",
        zIndex: 10,
      }}
      aria-label="Loading 3D pump model"
    >
      <div
        style={{
          width: "2.5rem",
          height: "2.5rem",
          border: "3px solid #e2e8f0",
          borderTopColor: "#f5a623",
          borderRadius: "50%",
          animation: "spin 1s linear infinite",
        }}
      />
      <style jsx>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}

function ErrorFallback({ fallbackImage }: { fallbackImage: string }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#fafafa",
        borderRadius: "0.75rem",
        padding: "1rem",
        zIndex: 10,
      }}
      aria-label="3D model unavailable, showing static image"
    >
      <img
        src={fallbackImage}
        alt="Pumpsquare industrial pump"
        style={{
          maxWidth: "100%",
          maxHeight: "100%",
          objectFit: "contain",
        }}
      />
    </div>
  );
}


function fitCameraToModel(
  camera: THREE.PerspectiveCamera,
  box: THREE.Box3,
  size: { width: number; height: number },
  controls: OrbitControlsType | null,
  defaultCameraPosition: THREE.Vector3,
  fov: number,
) {
  if (!camera.isPerspectiveCamera || box.isEmpty()) return;

  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const center = sphere.center;
  const radius = sphere.radius;

  if (!Number.isFinite(radius) || radius <= 0) return;

  const aspect =
    size.width > 0 && size.height > 0
      ? size.width / size.height
      : camera.aspect || 4 / 3;

  camera.aspect = aspect;
  camera.fov = fov || 35;
  camera.zoom = 1;

  const verticalHalfFov = THREE.MathUtils.degToRad(
    camera.fov / 2
  );

  const horizontalHalfFov = Math.atan(
    Math.tan(verticalHalfFov) * aspect
  );

  // Use the smaller FOV so the model fits both axes.
  const limitingHalfFov = Math.min(
    verticalHalfFov,
    horizontalHalfFov
  );

  // Extra padding keeps the pump visible during 360° rotation.
  const padding = 0.85;

  const distance =
    (radius / Math.sin(limitingHalfFov)) * padding;

  const direction = defaultCameraPosition.clone();

  if (direction.lengthSq() === 0) {
    direction.set(0, 0.1, 1);
  }

  direction.normalize();

  camera.position
    .copy(center)
    .addScaledVector(direction, distance);

  camera.near = 0.01;
  camera.far = Math.max(100, distance + radius * 10);

  camera.lookAt(center);
  camera.updateProjectionMatrix();

  if (controls) {
    controls.target.copy(center);
    controls.minDistance = distance * 0.4;
    controls.maxDistance = distance * 3;
    controls.update();
    controls.saveState();
  }
}


function CanvasContent({
  shadows,
  shadowMapSize,
  fov,
  environmentPreset,
  modelLoaded,
  isInViewport,
  onCameraReady,
  modelBox,
  onModelBox,
  modelError,
  prefersReducedMotion,
  userInteractingRef,
  controlsRef,
  autoRotateSpeed,
  pumpModelProps,
  onModelLoad,
  onModelError,
}: {
  shadows: boolean;
  shadowMapSize: number;
  fov: number;
  environmentPreset: EnvironmentPreset;
  modelLoaded: boolean;
  isInViewport: boolean;
  onCameraReady: () => void;
  modelBox: THREE.Box3 | null;
  onModelBox?: (box: THREE.Box3) => void;
  modelError: Error | null;
  prefersReducedMotion: boolean;
  userInteractingRef: React.MutableRefObject<boolean>;
  controlsRef: React.RefObject<OrbitControlsType | null>;
  autoRotateSpeed: number;
  pumpModelProps: Omit<PumpModelProps, "onLoad" | "onError">;
  onModelLoad: () => void;
  onModelError: (error: Error) => void;
}) {
   const { camera, size } = useThree();

useLayoutEffect(() => {
  if (
    !modelLoaded ||
    !modelBox ||
    !controlsRef.current ||
    !size.width ||
    !size.height
  ) {
    return;
  }

  if (!(camera instanceof THREE.PerspectiveCamera)) return;

  fitCameraToModel(
    camera,
    modelBox,
    size,
    controlsRef.current,
    pumpModelProps.defaultCameraPosition,
    fov
  );

  onCameraReady();
}, [
  modelLoaded,
  modelBox,
  camera,
  size.width,
  size.height,
  fov,
  pumpModelProps.defaultCameraPosition,
  controlsRef,
  onCameraReady,
]);

  return (
    <>
      <color attach="background" args={["#fafafa"]} />
      {environmentPreset && (
        <Environment preset={environmentPreset} background={false} ground={false} />
      )}
      <ambientLight intensity={0.6} color="#ffffff" />
      {shadows && (
        <>
          <directionalLight
            position={[3, 4, 3]}
            intensity={2.8}
            castShadow
            shadow-mapSize-width={shadowMapSize}
            shadow-mapSize-height={shadowMapSize}
            shadow-camera-near={0.5}
            shadow-camera-far={12}
            shadow-camera-left={-3.5}
            shadow-camera-right={3.5}
            shadow-camera-top={3.5}
            shadow-camera-bottom={-3.5}
            shadow-bias={-0.0001}
            shadow-normalBias={0.02}
          />
        </>
      )}
      <directionalLight position={[-2, 3, -2.5]} intensity={1.5} color="#e8f0f8" />
      <directionalLight position={[0, -1.5, 0]} intensity={0.5} color="#ffffff" />
      <hemisphereLight groundColor="#e8eef5" color="#ffffff" intensity={0.5} />

      {modelLoaded && !modelError && (
        <>
          <OrbitControls
            ref={controlsRef}
            enablePan={false}
            enableZoom={true}
            minZoom={0.3}
            maxZoom={5}
            enableDamping={true}
            dampingFactor={0.08}
            rotateSpeed={0.8}
            autoRotate={isInViewport && !prefersReducedMotion}
            autoRotateSpeed={autoRotateSpeed}
            minAzimuthAngle={-Infinity}
            maxAzimuthAngle={Infinity}
            minPolarAngle={0.01}
            maxPolarAngle={Math.PI - 0.01}
            onStart={() => {
              userInteractingRef.current = true;
            }}
            onEnd={() => {
              userInteractingRef.current = false;
            }}
          />
        </>
      )}
      <PumpModel
        {...pumpModelProps}
        onLoad={onModelLoad}
        onError={onModelError}
        onModelBox={onModelBox}
      />
    </>
  );
}

export function OptimizedCanvas({
  showLabels = true,
  autoRotateSpeed = 1.2,
  fallbackImage,
  labelTop,
  labelBottom,
  environmentPreset = "studio",
  shadows = true,
  shadowMapSize = 2048,
  className = "",
  style,
  ...pumpModelProps
}: OptimizedCanvasProps) {
  const { isClient, tier, dpr, prefersReducedMotion, webglSupported } = useDeviceCapability();
  const [modelLoaded, setModelLoaded] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);
  const onCameraReady = useCallback(() => setCameraReady(true), []);
  const onModelLoad = useCallback(() => setModelLoaded(true), []);
  const onModelBox = useCallback((box: THREE.Box3) => {
    setCameraReady(false);
    setModelBox(box);
  }, []);
  const cameraOptions = useMemo(() => ({
    position: pumpModelProps.defaultCameraPosition.toArray() as [number, number, number],
    fov: 35,
  }), [pumpModelProps.defaultCameraPosition]);
  const [modelError, setModelError] = useState<Error | null>(null);
  const [modelBox, setModelBox] = useState<THREE.Box3 | null>(null);
  const [isInViewport, setIsInViewport] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsType | null>(null);
  const userInteractingRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!isClient || typeof IntersectionObserver === "undefined") {
      setTimeout(() => setIsInViewport(true), 0);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsInViewport(entry.isIntersecting);
        });
      },
      { rootMargin: "200px", threshold: 0 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [isClient]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setModelError(new Error("WebGL context lost"));
    };

    const handleContextRestored = () => {
      setModelError(null);
      setCameraReady(false);
      setModelLoaded(false);
      setModelBox(null);
      setCanvasKey((key) => key + 1);
    };

    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    return () => {
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
    };
  }, [isClient, webglSupported, canvasKey]);

  if (!isClient) {
    return (
      <div
        ref={containerRef}
        className={`relative aspect-[4/3] rounded-xl border border-line bg-white shadow-xl shadow-primary/10 overflow-hidden flex items-center justify-center ${className}`}
        style={style}
        aria-label="Loading 3D pump viewer"
      >
        <div className="w-10 h-10 border-3 border-line border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  if (!webglSupported) {
    return (
      <div
        ref={containerRef}
        className={`relative aspect-[4/3] rounded-xl border border-line bg-white shadow-xl shadow-primary/10 overflow-hidden ${className}`}
        style={{ ...style, maxWidth: "100%" }}
        aria-label="3D pump model (WebGL not supported, showing static image)"
      >
        <img
          src={fallbackImage}
          alt="Pumpsquare industrial pump"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            padding: "2rem",
          }}
        />
      </div>
    );
  }

  const mobileShadows = tier === "mobile" ? false : shadows;
  const mobileShadowMapSize = tier === "mobile" ? 1024 : tier === "tablet" ? 1536 : shadowMapSize;
  const mobileDpr = dpr;

  return (
    <div
      ref={containerRef}
      className={`relative isolate aspect-[4/3] ${shadows ? "rounded-xl border border-line bg-white shadow-xl shadow-primary/10" : "overflow-hidden"} ${className}`}
      style={{ ...style, maxWidth: "100%" }}
    >
      {(!modelLoaded || !cameraReady) && !modelError && (
        <LoadingFallback />
      )}
      {modelError && <ErrorFallback fallbackImage={fallbackImage} />}
      <Canvas
        key={canvasKey}
        ref={canvasRef}
        camera={cameraOptions}
        gl={{
          antialias: tier !== "mobile",
          alpha: true,
          preserveDrawingBuffer: false,
        }}
        shadows={mobileShadows}
        dpr={mobileDpr}
        performance={{ min: 0.5 }}
      >
        <CanvasContent
          shadows={mobileShadows}
          shadowMapSize={mobileShadowMapSize}
          fov={35}
          environmentPreset={environmentPreset}
          modelLoaded={modelLoaded}
          isInViewport={isInViewport}
          onCameraReady={onCameraReady}
          modelBox={modelBox}
          onModelBox={onModelBox}
          modelError={modelError}
          prefersReducedMotion={prefersReducedMotion}
          userInteractingRef={userInteractingRef}
          controlsRef={controlsRef}
          autoRotateSpeed={autoRotateSpeed}
          pumpModelProps={pumpModelProps as Omit<PumpModelProps, "onLoad" | "onError">}
          onModelLoad={onModelLoad}
          onModelError={setModelError}
        />
      </Canvas>
      {showLabels && (
        <>
          {labelTop && (
            <div
              className="absolute top-6 left-7 z-20 whitespace-nowrap pointer-events-none"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              {labelTop}
            </div>
          )}
          {labelBottom && (
            <div
              className="absolute bottom-6 left-7 z-20 whitespace-nowrap pointer-events-none"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              {labelBottom}
            </div>
          )}
        </>
      )}
    </div>
  );
}