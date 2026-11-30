"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Diagram } from "@/lib/schemas";

const LAYERS = ["client", "edge", "server", "data", "external"] as const;
type Layer = (typeof LAYERS)[number];
type Status = { kind: "init" } | { kind: "running"; backend: "WebGPU" | "WebGL2" } | { kind: "failed"; reason: string };

const MAX_PARTICLES = 120;
const MAX_DPR = 2;

/**
 * Interactive 3D view of the documented architecture. Loads three/webgpu lazily.
 * WebGPURenderer uses WebGPU when available and falls back to its WebGL2 backend;
 * if both fail, the parent shows the SVG diagram, which is always rendered too.
 */
export function ArchitectureScene({ diagram }: { diagram: Diagram }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>({ kind: "init" });
  const [visible, setVisible] = useState<Record<Layer, boolean>>({ client: true, edge: true, server: true, data: true, external: true });
  const [traffic, setTraffic] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const ctl = useRef<{ setVisible(v: Record<Layer, boolean>): void; setTraffic(on: boolean): void; select(id: string | null): void } | null>(null);
  const layers = useMemo(() => LAYERS.filter((l) => diagram.nodes.some((n) => n.layer === l)), [diagram]);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      try {
        const THREE = await import("three/webgpu");
        const { color, mix, sin, time } = await import("three/tsl");
        const mount = mountRef.current;
        if (!mount || disposed) return;

        const width = mount.clientWidth, height = mount.clientHeight;
        const renderer = new THREE.WebGPURenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_DPR));
        renderer.setSize(width, height);
        await renderer.init();
        if (disposed) { renderer.dispose(); return; }
        mount.appendChild(renderer.domElement);
        renderer.domElement.setAttribute("aria-hidden", "true");
        const backend = (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? "WebGPU" : "WebGL2";

        const css = getComputedStyle(document.documentElement);
        const accent = new THREE.Color(css.getPropertyValue("--accent").trim() || "#1f5bd8");
        const fgSubtle = new THREE.Color(css.getPropertyValue("--fg-subtle").trim() || "#6b6b73");
        const lineColor = new THREE.Color(css.getPropertyValue("--border-strong").trim() || "#cdc9c2");

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
        const fit = () => { const halfW = (layers.length * 3.1) / 2 + 0.6; const z = halfW / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect); camera.position.set(0, -1.6, Math.max(7, Math.min(z, 22))); camera.lookAt(0, 0, 0); };
        fit();
        camera.lookAt(0, 0, 0);
        scene.add(new THREE.AmbientLight(0xffffff, 1.4));
        const dir = new THREE.DirectionalLight(0xffffff, 2);
        dir.position.set(3, 4, 8);
        scene.add(dir);

        // Layout: one column per layer, nodes stacked vertically.
        const colGap = 3.1, rowGap = 1.35;
        const pos = new Map<string, InstanceType<typeof THREE.Vector3>>();
        layers.forEach((l, ci) => {
          const col = diagram.nodes.filter((n) => n.layer === l);
          col.forEach((n, ri) => pos.set(n.id, new THREE.Vector3((ci - (layers.length - 1) / 2) * colGap, ((col.length - 1) / 2 - ri) * rowGap, 0)));
        });

        const geo = new THREE.BoxGeometry(2.7, 0.8, 0.35);
        const meshes = new Map<string, InstanceType<typeof THREE.Mesh>>();
        const materials: { dispose(): void }[] = [];
        for (const n of diagram.nodes) {
          const mat = new THREE.MeshStandardNodeMaterial({ roughness: 0.6, metalness: 0.05 });
          const base = n.layer === "server" ? accent.clone().lerp(new THREE.Color("#ffffff"), 0.35) : n.layer === "external" ? new THREE.Color("#9a9aa2") : new THREE.Color("#e9e7e2");
          mat.colorNode = color(base);
          materials.push(mat);
          const m = new THREE.Mesh(geo, mat);
          m.position.copy(pos.get(n.id)!);
          m.userData.id = n.id;
          m.userData.layer = n.layer;
          m.userData.base = base;
          scene.add(m);
          meshes.set(n.id, m);
        }

        const lineMat = new THREE.LineBasicNodeMaterial();
        lineMat.colorNode = color(lineColor);
        materials.push(lineMat);
        const lines = diagram.edges.map((e) => {
          const a = pos.get(e.from)!, b = pos.get(e.to)!;
          const curve = new THREE.CubicBezierCurve3(a, new THREE.Vector3((a.x + b.x) / 2, a.y, 0.4), new THREE.Vector3((a.x + b.x) / 2, b.y, 0.4), b);
          const g = new THREE.BufferGeometry().setFromPoints(curve.getPoints(40));
          const line = new THREE.Line(g, lineMat);
          scene.add(line);
          return { e, curve, line, g };
        });

        // Simulated traffic: instanced particles moving along edges, TSL pulsing colour.
        const pGeo = new THREE.SphereGeometry(0.07, 10, 10);
        const pMat = new THREE.MeshBasicNodeMaterial();
        pMat.colorNode = mix(color(accent), color(fgSubtle), sin(time.mul(3)).mul(0.5).add(0.5).mul(0.35));
        materials.push(pMat);
        const count = Math.min(MAX_PARTICLES, lines.length * 6);
        const particles = new THREE.InstancedMesh(pGeo, pMat, count);
        scene.add(particles);
        const seeds = Array.from({ length: count }, (_, i) => ({ edge: i % lines.length, t: Math.random(), speed: 0.15 + Math.random() * 0.25 }));
        const dummy = new THREE.Object3D();

        let vis: Record<Layer, boolean> = { client: true, edge: true, server: true, data: true, external: true };
        let trafficOn = true;
        let sel: string | null = null;
        const edgeVisible = (i: number) => {
          const e = lines[i]!.e;
          const la = meshes.get(e.from)!.userData.layer as Layer, lb = meshes.get(e.to)!.userData.layer as Layer;
          return vis[la] && vis[lb];
        };
        const applyVisibility = () => {
          meshes.forEach((m) => { m.visible = vis[m.userData.layer as Layer]; });
          lines.forEach((l, i) => { l.line.visible = edgeVisible(i); });
          particles.visible = trafficOn;
        };
        const applySelection = () => {
          meshes.forEach((m, id) => {
            m.scale.setScalar(id === sel ? 1.12 : 1);
            m.position.z = id === sel ? 0.25 : 0;
          });
        };
        ctl.current = {
          setVisible(v) { vis = v; applyVisibility(); },
          setTraffic(on) { trafficOn = on; applyVisibility(); },
          select(id) { sel = id; applySelection(); },
        };

        // Pointer picking (mouse/touch); keyboard users use the node list instead.
        const ray = new THREE.Raycaster();
        const ndc = new THREE.Vector2();
        const onClick = (ev: PointerEvent) => {
          const r = renderer.domElement.getBoundingClientRect();
          ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
          ray.setFromCamera(ndc, camera);
          const hit = ray.intersectObjects([...meshes.values()].filter((m) => m.visible))[0];
          setSelected((hit?.object.userData.id as string | undefined) ?? null);
        };
        renderer.domElement.addEventListener("pointerdown", onClick);

        // HTML labels projected from 3D positions (crisp text, theme-aware).
        const labelEls = new Map<string, HTMLSpanElement>();
        for (const n of diagram.nodes) {
          const el = document.createElement("span");
          el.textContent = n.label;
          el.className = "pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[11px] font-medium text-neutral-900";
          labelRef.current?.appendChild(el);
          labelEls.set(n.id, el);
        }
        const v = new THREE.Vector3();
        const placeLabels = () => {
          const w = mount.clientWidth, h = mount.clientHeight;
          meshes.forEach((m, id) => {
            const el = labelEls.get(id)!;
            el.style.display = m.visible ? "" : "none";
            v.copy(m.position).project(camera);
            el.style.left = `${((v.x + 1) / 2) * w}px`;
            el.style.top = `${((1 - v.y) / 2) * h}px`;
            el.style.color = m.userData.layer === "external" ? "#ffffff" : "#17171a";
          });
        };

        let last = performance.now();
        let running = !document.hidden;
        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const frame = () => {
          const now = performance.now();
          const dt = Math.min((now - last) / 1000, 0.1);
          last = now;
          if (trafficOn) {
            seeds.forEach((s, i) => {
              if (!reduced) s.t = (s.t + dt * s.speed) % 1;
              const ok = edgeVisible(s.edge);
              dummy.position.copy(lines[s.edge]!.curve.getPoint(s.t));
              dummy.scale.setScalar(ok ? 1 : 0);
              dummy.updateMatrix();
              particles.setMatrixAt(i, dummy.matrix);
            });
            particles.instanceMatrix.needsUpdate = true;
          }
          renderer.render(scene, camera);
          placeLabels();
        };
        renderer.setAnimationLoop(running ? frame : null);
        const onVis = () => {
          running = !document.hidden;
          last = performance.now();
          renderer.setAnimationLoop(running ? frame : null);
        };
        document.addEventListener("visibilitychange", onVis);
        const ro = new ResizeObserver(() => {
          const w = mount.clientWidth, h = mount.clientHeight;
          if (!w || !h) return;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          fit();
          renderer.setSize(w, h);
        });
        ro.observe(mount);

        setStatus({ kind: "running", backend });
        cleanup = () => {
          renderer.setAnimationLoop(null);
          document.removeEventListener("visibilitychange", onVis);
          renderer.domElement.removeEventListener("pointerdown", onClick);
          ro.disconnect();
          labelEls.forEach((el) => el.remove());
          lines.forEach((l) => l.g.dispose());
          geo.dispose(); pGeo.dispose();
          materials.forEach((m) => m.dispose());
          particles.dispose();
          renderer.dispose();
          renderer.domElement.remove();
          ctl.current = null;
        };
      } catch (err) {
        if (!disposed) setStatus({ kind: "failed", reason: err instanceof Error ? err.message : "Graphics initialisation failed." });
      }
    })();
    return () => { disposed = true; cleanup(); };
  }, [diagram, layers]);

  useEffect(() => { ctl.current?.setVisible(visible); }, [visible, status]);
  useEffect(() => { ctl.current?.setTraffic(traffic); }, [traffic, status]);
  useEffect(() => { ctl.current?.select(selected); }, [selected, status]);

  const node = diagram.nodes.find((n) => n.id === selected);
  const incoming = diagram.edges.filter((e) => e.to === selected);
  const outgoing = diagram.edges.filter((e) => e.from === selected);
  const label = (id: string) => diagram.nodes.find((n) => n.id === id)?.label ?? id;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div>
        <div className="relative h-[420px] overflow-hidden rounded-xl border border-line bg-gradient-to-b from-elev to-sunk sm:h-[480px]">
          <div ref={mountRef} className="absolute inset-0" />
          <div ref={labelRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />
          {status.kind === "init" && <p className="absolute inset-0 grid place-items-center text-sm text-muted">Initialising graphics…</p>}
          {status.kind === "failed" && <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-muted">3D view unavailable ({status.reason}). The diagram below shows the same architecture.</p>}
        </div>
        <p className="mt-2 text-xs text-subtle" role="status">
          {status.kind === "running" ? <>Renderer backend: <strong>{status.backend}</strong>{status.backend === "WebGL2" && " (WebGPU not available in this browser)"}. </> : null}
          Moving dots are <strong>simulated</strong> traffic, not real telemetry.
        </p>
      </div>
      <div className="space-y-5 text-sm">
        <fieldset>
          <legend className="font-mono text-xs uppercase tracking-wider text-subtle">Layers</legend>
          <div className="mt-2 space-y-1">
            {layers.map((l) => (
              <label key={l} className="flex min-h-9 items-center gap-2 capitalize">
                <input type="checkbox" className="size-4 accent-[var(--accent)]" checked={visible[l]} onChange={(e) => setVisible((v) => ({ ...v, [l]: e.target.checked }))} />
                {l}
              </label>
            ))}
            <label className="flex min-h-9 items-center gap-2">
              <input type="checkbox" className="size-4 accent-[var(--accent)]" checked={traffic} onChange={(e) => setTraffic(e.target.checked)} />
              Simulated traffic
            </label>
          </div>
        </fieldset>
        <div>
          <h2 className="font-mono text-xs uppercase tracking-wider text-subtle">Inspect a component</h2>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {diagram.nodes.map((n) => (
              <li key={n.id}><button type="button" aria-pressed={selected === n.id} onClick={() => setSelected(selected === n.id ? null : n.id)} className={`min-h-9 rounded-md border px-2 text-xs ${selected === n.id ? "border-fg bg-fg text-bg" : "border-line bg-elev"}`}>{n.label}</button></li>
            ))}
          </ul>
        </div>
        <div aria-live="polite" className="rounded-lg border border-line bg-elev p-3">
          {node ? (
            <>
              <p className="font-semibold">{node.label}</p>
              <p className="text-xs capitalize text-subtle">{node.layer} layer</p>
              {incoming.length > 0 && <p className="mt-2 text-muted">From: {incoming.map((e) => `${label(e.from)} (${e.label})`).join(", ")}</p>}
              {outgoing.length > 0 && <p className="mt-1 text-muted">To: {outgoing.map((e) => `${label(e.to)} (${e.label})`).join(", ")}</p>}
            </>
          ) : <p className="text-muted">Select a component to see its connections.</p>}
        </div>
      </div>
    </div>
  );
}
