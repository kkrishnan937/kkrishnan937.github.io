import * as T from "./vendor/three.module.js";

// Orthographic projection shares coordinates with the 600 × 510 SVG fallback.
export function init(orbit, reduce) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-300, 300, 255, -255, 1, 1200);
  camera.position.z = 600;
  const globe = new T.Group();
  scene.add(globe);
  const points = [],
    colors = [];
  const v = new T.Vector3();
  for (let i = 0; i < 10500; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 10500),
      theta = 2.39996323 * i;
    const ripple = Math.sin(5 * phi + 3 * theta) * Math.sin(phi) ** 2;
    v.setFromSphericalCoords(125 + 5 * ripple, phi, theta);
    points.push(...v.toArray());
    const a = 0.48 + 0.38 * ripple + 0.13 * Math.cos(13 * phi);
    colors.push(a * 0.4, a, a * 0.92);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  globe.add(
    new T.Points(
      geometry,
      new T.PointsMaterial({
        size: 1.65,
        vertexColors: true,
        transparent: true,
        opacity: 0.86,
      }),
    ),
  );
  const mesh = new T.Mesh(
    new T.IcosahedronGeometry(131, 4),
    new T.MeshBasicMaterial({
      wireframe: true,
      color: 0x61e5ce,
      transparent: true,
      opacity: 0.19,
    }),
  );
  globe.add(mesh);
  const nodes = [...orbit.querySelectorAll(".node")].map(
    (el) =>
      new T.Vector3(
        parseFloat(el.style.left) * 6 - 300,
        255 - parseFloat(el.style.top) * 5.1,
        0,
      ),
  );
  const paths = nodes.map((p, i) => {
    const end = nodes[(i + 1) % 6];
    const curve = new T.QuadraticBezierCurve3(
      p,
      p.clone().add(end).multiplyScalar(0.565).setZ(80),
      end,
    );
    scene.add(
      new T.Line(
        new T.BufferGeometry().setFromPoints(curve.getPoints(50)),
        new T.LineBasicMaterial({
          color: 0x63dfca,
          opacity: 0.58,
          transparent: true,
        }),
      ),
    );
    const line = scene.children.at(-1);
    const spark = new T.Mesh(
      new T.SphereGeometry(2.4, 8, 8),
      new T.MeshBasicMaterial({ color: i === 4 ? 0xffcc84 : 0xbcfff9 }),
    );
    scene.add(spark);
    return { curve, spark, line };
  });

  orbit.querySelectorAll(".node").forEach((node, i) => {
    const highlight = (on) => {
      for (const index of [i, (i + 5) % 6]) {
        const material = paths[index].line.material;
        material.color.setHex(on ? 0xffcc84 : 0x63dfca);
        material.opacity = on ? 1 : 0.58;
      }
    };
    for (const event of ["pointerenter", "focus"])
      node.addEventListener(event, () => highlight(true));
    for (const event of ["pointerleave", "blur"])
      node.addEventListener(event, () => highlight(false));
  });
  orbit.prepend(canvas);
  let x = 0,
    y = 0,
    t = 0,
    last = 0,
    frame,
    visible = true,
    lost = false;
  orbit.onpointermove = (e) => {
    const box = orbit.getBoundingClientRect();
    x = (e.clientX - box.left) / box.width - 0.5;
    y = (e.clientY - box.top) / box.height - 0.5;
  };
  orbit.onpointerleave = () => {
    x = y = 0;
  };
  function draw(now) {
    if (now - last >= 32) {
      t += Math.min(60, now - last) * 0.001;
      last = now;
      globe.rotation.y = t * 0.09 + x * 0.19;
      globe.rotation.x += (-0.24 + y * 0.22 - globe.rotation.x) * 0.12;
      globe.rotation.z = -0.3;
      paths.forEach(({ curve, spark }, i) =>
        curve.getPoint((t * 0.24 + i * 0.37) % 1, spark.position),
      );
      renderer.render(scene, camera);
    }
    frame = requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(frame);
    orbit.classList.toggle("active", !lost && !reduce.matches);
    if (
      !lost &&
      visible &&
      !document.hidden &&
      !reduce.matches &&
      !orbit.classList.contains("paused")
    )
      frame = requestAnimationFrame(draw);
  }
  new ResizeObserver(() => {
    renderer.setSize(orbit.clientWidth, orbit.clientHeight, false);
    renderer.render(scene, camera);
  }).observe(orbit);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(orbit);
  canvas.addEventListener("webglcontextlost", () => {
    lost = true;
    sync();
  });
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
    sync();
  });
  reduce.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  orbit.addEventListener("motion", sync);
  sync();
}
