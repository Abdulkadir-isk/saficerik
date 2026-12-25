"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { FlaskConical, Move3d } from "lucide-react";
import { THEME_3D_COLORS, THEME_COLORS } from "@/lib/theme";
import {
  buildPackagingGroup,
  createContactShadowTexture,
  disposeObject3D,
} from "./packaging3d/buildPackagingMesh";
import { PACKAGING_THEMES, type PackagingFormId } from "./packaging3d/packagingConfig";

export interface Packaging3DStageProps {
  form: PackagingFormId;
  className?: string;
  onReady?: () => void;
  onError?: () => void;
}

function isWebGL2Available(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const testCanvas = document.createElement("canvas");
    const gl = testCanvas.getContext("webgl2");
    return Boolean(gl);
  } catch {
    return false;
  }
}

export default function Packaging3DStage({
  form,
  className = "",
  onReady,
  onError,
}: Packaging3DStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const onReadyRef = useRef(onReady);
  const onErrorRef = useRef(onError);
  onReadyRef.current = onReady;
  onErrorRef.current = onError;

  // Three.js sahne referansları — form değişince renderer yeniden kurulmaz, yalnızca model & ışık güncellenir
  const sceneRef = useRef<THREE.Scene | null>(null);
  const pivotRef = useRef<THREE.Group | null>(null);
  const productGroupRef = useRef<THREE.Group | null>(null);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);
  const accentLightRef = useRef<THREE.PointLight | null>(null);
  const contactShadowRef = useRef<THREE.Mesh | null>(null);
  const renderOnceRef = useRef<(() => void) | null>(null);

  const formRef = useRef<PackagingFormId>(form);
  const mountedFormRef = useRef<PackagingFormId | null>(null);
  formRef.current = form;

  const theme = PACKAGING_THEMES[form];

  // 1. WebGLRenderer + Stüdyo Işıklandırma + ResizeObserver + Etkileşim + Temiz Dispose
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!isWebGL2Available()) {
      setWebglFailed(true);
      onErrorRef.current?.();
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      onErrorRef.current?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setClearColor(THEME_3D_COLORS.clearColor, 0);

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Stüdyo softbox yansımaları (sıfır dış ağ isteği, PMREM ile)
    const roomEnv = new RoomEnvironment();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.72;

    const initialW = Math.max(container.clientWidth, 240);
    const initialH = Math.max(container.clientHeight, 220);

    const camera = new THREE.PerspectiveCamera(34, initialW / initialH, 0.1, 40);
    camera.position.set(0, 0.32, 5.15);
    camera.lookAt(0, -0.02, 0);
    renderer.setSize(initialW, initialH, false);

    // 3 Noktalı Stüdyo Işıklandırma (Hemisphere + Key Directional + Rim + Yumuşak Vurgu)
    const hemiLight = new THREE.HemisphereLight(
      THEME_3D_COLORS.lights.hemiSky,
      THEME_3D_COLORS.lights.hemiGround,
      1.15
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(THEME_3D_COLORS.lights.key, 1.85);
    keyLight.position.set(3.8, 5.4, 4.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -2.6;
    keyLight.shadow.camera.right = 2.6;
    keyLight.shadow.camera.top = 2.6;
    keyLight.shadow.camera.bottom = -2.6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.radius = 6;
    scene.add(keyLight);

    const activeTheme = PACKAGING_THEMES[formRef.current];
    const rimLight = new THREE.DirectionalLight(
      new THREE.Color(THEME_COLORS.surface).lerp(
        new THREE.Color(activeTheme.accent),
        0.22
      ),
      1.15
    );
    rimLight.position.set(-4.0, 2.8, -3.4);
    scene.add(rimLight);
    rimLightRef.current = rimLight;

    const accentLight = new THREE.PointLight(
      new THREE.Color(activeTheme.accent),
      0.55,
      10
    );
    accentLight.position.set(-2.0, -0.6, 2.4);
    scene.add(accentLight);
    accentLightRef.current = accentLight;

    // Yumuşak zemin gölgesi (Directional ShadowMaterial + Radyal Temas Gölgesi)
    const shadowReceiverGeo = new THREE.PlaneGeometry(7, 7);
    const shadowReceiverMat = new THREE.ShadowMaterial({
      color: THEME_3D_COLORS.lights.shadow,
      opacity: 0.08,
    });
    const shadowReceiver = new THREE.Mesh(shadowReceiverGeo, shadowReceiverMat);
    shadowReceiver.rotation.x = -Math.PI / 2;
    shadowReceiver.position.y = -1.38;
    shadowReceiver.receiveShadow = true;
    scene.add(shadowReceiver);

    const contactGeo = new THREE.PlaneGeometry(2.7, 2.7);
    const contactTex = createContactShadowTexture(activeTheme.accent);
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex ?? undefined,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    const contactShadow = new THREE.Mesh(contactGeo, contactMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -1.37;
    scene.add(contactShadow);
    contactShadowRef.current = contactShadow;

    // Ürün dönme & süzülme pivot grubu
    const pivot = new THREE.Group();
    scene.add(pivot);
    pivotRef.current = pivot;

    const initialModel = buildPackagingGroup(formRef.current);
    pivot.add(initialModel);
    productGroupRef.current = initialModel;
    mountedFormRef.current = formRef.current;

    // Etkileşim (fare hover parallax + sürükleyerek döndürme) & prefers-reduced-motion
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    let pointerDown = false;
    let lastClientX = 0;
    let lastClientY = 0;
    let dragRotY = 0;
    let dragRotX = 0;
    let targetDragRotY = 0;
    let targetDragRotX = 0;
    let hoverTargetY = 0;
    let hoverTargetX = 0;
    let autoSpinY = -0.35;
    let elapsed = 0;
    let lastTime = performance.now();
    let rafId: number | null = null;
    let disposed = false;
    let isIntersecting = true;
    let isPageVisible = !document.hidden;

    const canRunLoop = () =>
      !disposed && isIntersecting && isPageVisible && !reducedMotion;

    const renderFrame = () => {
      if (disposed) return;
      renderer.render(scene, camera);
    };
    renderOnceRef.current = renderFrame;

    const updatePose = (dt: number) => {
      const damping = Math.min(1, dt * 7.5);
      dragRotY += (targetDragRotY - dragRotY) * damping;
      dragRotX += (targetDragRotX - dragRotX) * damping;

      if (!reducedMotion) {
        elapsed += dt;
        if (!pointerDown) {
          autoSpinY += dt * 0.32;
          // Sürükleme bırakıldığında hedefi yavaşça merkeze yumuşat
          targetDragRotY *= Math.pow(0.28, dt);
          targetDragRotX *= Math.pow(0.18, dt);
        }
        const floatY = Math.sin(elapsed * 1.25) * 0.075;
        pivot.position.y = floatY;
        const shadowScale = 1 - floatY * 0.65;
        contactShadow.scale.set(shadowScale, shadowScale, 1);
      } else {
        pivot.position.y = 0;
        contactShadow.scale.set(1, 1, 1);
      }

      const finalY = reducedMotion
        ? -0.35 + dragRotY
        : autoSpinY + dragRotY + hoverTargetY;
      const finalX = reducedMotion
        ? 0.08 + dragRotX
        : 0.08 + dragRotX + hoverTargetX;

      pivot.rotation.y = finalY;
      pivot.rotation.x = THREE.MathUtils.clamp(finalX, -0.38, 0.42);
    };

    const tick = (now: number) => {
      if (disposed || !isIntersecting || !isPageVisible) {
        rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      updatePose(dt);
      renderFrame();

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (disposed || !isIntersecting || !isPageVisible) return;
      if (reducedMotion) {
        updatePose(0.016);
        renderFrame();
        return;
      }
      if (rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        stopLoop();
        updatePose(0.016);
        renderFrame();
      } else {
        startLoop();
      }
    };
    motionQuery.addEventListener("change", onMotionChange);

    // Pointer etkileşimi (fare ve dokunma ile yumuşak döndürme)
    const onPointerDown = (e: PointerEvent) => {
      pointerDown = true;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      setIsDragging(true);
      try {
        container.setPointerCapture(e.pointerId);
      } catch {
        // Bazı tarayıcılarda sentetik pointer olayları capture desteklemeyebilir
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (pointerDown) {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        lastClientX = e.clientX;
        lastClientY = e.clientY;

        targetDragRotY = THREE.MathUtils.clamp(
          targetDragRotY + dx * 0.012,
          -1.4,
          1.4
        );
        targetDragRotX = THREE.MathUtils.clamp(
          targetDragRotX + dy * 0.008,
          -0.34,
          0.34
        );
        if (reducedMotion) {
          dragRotY = targetDragRotY;
          dragRotX = targetDragRotX;
          updatePose(0.016);
          renderFrame();
        }
      } else if (e.pointerType === "mouse" && rect.width > 0 && rect.height > 0) {
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        hoverTargetY = nx * 0.22;
        hoverTargetX = ny * 0.1;
      }
    };

    const onPointerUpOrCancel = (e: PointerEvent) => {
      if (!pointerDown) return;
      pointerDown = false;
      setIsDragging(false);
      try {
        if (container.hasPointerCapture(e.pointerId)) {
          container.releasePointerCapture(e.pointerId);
        }
      } catch {
        // yoksay
      }
    };

    const onPointerLeave = () => {
      hoverTargetY = 0;
      hoverTargetX = 0;
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
      setWebglFailed(true);
      onErrorRef.current?.();
    };

    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerup", onPointerUpOrCancel);
    container.addEventListener("pointercancel", onPointerUpOrCancel);
    container.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("webglcontextlost", onContextLost);

    // ResizeObserver ile her ekran genişliğine duyarlı boyutlandırma
    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const entry = entries[0];
      if (!entry) return;
      const width = Math.max(Math.round(entry.contentRect.width), 160);
      const height = Math.max(Math.round(entry.contentRect.height), 160);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      renderFrame();
    });
    resizeObserver.observe(container);

    const onVisibilityChange = () => {
      isPageVisible = !document.hidden;
      if (canRunLoop()) {
        startLoop();
      } else if (!isPageVisible) {
        stopLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Ekran dışındayken render döngüsünü duraklat
    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) => {
            if (disposed) return;
            const entry = entries[0];
            isIntersecting = Boolean(entry?.isIntersecting);
            if (canRunLoop()) {
              startLoop();
            } else if (!isIntersecting) {
              stopLoop();
            } else if (reducedMotion && isPageVisible) {
              updatePose(0.016);
              renderFrame();
            }
          })
        : null;
    intersectionObserver?.observe(container);

    // İlk kareyi çiz ve animasyonu başlat
    startLoop();
    onReadyRef.current?.();

    return () => {
      disposed = true;
      stopLoop();
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resizeObserver.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUpOrCancel);
      container.removeEventListener("pointercancel", onPointerUpOrCancel);
      container.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("webglcontextlost", onContextLost);

      if (productGroupRef.current) {
        pivot.remove(productGroupRef.current);
        disposeObject3D(productGroupRef.current);
        productGroupRef.current = null;
      }

      shadowReceiverGeo.dispose();
      shadowReceiverMat.dispose();
      contactGeo.dispose();
      if (contactMat.map) contactMat.map.dispose();
      contactMat.dispose();

      scene.environment = null;
      envRT.dispose();
      pmremGenerator.dispose();
      roomEnv.dispose();
      renderer.dispose();

      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }

      sceneRef.current = null;
      pivotRef.current = null;
      rimLightRef.current = null;
      accentLightRef.current = null;
      contactShadowRef.current = null;
      renderOnceRef.current = null;
      mountedFormRef.current = null;
    };
  }, []);

  // 2. Ambalaj formu değiştiğinde eski 3D modeli dispose edip yenisini sahneye yerleştir
  useEffect(() => {
    const pivot = pivotRef.current;
    if (!pivot || webglFailed) return;
    if (mountedFormRef.current === form) return;
    mountedFormRef.current = form;

    const nextTheme = PACKAGING_THEMES[form];

    if (productGroupRef.current) {
      pivot.remove(productGroupRef.current);
      disposeObject3D(productGroupRef.current);
    }

    const nextModel = buildPackagingGroup(form);
    pivot.add(nextModel);
    productGroupRef.current = nextModel;

    if (rimLightRef.current) {
      rimLightRef.current.color.copy(
        new THREE.Color(THEME_COLORS.surface).lerp(
          new THREE.Color(nextTheme.accent),
          0.22
        )
      );
    }
    if (accentLightRef.current) {
      accentLightRef.current.color.set(nextTheme.accent);
    }
    if (contactShadowRef.current) {
      const mat = contactShadowRef.current.material as THREE.MeshBasicMaterial;
      const oldMap = mat.map;
      mat.map = createContactShadowTexture(nextTheme.accent);
      mat.needsUpdate = true;
      if (oldMap) oldMap.dispose();
    }

    renderOnceRef.current?.();
  }, [form, webglFailed]);

  // WebGL2 desteklemeyen ortamlar için zarif editoryal fallback
  if (webglFailed) {
    return (
      <div
        role="img"
        aria-label={`${theme.formLabel} — ${theme.themeName} laboratuvar önizlemesi`}
        className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-xl ${className}`}
        style={{
          background: `radial-gradient(circle at 50% 42%, ${THEME_COLORS.surface} 0%, ${theme.wash} 72%)`,
        }}
      >
        <div
          className="flex h-24 w-24 items-center justify-center rounded-3xl border bg-surface/90 shadow-sm"
          style={{ borderColor: `${theme.accent}33` }}
        >
          <FlaskConical
            aria-hidden="true"
            className="h-10 w-10"
            style={{ color: theme.accent }}
          />
        </div>
        <span className="mt-3 text-xs font-semibold text-ink">
          {theme.formLabel}
        </span>
        <span className="mt-0.5 font-mono text-[10px] text-stone">
          {theme.themeName}
        </span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`Etkileşimli 3D ${theme.formLabel} modeli — çevirmek için sürükleyin`}
      className={`relative h-full w-full select-none overflow-hidden rounded-xl touch-pan-y ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      } ${className}`}
    >
      {/* Yumuşak stüdyo arka plan halesi */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 44%, ${theme.accent}1C 0%, transparent 64%)`,
        }}
      />

      {/* Alt sağ etkileşim ipucu */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 rounded-full border border-hairline/80 bg-surface/85 px-2.5 py-1 font-mono text-[10px] font-medium text-stone backdrop-blur-sm"
      >
        <Move3d className="h-3 w-3 shrink-0" style={{ color: theme.accent }} />
        <span>3D · Sürükle</span>
      </div>
    </div>
  );
}
