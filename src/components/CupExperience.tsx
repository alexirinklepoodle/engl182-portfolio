import { Component, useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import * as THREE from "three";
import type { Drink, DrinkId } from "../data/archive";
import { drinks } from "../data/archive";
import { asset } from "../lib/asset";

const SLEEVE_SRC = asset("artwork/sleeve-colored.jpg");
const TAU = Math.PI * 2;

type Listener = () => void;

type Turntable = {
  y: number;
  x: number;
  interacted: boolean;
  addY: (delta: number, fromUser: boolean) => void;
  setX: (value: number) => void;
  reset: () => void;
  subscribe: (listener: Listener) => () => void;
};

function createTurntable(): Turntable {
  const listeners = new Set<Listener>();
  const emit = () => listeners.forEach((listener) => listener());
  return {
    y: 0.15,
    x: 0.16,
    interacted: false,
    addY(delta, fromUser) {
      this.y += delta;
      if (fromUser) this.interacted = true;
      emit();
    },
    setX(value) {
      this.x = Math.max(-0.2, Math.min(0.62, value));
      this.interacted = true;
      emit();
    },
    reset() {
      this.y = 0.15;
      this.x = 0.16;
      this.interacted = true;
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type StageBoundaryProps = {
  children: ReactNode;
  fallback: ReactNode;
  onError: () => void;
};

class StageBoundary extends Component<StageBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(): void {
    this.props.onError();
  }

  render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

type ViewProps = {
  drink: Drink;
  turntable: Turntable;
  onFail?: () => void;
};

function CupSolid({ drink, turntable, onFail }: ViewProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const drinkRef = useRef(drink);
  const onFailRef = useRef(onFail);
  const worldRef = useRef<CupWorld | null>(null);
  const [ready, setReady] = useState(false);
  drinkRef.current = drink;
  onFailRef.current = onFail;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    let frame = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    const fail = () => {
      if (!disposed) onFailRef.current?.();
    };

    try {
      const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer = gl;
      if (!gl.getContext()) {
        gl.dispose();
        fail();
        return;
      }
      gl.setClearColor(0x000000, 0);
      gl.outputColorSpace = THREE.SRGBColorSpace;
      gl.toneMapping = THREE.NoToneMapping;
      const canvas = gl.domElement;
        canvas.className = "cup-canvas";
        mount.appendChild(canvas);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
        camera.position.set(0.15, 0.55, 8.4);
        camera.lookAt(0, 0.05, 0);

        scene.add(new THREE.AmbientLight(0xfff8ef, 0.72));
        scene.add(new THREE.HemisphereLight(0xfff6ea, 0xc4b39a, 0.45));
        const key = new THREE.DirectionalLight(0xfff4e8, 0.7);
        key.position.set(2.8, 4.6, 3.4);
        scene.add(key);
        const fill = new THREE.DirectionalLight(0xd9c4a2, 0.28);
        fill.position.set(-3.5, 1.6, -2);
        scene.add(fill);

        const CUP_H = 3.2;
        const CUP_TOP_R = 1.05;
        const CUP_BOT_R = 0.7;
        const BOTTOM_Y = -CUP_H / 2;
        const SLEEVE_H = 1.82;
        const SLEEVE_Y = -0.08;

        const radiusAt = (y: number) => {
          const t = (y - BOTTOM_Y) / CUP_H;
          return CUP_BOT_R + (CUP_TOP_R - CUP_BOT_R) * t;
        };

        const group = new THREE.Group();
        scene.add(group);

        const cupMat = new THREE.MeshStandardMaterial({
          color: 0xf7f1e6,
          roughness: 0.18,
          metalness: 0,
          transparent: true,
          opacity: 0.2,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(CUP_TOP_R, CUP_BOT_R, CUP_H, 72, 1, true), cupMat);
        group.add(cup);

        const floor = new THREE.Mesh(
          new THREE.CircleGeometry(CUP_BOT_R * 0.96, 48),
          new THREE.MeshStandardMaterial({ color: 0xe7dccb, roughness: 0.7 }),
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = BOTTOM_Y + 0.015;
        group.add(floor);

        const rim = new THREE.Mesh(
          new THREE.TorusGeometry(CUP_TOP_R, 0.028, 12, 72),
          new THREE.MeshStandardMaterial({ color: 0xf4eee4, roughness: 0.35 }),
        );
        rim.rotation.x = Math.PI / 2;
        rim.position.y = BOTTOM_Y + CUP_H;
        group.add(rim);

        const lid = new THREE.Mesh(
          new THREE.CylinderGeometry(CUP_TOP_R * 1.04, CUP_TOP_R * 1.04, 0.09, 64),
          new THREE.MeshStandardMaterial({ color: 0xf6f1e7, roughness: 0.42 }),
        );
        lid.position.y = BOTTOM_Y + CUP_H + 0.07;
        group.add(lid);

        const straw = new THREE.Mesh(
          new THREE.CylinderGeometry(0.035, 0.035, 1.35, 16),
          new THREE.MeshStandardMaterial({ color: 0x3a312c, roughness: 0.45 }),
        );
        straw.position.set(0.32, BOTTOM_Y + CUP_H + 0.62, 0.08);
        straw.rotation.z = -0.22;
        straw.rotation.x = 0.08;
        group.add(straw);

        const sleeveMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.92,
          metalness: 0,
          side: THREE.FrontSide,
        });
        const sleeveTopY = SLEEVE_Y + SLEEVE_H / 2;
        const sleeveBottomY = SLEEVE_Y - SLEEVE_H / 2;
        const sleeve = new THREE.Mesh(
          new THREE.CylinderGeometry(
            radiusAt(sleeveTopY) + 0.03,
            radiusAt(sleeveBottomY) + 0.03,
            SLEEVE_H,
            80,
            1,
            true,
          ),
          sleeveMat,
        );
        sleeve.position.y = SLEEVE_Y;
        sleeve.rotation.y = Math.PI;
        group.add(sleeve);

        const liquidMat = new THREE.MeshStandardMaterial({
          color: drinkRef.current.liquid,
          roughness: 0.28,
          metalness: 0,
          transparent: true,
          opacity: drinkRef.current.opacity,
          depthWrite: false,
        });
        const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.4, 1, 48), liquidMat);
        group.add(liquid);

        const foamMat = new THREE.MeshStandardMaterial({
          color: drinkRef.current.foam ?? "#F3E2BC",
          roughness: 0.86,
        });
        const foam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.24, 48), foamMat);
        foam.visible = Boolean(drinkRef.current.foam);
        group.add(foam);

        const pearlGeo = new THREE.SphereGeometry(0.072, 16, 12);
        const pearlMat = new THREE.MeshStandardMaterial({ color: 0x16110f, roughness: 0.32 });
        const pearls = new THREE.Group();
        const spots: Array<[number, number]> = [
          [0.1, 0.04],
          [-0.12, 0.1],
          [0.02, -0.14],
          [-0.16, -0.05],
          [0.16, -0.08],
          [-0.02, 0.15],
          [0.12, 0.13],
          [-0.14, -0.13],
          [0.18, 0.05],
          [-0.08, 0.02],
          [0.05, -0.05],
          [-0.18, 0.08],
        ];
        spots.forEach(([x, z], index) => {
          const pearl = new THREE.Mesh(pearlGeo, pearlMat);
          pearl.position.set(x, BOTTOM_Y + 0.12 + (index % 4) * 0.05, z);
          pearls.add(pearl);
        });
        pearls.visible = drinkRef.current.pearls;
        group.add(pearls);

        const shadow = new THREE.Mesh(
          new THREE.CircleGeometry(1.15, 40),
          new THREE.MeshBasicMaterial({ color: 0x201b19, transparent: true, opacity: 0.08, depthWrite: false }),
        );
        shadow.rotation.x = -Math.PI / 2;
        shadow.scale.set(1.2, 1, 0.72);
        shadow.position.y = BOTTOM_Y - 0.03;
        scene.add(shadow);

        const world: CupWorld = {
          liquid,
          foam,
          pearls,
          liquidMat,
          foamMat,
          radiusAt,
          bottomY: BOTTOM_Y,
          cupHeight: CUP_H,
          sleeveTop: sleeveTopY,
        };
        worldRef.current = world;
        applyDrink(world, drinkRef.current);

        const loader = new THREE.TextureLoader();
        loader.load(
          SLEEVE_SRC,
          (texture) => {
            if (disposed) {
              texture.dispose();
              return;
            }
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
            sleeveMat.map = texture;
            sleeveMat.needsUpdate = true;
            setReady(true);
          },
          undefined,
          () => fail(),
        );

        const resize = () => {
          const width = mount.clientWidth;
          const height = mount.clientHeight;
          if (width === 0 || height === 0) return;
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 700 ? 1.5 : 2));
          gl.setSize(width, height, false);
        };
        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(mount);

        let dragging = false;
        let lastX = 0;
        let lastY = 0;
        let velocity = 0;

        const onPointerDown = (event: PointerEvent) => {
          dragging = true;
          lastX = event.clientX;
          lastY = event.clientY;
          velocity = 0;
          turntable.interacted = true;
          canvas.setPointerCapture(event.pointerId);
          canvas.classList.add("is-grabbing");
        };
        const onPointerMove = (event: PointerEvent) => {
          if (!dragging) return;
          const dx = event.clientX - lastX;
          const dy = event.clientY - lastY;
          lastX = event.clientX;
          lastY = event.clientY;
          velocity = dx * 0.008;
          turntable.y += velocity;
          turntable.setX(turntable.x + dy * 0.004);
        };
        const onPointerUp = () => {
          dragging = false;
          canvas.classList.remove("is-grabbing");
        };

        canvas.addEventListener("pointerdown", onPointerDown);
        canvas.addEventListener("pointermove", onPointerMove);
        canvas.addEventListener("pointerup", onPointerUp);
        canvas.addEventListener("pointercancel", onPointerUp);

        const tick = () => {
          if (!dragging) {
            const reduce = prefersReducedMotion();
            if (!reduce && !turntable.interacted) turntable.y += 0.0035;
            else if (!reduce) {
              turntable.y += velocity;
              velocity *= 0.94;
            }
          }
          group.rotation.y = turntable.y;
          group.rotation.x = turntable.x;
          gl.render(scene, camera);
          frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);

        return () => {
          disposed = true;
          cancelAnimationFrame(frame);
          observer.disconnect();
          canvas.removeEventListener("pointerdown", onPointerDown);
          canvas.removeEventListener("pointermove", onPointerMove);
          canvas.removeEventListener("pointerup", onPointerUp);
          canvas.removeEventListener("pointercancel", onPointerUp);
          sleeveMat.map?.dispose();
          scene.traverse((object) => {
            if (object instanceof THREE.Mesh) {
              object.geometry.dispose();
              const materials = Array.isArray(object.material) ? object.material : [object.material];
              materials.forEach((material) => material.dispose());
            }
          });
          gl.dispose();
          canvas.remove();
          worldRef.current = null;
        };
    } catch {
      renderer?.dispose();
      fail();
      return () => {
        disposed = true;
      };
    }
  }, [turntable]);

  useEffect(() => {
    const world = worldRef.current;
    if (!world) return;
    applyDrink(world, drink);
  }, [drink, ready]);

  return (
    <div className="stage-mount" ref={mountRef} data-ready={ready ? "true" : "false"}>
      <p className="visually-hidden" aria-live="polite">
        {ready ? "Cup ready" : "Preparing the cup"}
      </p>
    </div>
  );
}

type CupWorld = {
  liquid: THREE.Mesh;
  foam: THREE.Mesh;
  pearls: THREE.Group;
  liquidMat: THREE.MeshStandardMaterial;
  foamMat: THREE.MeshStandardMaterial;
  radiusAt: (y: number) => number;
  bottomY: number;
  cupHeight: number;
  sleeveTop: number;
};

function applyDrink(world: CupWorld, drink: Drink) {
  const lidBase = world.bottomY + world.cupHeight - 0.16;
  const foamRoom = drink.foam ? 0.34 : 0.04;
  const surfaceY = world.sleeveTop + 0.06 + drink.level * (lidBase - world.sleeveTop - foamRoom);
  const liquidBottom = world.bottomY + 0.05;
  const liquidHeight = Math.max(0.4, surfaceY - liquidBottom);
  const topRadius = world.radiusAt(surfaceY) * 0.9;
  const bottomRadius = world.radiusAt(liquidBottom) * 0.9;

  world.liquid.geometry.dispose();
  world.liquid.geometry = new THREE.CylinderGeometry(topRadius, bottomRadius, liquidHeight, 48);
  world.liquid.position.y = liquidBottom + liquidHeight / 2;
  world.liquidMat.color.set(drink.liquid);
  world.liquidMat.opacity = drink.opacity;

  world.foam.visible = Boolean(drink.foam);
  if (drink.foam) {
    const foamHeight = 0.28;
    const foamY = surfaceY + foamHeight / 2 - 0.02;
    world.foam.geometry.dispose();
    world.foam.geometry = new THREE.CylinderGeometry(
      world.radiusAt(foamY) * 0.88,
      topRadius * 0.92,
      foamHeight,
      48,
    );
    world.foam.position.y = surfaceY + foamHeight / 2 - 0.03;
    world.foamMat.color.set(drink.foam);
  }

  world.pearls.visible = drink.pearls;
}

function CupFlat({ drink, turntable }: ViewProps) {
  const clipId = useId().replace(/:/g, "");
  const [angle, setAngle] = useState(turntable.y);
  const drag = useRef<{ x: number } | null>(null);

  useEffect(() => turntable.subscribe(() => setAngle(turntable.y)), [turntable]);

  const onPointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    drag.current = { x: event.clientX };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    drag.current.x = event.clientX;
    turntable.addY(dx * 0.01, true);
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const windowX = 58;
  const windowWidth = 124;
  const imageWidth = 390;
  const travel = ((angle % TAU) + TAU) % TAU / TAU;
  const imageX = windowX - travel * (imageWidth - windowWidth);
  const surface = drink.foam ? 148 : 142;

  const leftAt = (y: number) => 58 + ((78 - 58) * (y - 124)) / (372 - 124);
  const rightAt = (y: number) => 182 + ((162 - 182) * (y - 124)) / (372 - 124);

  return (
    <div className="flat-stage">
      <svg
        className="flat-cup"
        viewBox="0 0 240 430"
        role="img"
        aria-label={`${drink.en}. Flat cup. Drag sideways to turn the sleeve.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <defs>
          <clipPath id={`${clipId}-cup`}>
            <path d="M58 124 L182 124 L162 372 L78 372 Z" />
          </clipPath>
          <clipPath id={`${clipId}-sleeve`}>
            <path d="M64 176 L176 176 L170 304 L70 304 Z" />
          </clipPath>
        </defs>
        <line x1="154" y1="108" x2="188" y2="36" stroke="#3A312C" strokeWidth="5" />
        <path d="M50 108 H190 L184 128 H56 Z" fill="#F6F1E7" stroke="#201B19" strokeWidth="1.25" />
        <ellipse cx="120" cy="108" rx="70" ry="8" fill="#F7F3EA" stroke="#201B19" strokeWidth="1.25" />
        <g clipPath={`url(#${clipId}-cup)`}>
          <path
            d={`M${leftAt(surface)} ${surface} L${rightAt(surface)} ${surface} L${rightAt(372)} 372 L${leftAt(372)} 372 Z`}
            fill={drink.liquid}
            opacity={drink.id === "general" ? 0.78 : 0.92}
          />
          {drink.pearls
            ? [
                [104, 332],
                [124, 344],
                [142, 328],
                [116, 318],
                [136, 352],
                [96, 348],
              ].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="7" fill="#1A1412" />)
            : null}
          {drink.foam ? (
            <ellipse
              cx="120"
              cy={surface - 2}
              rx={(rightAt(surface) - leftAt(surface)) / 2 - 6}
              ry="14"
              fill={drink.foam}
            />
          ) : null}
        </g>
        <g clipPath={`url(#${clipId}-sleeve)`}>
          <image href={SLEEVE_SRC} x={imageX} y="168" width={imageWidth} height={imageWidth / (1980 / 770)} />
        </g>
        <path d="M58 124 L182 124 L162 372 L78 372 Z" fill="none" stroke="#201B19" strokeWidth="1.4" />
        <path d="M64 176 L176 176" stroke="#201B19" strokeWidth="0.6" opacity="0.45" />
        <path d="M70 304 L170 304" stroke="#201B19" strokeWidth="0.6" opacity="0.45" />
      </svg>
    </div>
  );
}

export function CupExperience() {
  const turntableRef = useRef<Turntable | null>(null);
  if (!turntableRef.current) turntableRef.current = createTurntable();
  const turntable = turntableRef.current;

  const [drinkId, setDrinkId] = useState<DrinkId>("resentment");
  const [mode, setMode] = useState<"solid" | "flat">("solid");
  const [webglFailed, setWebglFailed] = useState(false);
  const drink = drinks.find((item) => item.id === drinkId) ?? drinks[0];

  const showFlat = mode === "flat" || webglFailed;
  const fail = () => setWebglFailed(true);

  return (
    <div className="prototype">
      <p className="archive-note">
        Turning the cup is optional. The sleeve, the captions, and the comparison can be read below without it.
        The sleeve texture is the colored drawing from the original MP2, page 3, cropped to the panel strip. The
        full sheet is uncropped further down.
      </p>
      <div className="prototype-grid">
        <div className="stage-column">
          <div
            className="stage-frame"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") {
                event.preventDefault();
                turntable.addY(-0.4, true);
              } else if (event.key === "ArrowRight") {
                event.preventDefault();
                turntable.addY(0.4, true);
              }
            }}
            aria-label="Cup model. Left and right arrow keys turn the sleeve."
          >
            <p className="kicker stage-kicker">{showFlat ? "Flat sleeve" : "Model"}</p>
            {showFlat ? (
              <CupFlat drink={drink} turntable={turntable} />
            ) : (
              <StageBoundary onError={fail} fallback={<CupFlat drink={drink} turntable={turntable} />}>
                <CupSolid drink={drink} turntable={turntable} onFail={fail} />
              </StageBoundary>
            )}
          </div>
          <div className="stage-controls">
            <button type="button" onClick={() => turntable.addY(-0.55, true)}>
              Turn left
            </button>
            <button type="button" onClick={() => turntable.addY(0.55, true)}>
              Turn right
            </button>
            <button type="button" onClick={() => turntable.reset()}>
              Reset
            </button>
            {webglFailed ? (
              <p className="control-note">Showing the flat cup.</p>
            ) : (
              <button
                type="button"
                aria-pressed={showFlat}
                onClick={() => setMode((value) => (value === "solid" ? "flat" : "solid"))}
              >
                {showFlat ? "Show the 3D cup" : "Show the flat cup"}
              </button>
            )}
          </div>
        </div>
        <div className="drink-column">
          <p className="kicker">Drink line</p>
          <div className="drinks" role="radiogroup" aria-label="Drinks">
            {drinks.map((item) => {
              const selected = item.id === drink.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={selected ? "drink is-selected" : "drink"}
                  onClick={() => setDrinkId(item.id)}
                >
                  <span className="drink-index" data-drink={item.id}>
                    {item.index}
                  </span>
                  <span className="drink-copy">
                    <span className="drink-zh" lang="zh-Hant">
                      {item.zh}
                    </span>
                    <span className="drink-en">{item.en}</span>
                    <span className="drink-gloss">{item.gloss}</span>
                  </span>
                  <span className="swatch" style={{ background: item.liquid }} aria-hidden="true" />
                </button>
              );
            })}
          </div>
          <p className="visually-hidden" aria-live="polite">
            Selected drink: {drink.zh} {drink.en}
          </p>
        </div>
      </div>
    </div>
  );
}
