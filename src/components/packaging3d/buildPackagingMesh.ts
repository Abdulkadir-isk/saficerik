import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { THEME_3D_COLORS, THEME_COLORS } from "@/lib/theme";
import { PACKAGING_THEMES, type PackagingFormId } from "./packagingConfig";

const MAT = THEME_3D_COLORS.materials;
const LBL = THEME_3D_COLORS.label;

/**
 * Minimalist apothecary/kozmetik ön etiket dokusu üretir.
 * Unmount veya form değişiminde disposeObject3D() tarafından temizlenir.
 */
function createEditorialLabelTexture(
  accentHex: string,
  washHex: string,
  labelCode: string,
  variant: "light" | "tinted" | "dark" = "light"
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const bg =
    variant === "dark"
      ? LBL.darkBg
      : variant === "tinted"
        ? washHex
        : LBL.lightBg;
  const ink = variant === "dark" ? LBL.darkInk : LBL.lightInk;
  const muted = variant === "dark" ? LBL.darkMuted : LBL.lightMuted;
  const accent = variant === "dark" ? LBL.darkAccent : accentHex;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // İnce üst ve alt çerçeve çizgileri
  ctx.fillStyle = accent;
  ctx.fillRect(48, 52, 416, 12);

  ctx.fillStyle = muted;
  ctx.fillRect(48, 84, 416, 2);
  ctx.fillRect(48, 434, 416, 2);

  // Marka üst mikro etiketi
  ctx.fillStyle = accent;
  ctx.font = "600 22px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("SAFICERIK LAB", 48, 132);

  // Kategori / Form kodu
  ctx.fillStyle = ink;
  ctx.font = "700 40px system-ui, -apple-system, sans-serif";
  ctx.fillText(labelCode, 48, 206);

  // Minimalist tipografi çizgileri (formül satır hissi)
  ctx.fillStyle = muted;
  ctx.fillRect(48, 250, 290, 10);
  ctx.fillRect(48, 274, 230, 8);
  ctx.fillRect(48, 296, 180, 8);

  // Alt sol vurgu dairesi + teknik çizgi
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(66, 382, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = ink;
  ctx.font = "600 20px monospace";
  ctx.fillText("INCI · 0–100", 98, 389);

  // Sağ alt ince ölçek çentikleri
  ctx.fillStyle = muted;
  for (let i = 0; i < 6; i += 1) {
    ctx.fillRect(360 + i * 18, 366, 6, i % 2 === 0 ? 28 : 16);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Yumuşak dairesel zemin temas gölgesi dokusu üretir.
 */
export function createContactShadowTexture(tintHex: string): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const color = new THREE.Color(tintHex);
  const r = Math.round(color.r * 255 * 0.35);
  const g = Math.round(color.g * 255 * 0.35);
  const b = Math.round(color.b * 255 * 0.35);

  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 120);
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.28)`);
  grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.12)`);
  grad.addColorStop(0.8, `rgba(${r}, ${g}, ${b}, 0.03)`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Bir Object3D ağacındaki tüm geometry, material ve texture kaynaklarını güvenli şekilde serbest bırakır.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((node) => {
    if (node instanceof THREE.Mesh || node instanceof THREE.Line || node instanceof THREE.Points) {
      if (node.geometry) {
        geometries.add(node.geometry);
      }
      const matList = Array.isArray(node.material) ? node.material : [node.material];
      for (const mat of matList) {
        if (!mat) continue;
        materials.add(mat);
        const record = mat as unknown as Record<string, unknown>;
        for (const key of Object.keys(record)) {
          const val = record[key];
          if (val instanceof THREE.Texture) {
            textures.add(val);
          }
        }
      }
    }
  });

  textures.forEach((tex) => tex.dispose());
  materials.forEach((mat) => mat.dispose());
  geometries.forEach((geo) => geo.dispose());
}

function makeGlassMaterial(tintHex: string, transmission = 0.84, roughness = 0.06): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(THEME_COLORS.surface).lerp(new THREE.Color(tintHex), 0.14),
    transmission,
    opacity: 1,
    transparent: true,
    roughness,
    metalness: 0,
    ior: 1.5,
    thickness: 0.65,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    attenuationColor: new THREE.Color(tintHex),
    attenuationDistance: 1.45,
    envMapIntensity: 1.15,
  });
}

function makeMetalMaterial(colorHex: string, roughness = 0.24): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    metalness: 0.86,
    roughness,
    envMapIntensity: 1.15,
  });
}

function makeMatteCosmeticMaterial(colorHex: string, roughness = 0.56): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorHex),
    roughness,
    metalness: 0.03,
    clearcoat: 0.16,
    clearcoatRoughness: 0.42,
    envMapIntensity: 0.7,
  });
}

function makeLiquidMaterial(colorHex: string): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorHex),
    roughness: 0.16,
    metalness: 0.02,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    envMapIntensity: 0.9,
  });
}

function addShadows(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const mat = child.material as THREE.MeshPhysicalMaterial;
      const isTransmissive = typeof mat?.transmission === "number" && mat.transmission > 0.3;
      child.castShadow = !isTransmissive;
      child.receiveShadow = true;
    }
  });
}

/** 1. Damlalıklı Cam Serum Şişesi */
function buildDropper(accent: string, wash: string, liquidTint: string, capColor: string, labelCode: string): THREE.Group {
  const g = new THREE.Group();

  // Cam şişe profili (LatheGeometry)
  const pts = [
    new THREE.Vector2(0.0, -1.0),
    new THREE.Vector2(0.46, -1.0),
    new THREE.Vector2(0.56, -0.92),
    new THREE.Vector2(0.58, -0.78),
    new THREE.Vector2(0.58, 0.22),
    new THREE.Vector2(0.52, 0.42),
    new THREE.Vector2(0.32, 0.56),
    new THREE.Vector2(0.24, 0.62),
    new THREE.Vector2(0.24, 0.78),
    new THREE.Vector2(0.21, 0.78),
  ];
  const bottleGeo = new THREE.LatheGeometry(pts, 48);
  const bottleMesh = new THREE.Mesh(bottleGeo, makeGlassMaterial(accent, 0.76, 0.11));
  g.add(bottleMesh);

  // İç serum sıvısı (opak: Three.js transmission pass'te cam içinden kırılımla görünür)
  const liquidGeo = new THREE.CylinderGeometry(0.495, 0.49, 1.02, 40);
  const liquidMesh = new THREE.Mesh(liquidGeo, makeLiquidMaterial(liquidTint));
  liquidMesh.position.y = -0.38;
  g.add(liquidMesh);

  // İç cam pipet çubuğu + mikro damla
  const pipetteMat = new THREE.MeshPhysicalMaterial({
    color: MAT.pipetteGlass,
    roughness: 0.15,
    metalness: 0.05,
    clearcoat: 1,
  });
  const pipetteStem = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 1.48, 20), pipetteMat);
  pipetteStem.position.y = -0.02;
  g.add(pipetteStem);

  const dropTip = new THREE.Mesh(new THREE.SphereGeometry(0.048, 20, 20), makeLiquidMaterial(accent));
  dropTip.scale.set(0.85, 1.35, 0.85);
  dropTip.position.y = -0.78;
  g.add(dropTip);

  // Ön minimalist etiket şeridi (200° sarılı)
  const labelTex = createEditorialLabelTexture(accent, wash, labelCode, "light");
  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex ?? undefined,
    color: labelTex ? THEME_COLORS.surface : LBL.lightBg,
    roughness: 0.72,
    metalness: 0.02,
  });
  const labelMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.586, 0.586, 0.78, 48, 1, true, -Math.PI * 0.55, Math.PI * 1.1),
    labelMat
  );
  labelMesh.position.y = -0.32;
  g.add(labelMesh);

  // Fırçalanmış metal yaka + kabartma bilezik
  const collarMat = makeMetalMaterial(MAT.collarMetal, 0.22);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.285, 0.24, 40), collarMat);
  collar.position.y = 0.74;
  g.add(collar);

  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.282, 0.014, 12, 40), makeMetalMaterial(MAT.collarMetalLight, 0.18));
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.y = 0.85;
  g.add(collarRing);

  // Yumuşak mat damlalık kauçuk başlık
  const bulbPts = [
    new THREE.Vector2(0.19, 0.85),
    new THREE.Vector2(0.19, 0.92),
    new THREE.Vector2(0.165, 1.05),
    new THREE.Vector2(0.16, 1.24),
    new THREE.Vector2(0.135, 1.34),
    new THREE.Vector2(0.08, 1.4),
    new THREE.Vector2(0.0, 1.42),
  ];
  const bulb = new THREE.Mesh(new THREE.LatheGeometry(bulbPts, 36), makeMatteCosmeticMaterial(capColor, 0.72));
  g.add(bulb);

  g.position.y = -0.15;
  return g;
}

/** 2. Geniş Kapaklı Krem Kavanozu */
function buildJar(accent: string, wash: string, liquidTint: string, capColor: string, labelCode: string): THREE.Group {
  const g = new THREE.Group();

  // Dış kalın buzlu cam / seramik gövde
  const jarPts = [
    new THREE.Vector2(0.0, -0.62),
    new THREE.Vector2(0.76, -0.62),
    new THREE.Vector2(0.88, -0.52),
    new THREE.Vector2(0.92, -0.34),
    new THREE.Vector2(0.92, 0.3),
    new THREE.Vector2(0.86, 0.42),
    new THREE.Vector2(0.82, 0.44),
  ];
  const outerJar = new THREE.Mesh(
    new THREE.LatheGeometry(jarPts, 52),
    makeGlassMaterial(accent, 0.52, 0.24)
  );
  g.add(outerJar);

  // İç yoğun krem dolgu haznesi
  const innerCream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.79, 0.77, 0.82, 44),
    makeMatteCosmeticMaterial(liquidTint, 0.36)
  );
  innerCream.position.y = -0.09;
  g.add(innerCream);

  // Ön etiket bandı
  const labelTex = createEditorialLabelTexture(accent, wash, labelCode, "light");
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.926, 0.926, 0.5, 52, 1, true, -Math.PI * 0.48, Math.PI * 0.96),
    new THREE.MeshStandardMaterial({
      map: labelTex ?? undefined,
      color: THEME_COLORS.surface,
      roughness: 0.72,
    })
  );
  label.position.y = -0.06;
  g.add(label);

  // Metalik ayırıcı şerit
  const trimRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.87, 0.018, 12, 48),
    makeMetalMaterial(MAT.jarTrimMetal, 0.2)
  );
  trimRing.rotation.x = Math.PI / 2;
  trimRing.position.y = 0.41;
  g.add(trimRing);

  // Geniş kapak (bevelled lathe)
  const lidPts = [
    new THREE.Vector2(0.89, 0.42),
    new THREE.Vector2(0.93, 0.45),
    new THREE.Vector2(0.93, 0.76),
    new THREE.Vector2(0.88, 0.82),
    new THREE.Vector2(0.0, 0.83),
  ];
  const lid = new THREE.Mesh(
    new THREE.LatheGeometry(lidPts, 52),
    makeMatteCosmeticMaterial(capColor, 0.38)
  );
  g.add(lid);

  g.rotation.x = 0.14;
  return g;
}

/** 3. Sıkmalı Kozmetik Tüp (Güneş kremi, BB/CC, diş macunu) */
function buildTube(accent: string, wash: string, _liquidTint: string, capColor: string, labelCode: string): THREE.Group {
  const g = new THREE.Group();

  // Kapak altta (klasik kozmetik tüp duruşu)
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.42, 40),
    makeMatteCosmeticMaterial(capColor, 0.35)
  );
  cap.position.y = -0.96;
  g.add(cap);

  // Flip-top kapak şeridi
  const flipLine = new THREE.Mesh(
    new THREE.TorusGeometry(0.33, 0.012, 10, 40),
    makeMetalMaterial(MAT.tubeFlipMetal, 0.24)
  );
  flipLine.rotation.x = Math.PI / 2;
  flipLine.position.y = -0.75;
  g.add(flipLine);

  // Deforme edilmiş konik-yassı kozmetik tüp gövdesi
  const tubeGeo = new THREE.CylinderGeometry(0.46, 0.33, 1.72, 48, 28, false);
  const pos = tubeGeo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // t = 0 altta (yuvarlak), t = 1 üstte (yassı crimp)
    const t = Math.min(1, Math.max(0, (y + 0.86) / 1.72));
    const ease = t * t * (3 - 2 * t);
    const xScale = 1 + 0.46 * ease;
    const zScale = Math.max(0.08, 1 - 0.91 * ease);
    pos.setXYZ(i, x * xScale, y, z * zScale);
  }
  tubeGeo.computeVertexNormals();

  const tubeMat = makeMatteCosmeticMaterial(wash, 0.42);
  const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
  tubeMesh.position.y = 0.11;
  g.add(tubeMesh);

  // Tüp üst sıcak pres (crimp) kenarı + mikro tırtıklar
  const crimpBar = new THREE.Mesh(
    new RoundedBoxGeometry(1.36, 0.16, 0.085, 3, 0.02),
    makeMatteCosmeticMaterial(accent, 0.44)
  );
  crimpBar.position.y = 1.02;
  g.add(crimpBar);

  // Ön yüzeyde hafif kavisli renkli marka etiketi
  const labelTex = createEditorialLabelTexture(accent, wash, labelCode, "light");
  const frontPatchGeo = new THREE.PlaneGeometry(0.76, 0.88, 12, 12);
  const fPos = frontPatchGeo.attributes.position;
  for (let i = 0; i < fPos.count; i += 1) {
    const fx = fPos.getX(i);
    const fy = fPos.getY(i);
    // Tüp yüzey profiline hafif oturma eğrisi
    const t = Math.min(1, Math.max(0, (fy + 0.6) / 1.45));
    const ease = t * t * (3 - 2 * t);
    const zCenter = 0.39 * (1 - 0.56 * ease);
    const curveZ = zCenter - fx * fx * (0.58 * (1 - 0.5 * ease));
    fPos.setZ(i, curveZ + 0.018);
  }
  frontPatchGeo.computeVertexNormals();
  const frontPatch = new THREE.Mesh(
    frontPatchGeo,
    new THREE.MeshStandardMaterial({
      map: labelTex ?? undefined,
      color: THEME_COLORS.surface,
      roughness: 0.65,
    })
  );
  frontPatch.position.y = 0.02;
  g.add(frontPatch);

  g.rotation.z = -0.08;
  return g;
}

/** 4. Pompalı Şişe */
function buildPump(accent: string, wash: string, liquidTint: string, capColor: string, labelCode: string): THREE.Group {
  const g = new THREE.Group();

  // Uzun omuzlu şeffaf/mat şişe gövdesi
  const bodyPts = [
    new THREE.Vector2(0.0, -1.08),
    new THREE.Vector2(0.46, -1.08),
    new THREE.Vector2(0.56, -0.98),
    new THREE.Vector2(0.57, 0.25),
    new THREE.Vector2(0.5, 0.45),
    new THREE.Vector2(0.24, 0.6),
    new THREE.Vector2(0.22, 0.72),
  ];
  const body = new THREE.Mesh(
    new THREE.LatheGeometry(bodyPts, 48),
    makeGlassMaterial(accent, 0.62, 0.18)
  );
  g.add(body);

  // İç jel/temizleyici sıvı
  const innerLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.49, 0.48, 1.2, 40),
    makeLiquidMaterial(liquidTint)
  );
  innerLiquid.position.y = -0.36;
  g.add(innerLiquid);

  // Ön etiket
  const labelTex = createEditorialLabelTexture(accent, wash, labelCode, "light");
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.576, 0.576, 0.88, 48, 1, true, -Math.PI * 0.52, Math.PI * 1.04),
    new THREE.MeshStandardMaterial({
      map: labelTex ?? undefined,
      color: THEME_COLORS.surface,
      roughness: 0.68,
    })
  );
  label.position.y = -0.34;
  g.add(label);

  // Vidalı yaka
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.27, 0.22, 36),
    makeMatteCosmeticMaterial(capColor, 0.34)
  );
  collar.position.y = 0.72;
  g.add(collar);

  // Pompa piston sapı
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.26, 24),
    makeMetalMaterial(MAT.pumpStemMetal, 0.2)
  );
  stem.position.y = 0.94;
  g.add(stem);

  // Pompa başı + uzanan eğimli ağızlık (nozzle)
  const head = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.14, 0.22, 32),
    makeMatteCosmeticMaterial(capColor, 0.3)
  );
  head.position.y = 1.12;
  g.add(head);

  const spout = new THREE.Mesh(
    new RoundedBoxGeometry(0.11, 0.1, 0.54, 3, 0.03),
    makeMatteCosmeticMaterial(capColor, 0.3)
  );
  spout.position.set(0, 1.13, 0.25);
  spout.rotation.x = 0.14;
  g.add(spout);

  // Uç eğimli dağıtıcı ipucu
  const tip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.04, 0.12, 18),
    makeMatteCosmeticMaterial(capColor, 0.3)
  );
  tip.position.set(0, 1.06, 0.49);
  tip.rotation.x = 0.35;
  g.add(tip);

  g.position.y = -0.05;
  return g;
}

/** 5. Düz Kapaklı Şişe (Tonik, Misel Su, Gül Suyu) */
function buildBottle(accent: string, wash: string, liquidTint: string, capColor: string, labelCode: string): THREE.Group {
  const g = new THREE.Group();

  const pts = [
    new THREE.Vector2(0.0, -1.1),
    new THREE.Vector2(0.42, -1.1),
    new THREE.Vector2(0.5, -1.0),
    new THREE.Vector2(0.51, 0.38),
    new THREE.Vector2(0.45, 0.58),
    new THREE.Vector2(0.24, 0.72),
    new THREE.Vector2(0.22, 0.84),
  ];
  const glass = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 48),
    makeGlassMaterial(accent, 0.82, 0.08)
  );
  g.add(glass);

  // İç berrak tonik/gül suyu hacmi (üstte zarif hava boşluğu bırakır)
  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.435, 0.43, 1.32, 40),
    makeLiquidMaterial(liquidTint)
  );
  liquid.position.y = -0.34;
  g.add(liquid);

  // Ön etiket
  const labelTex = createEditorialLabelTexture(accent, wash, labelCode, "light");
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.516, 0.516, 0.92, 48, 1, true, -Math.PI * 0.52, Math.PI * 1.04),
    new THREE.MeshStandardMaterial({
      map: labelTex ?? undefined,
      color: THEME_COLORS.surface,
      roughness: 0.72,
    })
  );
  label.position.y = -0.3;
  g.add(label);

  // Boyun metalik halka
  const neckRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.235, 0.016, 12, 36),
    makeMetalMaterial(MAT.bottleNeckMetal, 0.2)
  );
  neckRing.rotation.x = Math.PI / 2;
  neckRing.position.y = 0.75;
  g.add(neckRing);

  // Uzun sade düz kapak
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.245, 0.25, 0.42, 40),
    makeMatteCosmeticMaterial(capColor, 0.32)
  );
  cap.position.y = 0.96;
  g.add(cap);

  g.position.y = -0.05;
  return g;
}

/** 6. Ruj / Stick Dudak Balmı */
function buildLipstick(accent: string, _wash: string, liquidTint: string, capColor: string): THREE.Group {
  const g = new THREE.Group();

  const bodyGroup = new THREE.Group();

  // Alt lake/mat kare-yuvarlak kasa
  const base = new THREE.Mesh(
    new RoundedBoxGeometry(0.62, 0.96, 0.62, 5, 0.1),
    makeMatteCosmeticMaterial(capColor, 0.28)
  );
  base.position.y = -0.58;
  bodyGroup.add(base);

  // Alt taban metalik şerit
  const baseTrim = new THREE.Mesh(
    new RoundedBoxGeometry(0.635, 0.06, 0.635, 4, 0.02),
    makeMetalMaterial(MAT.champagneMetal, 0.18)
  );
  baseTrim.position.y = -0.14;
  bodyGroup.add(baseTrim);

  // Fırçalanmış şampanya metalik orta silindir
  const metalTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.235, 0.24, 0.68, 40),
    makeMetalMaterial(MAT.champagneMetalLight, 0.16)
  );
  metalTube.position.y = 0.22;
  bodyGroup.add(metalTube);

  // Eğik kesimli saten ruj ucu (bullet)
  const bulletGeo = new THREE.CylinderGeometry(0.18, 0.195, 0.66, 40, 12);
  const bPos = bulletGeo.attributes.position;
  for (let i = 0; i < bPos.count; i += 1) {
    const bx = bPos.getX(i);
    const by = bPos.getY(i);
    const bz = bPos.getZ(i);
    // Üst kısmı karakteristik 38° ruj eğimiyle kes
    const cutY = 0.14 + bz * 0.95;
    if (by > cutY) {
      bPos.setY(i, cutY);
    }
    // Üste doğru zarif daralma
    const topT = Math.max(0, (by + 0.1) / 0.45);
    bPos.setX(i, bx * (1 - topT * 0.14));
  }
  bulletGeo.computeVertexNormals();

  const bulletMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(liquidTint),
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
  });
  const bullet = new THREE.Mesh(bulletGeo, bulletMat);
  bullet.position.y = 0.76;
  bodyGroup.add(bullet);

  bodyGroup.position.x = -0.22;
  bodyGroup.rotation.z = 0.06;
  g.add(bodyGroup);

  // Yanında duran manyetik kapak (silueti anında ruj olarak okutur)
  const sideCap = new THREE.Mesh(
    new RoundedBoxGeometry(0.58, 1.02, 0.58, 5, 0.1),
    makeMatteCosmeticMaterial(accent, 0.34)
  );
  sideCap.position.set(0.55, -0.56, 0.12);
  sideCap.rotation.y = -0.35;
  g.add(sideCap);

  g.position.y = -0.05;
  return g;
}

/** 7. Maskara / İnce Silindirik Tüp + Aplikatör */
function buildMascara(accent: string, _wash: string, _liquidTint: string, capColor: string): THREE.Group {
  const g = new THREE.Group();

  // Sol: İnce silindirik tüp
  const tubeGroup = new THREE.Group();
  const tubeBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 1.72, 40),
    makeMatteCosmeticMaterial(accent, 0.34)
  );
  tubeBody.position.y = -0.18;
  tubeGroup.add(tubeBody);

  const tubeNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.26, 32),
    makeMetalMaterial(MAT.mascaraNeckMetal, 0.18)
  );
  tubeNeck.position.y = 0.8;
  tubeGroup.add(tubeNeck);

  const tubeBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.226, 0.226, 0.1, 40),
    makeMetalMaterial(MAT.mascaraBandMetal, 0.2)
  );
  tubeBand.position.y = 0.54;
  tubeGroup.add(tubeBand);

  tubeGroup.position.set(-0.34, 0, 0);
  tubeGroup.rotation.z = 0.14;
  g.add(tubeGroup);

  // Sağ: Çıkarılmış aplikatör fırçası (tutma sapı + ince çelik mil + fırça başı)
  const wandGroup = new THREE.Group();

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.21, 0.72, 36),
    makeMatteCosmeticMaterial(capColor, 0.3)
  );
  handle.position.y = 0.7;
  wandGroup.add(handle);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.95, 16),
    makeMetalMaterial(MAT.mascaraStemMetal, 0.16)
  );
  stem.position.y = -0.12;
  wandGroup.add(stem);

  // Kıl dokulu maskara fırça başlığı (kademeli halka kümeleri)
  const bristleMat = makeMatteCosmeticMaterial(MAT.mascaraBristle, 0.82);
  const ringCount = 11;
  for (let i = 0; i < ringCount; i += 1) {
    const t = i / (ringCount - 1);
    const taper = Math.sin(t * Math.PI);
    const radius = 0.045 + taper * 0.095;
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 0.9, 0.036, 16),
      bristleMat
    );
    disc.position.y = -0.58 - i * 0.048;
    wandGroup.add(disc);
  }

  wandGroup.position.set(0.38, 0.04, 0.14);
  wandGroup.rotation.z = -0.18;
  g.add(wandGroup);

  return g;
}

/** 8. Yarı Açık Aynalı Palet (Far, Allık, Pudra, Bronzer) */
function buildCompact(accent: string, wash: string, liquidTint: string, capColor: string): THREE.Group {
  const g = new THREE.Group();

  // Alt palet kasası
  const baseCase = new THREE.Mesh(
    new RoundedBoxGeometry(1.42, 0.24, 1.32, 5, 0.08),
    makeMatteCosmeticMaterial(wash, 0.36)
  );
  baseCase.position.y = -0.42;
  g.add(baseCase);

  // İç metalik çerçeve kenarı
  const innerRim = new THREE.Mesh(
    new RoundedBoxGeometry(1.18, 0.05, 1.08, 4, 0.03),
    makeMetalMaterial(MAT.compactRimMetal, 0.22)
  );
  innerRim.position.y = -0.295;
  g.add(innerRim);

  // Kadifemsi preslenmiş allık/pudra/bronzer tavası + kabartma halka
  const panMat = makeMatteCosmeticMaterial(liquidTint, 0.78);
  const pan = new THREE.Mesh(new RoundedBoxGeometry(1.06, 0.08, 0.96, 4, 0.04), panMat);
  pan.position.y = -0.27;
  g.add(pan);

  const embossRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.015, 10, 36),
    makeMatteCosmeticMaterial(accent, 0.72)
  );
  embossRing.rotation.x = Math.PI / 2;
  embossRing.position.y = -0.228;
  g.add(embossRing);

  // Arka menteşe + 106° açık ayna kapağı
  const hinge = new THREE.Group();
  hinge.position.set(0, -0.32, -0.62);
  hinge.rotation.x = -1.72; // Yarı açık stüdyo açısı (~98 derece)

  const lidShell = new THREE.Mesh(
    new RoundedBoxGeometry(1.42, 0.16, 1.32, 5, 0.07),
    makeMatteCosmeticMaterial(capColor, 0.32)
  );
  lidShell.position.set(0, 0.08, 0.62);
  hinge.add(lidShell);

  // Yansıtıcı iç ayna yüzeyi
  const mirrorMat = new THREE.MeshPhysicalMaterial({
    color: MAT.compactMirror,
    metalness: 0.97,
    roughness: 0.04,
    clearcoat: 1,
    envMapIntensity: 1.5,
  });
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.02), mirrorMat);
  mirror.rotation.x = Math.PI / 2;
  mirror.position.set(0, -0.004, 0.62);
  hinge.add(mirror);

  g.add(hinge);

  g.rotation.x = 0.24;
  g.position.y = -0.05;
  return g;
}

/** 9. Kare Cam Oje Şişesi + Uzun Kapak */
function buildNailPolish(accent: string, _wash: string, liquidTint: string, capColor: string): THREE.Group {
  const g = new THREE.Group();

  // Kalın duvarlı kare kristal cam gövde
  const outerGlass = new THREE.Mesh(
    new RoundedBoxGeometry(1.06, 1.06, 0.82, 5, 0.12),
    makeGlassMaterial(accent, 0.84, 0.06)
  );
  outerGlass.position.y = -0.52;
  g.add(outerGlass);

  // İç parlak oje dolgusu (opak yüksek parlaklık — kalın cam taban görünür)
  const innerLacquer = new THREE.Mesh(
    new RoundedBoxGeometry(0.84, 0.78, 0.62, 4, 0.08),
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(liquidTint),
      roughness: 0.1,
      metalness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    })
  );
  innerLacquer.position.y = -0.44;
  g.add(innerLacquer);

  // Cam boyun bileziği
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.22, 0.18, 32),
    makeGlassMaterial(accent, 0.78, 0.08)
  );
  neck.position.y = 0.08;
  g.add(neck);

  // Uzun ikonik ince mat oje fırça kapağı
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.2, 1.08, 36),
    makeMatteCosmeticMaterial(capColor, 0.26)
  );
  cap.position.y = 0.68;
  g.add(cap);

  const capRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.198, 0.012, 10, 36),
    makeMetalMaterial(MAT.nailCapMetal, 0.2)
  );
  capRing.rotation.x = Math.PI / 2;
  capRing.position.y = 0.15;
  g.add(capRing);

  return g;
}

/** 10. Sprey / Aerosol Şişe */
function buildSpray(accent: string, wash: string, liquidTint: string, capColor: string, labelCode: string): THREE.Group {
  const g = new THREE.Group();

  // Uzun kavisli omuzlu sprey gövdesi
  const pts = [
    new THREE.Vector2(0.0, -1.12),
    new THREE.Vector2(0.42, -1.12),
    new THREE.Vector2(0.48, -1.04),
    new THREE.Vector2(0.48, 0.36),
    new THREE.Vector2(0.44, 0.54),
    new THREE.Vector2(0.28, 0.72),
    new THREE.Vector2(0.2, 0.78),
  ];
  const body = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 48),
    makeGlassMaterial(accent, 0.56, 0.22)
  );
  g.add(body);

  // İç parfüm/sis sıvısı
  const inner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.41, 0.41, 1.32, 40),
    makeLiquidMaterial(liquidTint)
  );
  inner.position.y = -0.34;
  g.add(inner);

  // Ön etiket
  const labelTex = createEditorialLabelTexture(accent, wash, labelCode, "light");
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.486, 0.486, 0.88, 48, 1, true, -Math.PI * 0.52, Math.PI * 1.04),
    new THREE.MeshStandardMaterial({
      map: labelTex ?? undefined,
      color: THEME_COLORS.surface,
      roughness: 0.65,
    })
  );
  label.position.y = -0.32;
  g.add(label);

  // Fırçalanmış metal atomizer yakası
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.22, 0.2, 36),
    makeMetalMaterial(MAT.sprayCollarMetal, 0.18)
  );
  collar.position.y = 0.86;
  g.add(collar);

  // Sprey basma düğmesi + ön püskürtme deliği
  const actuator = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.175, 0.24, 36),
    makeMatteCosmeticMaterial(capColor, 0.32)
  );
  actuator.position.y = 1.07;
  g.add(actuator);

  const nozzleDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.04, 18),
    makeMetalMaterial(MAT.sprayNozzleMetal, 0.25)
  );
  nozzleDot.rotation.x = Math.PI / 2;
  nozzleDot.position.set(0, 1.08, 0.17);
  g.add(nozzleDot);

  // Zarif havada süzülen 3 mikro sis damlacığı (sprey formunu anında vurgular)
  const mistMat = makeGlassMaterial(accent, 0.68, 0.08);
  const droplets: [number, number, number, number][] = [
    [0.08, 1.14, 0.34, 0.036],
    [-0.06, 1.22, 0.44, 0.028],
    [0.14, 1.05, 0.46, 0.022],
  ];
  for (const [dx, dy, dz, r] of droplets) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 16), mistMat);
    drop.position.set(dx, dy, dz);
    g.add(drop);
  }

  g.position.y = -0.05;
  return g;
}

/** 11. Roll-on / Stick Ambalaj */
function buildStick(accent: string, wash: string, liquidTint: string, capColor: string, labelCode: string): THREE.Group {
  const g = new THREE.Group();

  // Oval ergonomik gövde
  const shell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.52, 1.48, 48),
    makeMatteCosmeticMaterial(wash, 0.42)
  );
  shell.scale.set(1.08, 1, 0.68);
  shell.position.y = -0.22;
  g.add(shell);

  // Alt çevirme tekerleği (twist-dial)
  const dial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.49, 0.46, 0.24, 40),
    makeMatteCosmeticMaterial(capColor, 0.36)
  );
  dial.scale.set(1.06, 1, 0.66);
  dial.position.y = -1.04;
  g.add(dial);

  // Üst yaka halkası
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.57, 0.57, 0.14, 48),
    makeMatteCosmeticMaterial(accent, 0.36)
  );
  rim.scale.set(1.08, 1, 0.68);
  rim.position.y = 0.56;
  g.add(rim);

  // Kubbeli yumuşak balm / roll-on başlığı
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.49, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(liquidTint),
      roughness: 0.24,
      metalness: 0.02,
      clearcoat: 0.52,
      clearcoatRoughness: 0.2,
    })
  );
  dome.scale.set(1.04, 1.05, 0.64);
  dome.position.y = 0.56;
  g.add(dome);

  // Ön minimalist etiket plakası
  const labelTex = createEditorialLabelTexture(accent, wash, labelCode, "light");
  const patch = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.82),
    new THREE.MeshStandardMaterial({
      map: labelTex ?? undefined,
      color: THEME_COLORS.surface,
      roughness: 0.68,
    })
  );
  patch.position.set(0, -0.2, 0.39);
  g.add(patch);

  return g;
}

/** 12. Kozmetik Kalem (Göz / Dudak / Kaş Kalemi) */
function buildPencil(accent: string, _wash: string, liquidTint: string, capColor: string): THREE.Group {
  const g = new THREE.Group();

  const pencilAxis = new THREE.Group();

  // 12 yüzeyli klasik ahşap kozmetik kalem gövdesi
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 1.92, 12),
    makeMatteCosmeticMaterial(accent, 0.38)
  );
  barrel.position.y = -0.18;
  pencilAxis.add(barrel);

  // Alt metalik uç kapak (ferrule)
  const ferrule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.144, 0.142, 0.24, 24),
    makeMetalMaterial(MAT.pencilFerruleMetal, 0.2)
  );
  ferrule.position.y = -1.24;
  pencilAxis.add(ferrule);

  // Gövde ortası zarif altın şerit
  const ring = new THREE.Mesh(
    new THREE.CylinderGeometry(0.146, 0.146, 0.06, 24),
    makeMetalMaterial(MAT.pencilRingMetal, 0.18)
  );
  ring.position.y = 0.42;
  pencilAxis.add(ring);

  // Yontulmuş doğal sedir ahşap koni
  const woodCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.46, 24),
    makeMatteCosmeticMaterial(MAT.pencilWood, 0.72)
  );
  woodCone.position.y = 1.01;
  pencilAxis.add(woodCone);

  // Koyu espresso pigmentli kalem ucu
  const leadTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.056, 0.19, 20),
    makeMatteCosmeticMaterial(capColor, 0.28)
  );
  leadTip.position.y = 1.15;
  pencilAxis.add(leadTip);

  // Çapraz editoryal duruş
  pencilAxis.rotation.z = -0.46;
  pencilAxis.position.set(0.08, 0.04, 0);
  g.add(pencilAxis);

  // Eşlikçi kısa kapak (alt sağda denge unsuru)
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.16, 0.62, 24),
    makeMatteCosmeticMaterial(liquidTint, 0.34)
  );
  cap.position.set(-0.52, -0.78, 0.2);
  cap.rotation.z = 0.32;
  g.add(cap);

  return g;
}

/** 13. Kağıt Maske Poşeti (Yastıklı Folyo Saşe) */
function buildSheetMask(accent: string, wash: string, _liquidTint: string, _capColor: string, labelCode: string): THREE.Group {
  const g = new THREE.Group();

  // Kenarları preslenmiş, ortası yumuşak şişkin saşe poşet
  const pouchGeo = new THREE.BoxGeometry(1.52, 2.08, 0.05, 22, 28, 2);
  const pos = pouchGeo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = x / 0.76; // -1..1
    const ny = y / 1.04; // -1..1
    // Dış %12 ısı mühür kenarını düz tut, iç gövdeyi yumuşak şişir
    const innerX = Math.max(0, 1 - Math.abs(nx) / 0.88);
    const innerY = Math.max(0, 1 - Math.abs(ny) / 0.9);
    const bulge = Math.sin(innerX * Math.PI * 0.5) * Math.sin(innerY * Math.PI * 0.5);
    const zSign = z >= 0 ? 1 : -1;
    pos.setZ(i, z + zSign * bulge * 0.13);
  }
  pouchGeo.computeVertexNormals();

  const foilMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(wash),
    roughness: 0.34,
    metalness: 0.22,
    clearcoat: 0.32,
    clearcoatRoughness: 0.28,
    envMapIntensity: 0.95,
  });
  const pouch = new THREE.Mesh(pouchGeo, foilMat);
  g.add(pouch);

  // Ön baskı etiketi (hafif kavisli poşet yüzeyine oturur)
  const labelTex = createEditorialLabelTexture(accent, wash, labelCode, "tinted");
  const artGeo = new THREE.PlaneGeometry(1.16, 1.48, 12, 16);
  const aPos = artGeo.attributes.position;
  for (let i = 0; i < aPos.count; i += 1) {
    const ax = aPos.getX(i);
    const ay = aPos.getY(i);
    const innerX = Math.max(0, 1 - Math.abs(ax / 0.76) / 0.88);
    const innerY = Math.max(0, 1 - Math.abs(ay / 1.04) / 0.9);
    const bulge = Math.sin(innerX * Math.PI * 0.5) * Math.sin(innerY * Math.PI * 0.5);
    aPos.setZ(i, 0.032 + bulge * 0.13);
  }
  artGeo.computeVertexNormals();

  const art = new THREE.Mesh(
    artGeo,
    new THREE.MeshStandardMaterial({
      map: labelTex ?? undefined,
      color: THEME_COLORS.surface,
      roughness: 0.45,
      metalness: 0.12,
    })
  );
  g.add(art);

  // Üst yırtma çentiği vurgu şeridi
  const tearStrip = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.03, 0.062),
    makeMatteCosmeticMaterial(accent, 0.42)
  );
  tearStrip.position.y = 0.84;
  g.add(tearStrip);

  g.rotation.y = -0.18;
  g.rotation.z = -0.04;
  return g;
}

/** 14. Kalıp Sabun / Katı Şampuan */
function buildBar(accent: string, wash: string, liquidTint: string, _capColor: string, labelCode: string): THREE.Group {
  const g = new THREE.Group();

  // Organik yuvarlatılmış soğuk işlem zeytin sabunu kalıbı
  const soapGeo = new RoundedBoxGeometry(1.66, 1.06, 0.56, 6, 0.22);
  const soapMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(liquidTint).lerp(new THREE.Color(MAT.soapBlend), 0.28),
    roughness: 0.78,
    metalness: 0.0,
    clearcoat: 0.06,
    envMapIntensity: 0.55,
  });
  const soap = new THREE.Mesh(soapGeo, soapMat);
  g.add(soap);

  // Orta kraft kağıt kuşak (artisan sabun sargısı)
  const labelTex = createEditorialLabelTexture(accent, wash, labelCode, "light");
  const band = new THREE.Mesh(
    new RoundedBoxGeometry(0.66, 1.09, 0.59, 4, 0.05),
    new THREE.MeshStandardMaterial({
      color: MAT.soapBandPaper,
      roughness: 0.82,
    })
  );
  g.add(band);

  // Kuşak ön baskı yüzeyi
  const frontLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.86),
    new THREE.MeshStandardMaterial({
      map: labelTex ?? undefined,
      color: THEME_COLORS.surface,
      roughness: 0.8,
    })
  );
  frontLabel.position.z = 0.299;
  g.add(frontLabel);

  // Sabun üzerinde kabartma botanik mühür halkası (sol köşe)
  const stamp = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.015, 10, 32),
    makeMatteCosmeticMaterial(accent, 0.75)
  );
  stamp.position.set(-0.56, 0.02, 0.282);
  g.add(stamp);

  g.rotation.x = 0.22;
  g.rotation.z = -0.06;
  return g;
}

/** 15. Kutu / Paket (Tablet/Toz Deterjan, Islak Mendil) */
function buildBox(accent: string, wash: string, _liquidTint: string, capColor: string, labelCode: string): THREE.Group {
  const g = new THREE.Group();

  // Mimari karton kutu gövdesi
  const boxBody = new THREE.Mesh(
    new RoundedBoxGeometry(1.48, 1.88, 0.74, 4, 0.045),
    makeMatteCosmeticMaterial(MAT.boxCardboard, 0.64)
  );
  g.add(boxBody);

  // Üst renk bloğu (editorial iki tonlu kutu tasarımı)
  const topBand = new THREE.Mesh(
    new RoundedBoxGeometry(1.495, 0.44, 0.755, 4, 0.045),
    makeMatteCosmeticMaterial(accent, 0.48)
  );
  topBand.position.y = 0.73;
  g.add(topBand);

  // Üst kapak açma çizgisi
  const flapCrease = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.018, 0.02),
    makeMatteCosmeticMaterial(capColor, 0.5)
  );
  flapCrease.position.set(0, 0.945, 0.14);
  g.add(flapCrease);

  // Ön baskı etiketi
  const labelTex = createEditorialLabelTexture(accent, wash, labelCode, "light");
  const frontArt = new THREE.Mesh(
    new THREE.PlaneGeometry(1.24, 1.24),
    new THREE.MeshStandardMaterial({
      map: labelTex ?? undefined,
      color: THEME_COLORS.surface,
      roughness: 0.7,
    })
  );
  frontArt.position.set(0, -0.14, 0.374);
  g.add(frontArt);

  // Yan yüzde ince vurgu şeridi
  const sideAccent = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 1.24),
    makeMatteCosmeticMaterial(wash, 0.65)
  );
  sideAccent.rotation.y = Math.PI / 2;
  sideAccent.position.set(0.744, -0.14, 0);
  g.add(sideAccent);

  g.rotation.y = -0.32;
  return g;
}

/**
 * Seçilen 15 ambalaj formundan birini stüdyo ölçeğinde normalize edilmiş
 * Three.js Group olarak inşa eder.
 */
export function buildPackagingGroup(form: PackagingFormId): THREE.Group {
  const theme = PACKAGING_THEMES[form];
  const { accent, wash, liquidTint, capColor, labelCode } = theme;

  let model: THREE.Group;
  switch (form) {
    case "dropper":
      model = buildDropper(accent, wash, liquidTint, capColor, labelCode);
      break;
    case "jar":
      model = buildJar(accent, wash, liquidTint, capColor, labelCode);
      break;
    case "tube":
      model = buildTube(accent, wash, liquidTint, capColor, labelCode);
      break;
    case "pump":
      model = buildPump(accent, wash, liquidTint, capColor, labelCode);
      break;
    case "bottle":
      model = buildBottle(accent, wash, liquidTint, capColor, labelCode);
      break;
    case "lipstick":
      model = buildLipstick(accent, wash, liquidTint, capColor);
      break;
    case "mascara":
      model = buildMascara(accent, wash, liquidTint, capColor);
      break;
    case "compact":
      model = buildCompact(accent, wash, liquidTint, capColor);
      break;
    case "nail-polish":
      model = buildNailPolish(accent, wash, liquidTint, capColor);
      break;
    case "spray":
      model = buildSpray(accent, wash, liquidTint, capColor, labelCode);
      break;
    case "stick":
      model = buildStick(accent, wash, liquidTint, capColor, labelCode);
      break;
    case "pencil":
      model = buildPencil(accent, wash, liquidTint, capColor);
      break;
    case "sheet-mask":
      model = buildSheetMask(accent, wash, liquidTint, capColor, labelCode);
      break;
    case "bar":
      model = buildBar(accent, wash, liquidTint, capColor, labelCode);
      break;
    case "box":
      model = buildBox(accent, wash, liquidTint, capColor, labelCode);
      break;
    default:
      model = buildDropper(accent, wash, liquidTint, capColor, labelCode);
      break;
  }

  addShadows(model);

  // Tüm 15 formu kamera kadrajında dengeli ve tutarlı boyuta normalize et
  const wrapper = new THREE.Group();
  wrapper.add(model);

  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  model.position.sub(center);

  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const targetSpan = 2.25;
  const scale = targetSpan / maxDim;
  wrapper.scale.setScalar(scale);

  return wrapper;
}
