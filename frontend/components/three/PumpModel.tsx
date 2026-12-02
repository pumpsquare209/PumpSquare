
"use client";

import { useRef, useLayoutEffect, Suspense, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useModelPath } from "./useDeviceCapability";

const INDUSTRIAL_BLUE = 0x0876d1;
const DARK_BLUE = 0x07549a;
const METALLIC_SILVER = 0xbfc9d4;
const LIGHT_BLUE_HIGHLIGHT = 0x4da8da;

function createPumpMaterials() {
  return {
    mainBody: new THREE.MeshStandardMaterial({
      color: INDUSTRIAL_BLUE,
      metalness: 0.75,
      roughness: 0.3,
    }),
    darkBlue: new THREE.MeshStandardMaterial({
      color: DARK_BLUE,
      metalness: 0.7,
      roughness: 0.35,
    }),
    metallic: new THREE.MeshStandardMaterial({
      color: METALLIC_SILVER,
      metalness: 0.95,
      roughness: 0.15,
    }),
    shaft: new THREE.MeshStandardMaterial({
      color: 0xc8d0d8,
      metalness: 0.9,
      roughness: 0.2,
    }),
    highlight: new THREE.MeshStandardMaterial({
      color: LIGHT_BLUE_HIGHLIGHT,
      metalness: 0.5,
      roughness: 0.3,
    }),
  };
}

export interface PumpModelProps {
  desktopModelPath: string;
  mobileModelPath: string;
  tabletModelPath?: string;
  defaultCameraPosition: THREE.Vector3;
  defaultModelScale: number;
  onLoad?: () => void;
  onError?: (error: Error) => void;
  onModelBox?: (box: THREE.Box3) => void;
}

function PumpModelInner({
  desktopModelPath,
  mobileModelPath,
  tabletModelPath,
  defaultModelScale,
  onLoad,
  onError,
  onModelBox,
}: PumpModelProps) {
  const groupRef = useRef<THREE.Group>(null);

  const callbacksRef = useRef({
    onLoad,
    onError,
    onModelBox,
  });

  useLayoutEffect(() => {
    callbacksRef.current = {
      onLoad,
      onError,
      onModelBox,
    };
  }, [onLoad, onError, onModelBox]);

  const modelPath = useModelPath(
    desktopModelPath,
    mobileModelPath,
    tabletModelPath
  );

  const { scene } = useGLTF(modelPath);

  // Avoid modifying the cached GLTF scene.
  const model = useMemo(() => scene.clone(true), [scene]);

  useLayoutEffect(() => {
    const group = groupRef.current;

    if (!group || !model) return;

    const materials = createPumpMaterials();

    try {
      model.scale.setScalar(1);
      model.position.set(0, 0, 0);
      model.rotation.set(0, 0, 0);

      model.updateMatrixWorld(true);

      const localBox = new THREE.Box3().setFromObject(model);
      const localSize = localBox.getSize(new THREE.Vector3());
      const localCenter = localBox.getCenter(new THREE.Vector3());

      const maxDim = Math.max(
        localSize.x,
        localSize.y,
        localSize.z
      );

      if (localBox.isEmpty() || !Number.isFinite(maxDim) || maxDim <= 0) {
        throw new Error("Invalid pump model dimensions");
      }

      const scale = defaultModelScale / maxDim;

      // Correct scaling and centring.
      model.scale.setScalar(scale);
      model.position.copy(localCenter).multiplyScalar(-scale);

      model.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;

        const name = (child.name || "").toLowerCase();

        if (
          name.includes("bolt") ||
          name.includes("screw") ||
          name.includes("nut") ||
          name.includes("fastener") ||
          name.includes("washer") ||
          name.includes("rivet")
        ) {
          child.material = materials.metallic;
        } else if (
          name.includes("shaft") ||
          name.includes("flange") ||
          name.includes("coupling") ||
          name.includes("bearing") ||
          name.includes("seal")
        ) {
          child.material = materials.shaft;
        } else if (
          name.includes("base") ||
          name.includes("foot") ||
          name.includes("mount") ||
          name.includes("frame") ||
          name.includes("bracket") ||
          name.includes("support")
        ) {
          child.material = materials.darkBlue;
        } else if (
          name.includes("highlight") ||
          name.includes("trim") ||
          name.includes("accent") ||
          name.includes("detail") ||
          name.includes("ring") ||
          name.includes("groove")
        ) {
          child.material = materials.highlight;
        } else {
          child.material = materials.mainBody;
        }

        child.castShadow = true;
        child.receiveShadow = true;
      });

      group.add(model);
      group.updateWorldMatrix(true, true);

      // Report bounds after all transformations.
      const worldBox = new THREE.Box3().setFromObject(model);

      callbacksRef.current.onModelBox?.(worldBox);
      callbacksRef.current.onLoad?.();

    } catch (error) {
      callbacksRef.current.onError?.(
        error instanceof Error
          ? error
          : new Error("Unable to initialize pump model")
      );
    }

    return () => {
      group.remove(model);

      // Dispose only locally created materials.
      // GLTF geometry is cached and must not be disposed here.
      Object.values(materials).forEach((material) => {
        material.dispose();
      });
    };
  }, [model, defaultModelScale]);

  return <group ref={groupRef} />;
}

export function PumpModel(props: PumpModelProps) {
  return (
    <Suspense fallback={null}>
      <PumpModelInner {...props} />
    </Suspense>
  );
}
