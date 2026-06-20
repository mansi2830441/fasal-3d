import { useEffect, useRef } from "react";
import * as THREE from "three";

type CropScannerProps = {
  crop: string;
  simulating: boolean;
};

export function ThreeCropScanner({ crop, simulating }: CropScannerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const meshGroupRef = useRef<THREE.Group | null>(null);

  // Trigger geometry rebuilds when crop type changes
  useEffect(() => {
    const scene = sceneRef.current;
    const meshGroup = meshGroupRef.current;
    if (!scene || !meshGroup) return;

    // Clear previous crop geometries
    while (meshGroup.children.length > 0) {
      const obj = meshGroup.children[0] as THREE.Mesh;
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
      meshGroup.remove(obj);
    }

    // Build shape based on crop
    let geom: THREE.BufferGeometry;
    let color = 0x10b981; // Emerald default

    if (crop === "tomatoes") {
      geom = new THREE.SphereGeometry(0.8, 16, 12);
      color = 0xef4444; // Bright red
    } else if (crop === "mangoes") {
      geom = new THREE.SphereGeometry(0.8, 16, 12);
      geom.scale(0.8, 1.25, 0.7); // Stretched oval mango shape
      color = 0xfbbf24; // Amber yellow
    } else if (crop === "rice") {
      // Stack of thin cylinder geometries to represent stalks
      const group = new THREE.Group();
      const stalkGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.6, 8);
      const stalkMat = new THREE.MeshBasicMaterial({ color: 0xa3e635, wireframe: true });

      for (let i = 0; i < 5; i++) {
        const stalk = new THREE.Mesh(stalkGeo, stalkMat);
        stalk.position.x = (Math.random() - 0.5) * 0.4;
        stalk.position.z = (Math.random() - 0.5) * 0.4;
        stalk.rotation.z = (Math.random() - 0.5) * 0.2;
        stalk.rotation.y = Math.random() * Math.PI;
        group.add(stalk);
      }
      meshGroup.add(group);
      return;
    } else {
      // Chillies -> Cone geometry
      geom = new THREE.ConeGeometry(0.35, 1.3, 12);
      geom.rotateX(Math.PI); // Point down
      color = 0xd97706; // Chilli orange
    }

    const mat = new THREE.MeshBasicMaterial({
      color,
      wireframe: true,
      transparent: true,
      opacity: 0.8,
    });

    const mesh = new THREE.Mesh(geom, mat);
    meshGroup.add(mesh);

    // Add secondary glowing solid core inside the wireframe
    let coreGeom: THREE.BufferGeometry;
    if (crop === "tomatoes") {
      coreGeom = new THREE.SphereGeometry(0.65, 8, 8);
    } else if (crop === "mangoes") {
      coreGeom = new THREE.SphereGeometry(0.65, 8, 8);
      coreGeom.scale(0.8, 1.25, 0.7);
    } else {
      coreGeom = new THREE.ConeGeometry(0.25, 1.0, 8);
      coreGeom.rotateX(Math.PI);
    }

    const coreMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.12,
    });
    const coreMesh = new THREE.Mesh(coreGeom, coreMat);
    meshGroup.add(coreMesh);

  }, [crop]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let width = container.clientWidth;
    let height = container.clientHeight || 220;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 4);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Groups
    const group = new THREE.Group();
    scene.add(group);
    meshGroupRef.current = group;

    // Add circular scanner plate
    const scanGeo = new THREE.RingGeometry(0.9, 1.0, 32);
    const scanMat = new THREE.MeshBasicMaterial({
      color: 0x05ffb0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    });
    const scanPlane = new THREE.Mesh(scanGeo, scanMat);
    scanPlane.rotation.x = Math.PI / 2;
    scene.add(scanPlane);

    // Add ambient lighting to scene
    const light = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(light);

    // Initial shape trigger (default: tomato)
    const baseGeo = new THREE.SphereGeometry(0.8, 16, 12);
    const baseMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      wireframe: true,
      transparent: true,
      opacity: 0.8,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    group.add(baseMesh);

    // ----------------------------------------------------
    // Animation Loop
    // ----------------------------------------------------
    let animationFrameId: number;

    const animate = () => {
      // Rotation speed increases when simulating active audit scan
      const rotSpeed = simulating ? 0.04 : 0.008;
      group.rotation.y += rotSpeed;
      group.rotation.x = Math.sin(Date.now() * 0.001) * 0.2;

      // Laser sweep up and down
      const sweepRange = 1.0;
      const timeFactor = simulating ? 0.008 : 0.002;
      scanPlane.position.y = Math.sin(Date.now() * timeFactor) * sweepRange;

      // Scanner indicator pulsing size
      const scale = 1.0 + Math.sin(Date.now() * 0.005) * 0.05;
      scanPlane.scale.set(scale, scale, 1);

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        width = entry.contentRect.width;
        height = entry.contentRect.height || 220;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
      }
    });
    resizeObserver.observe(container);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      renderer.dispose();
      baseGeo.dispose();
      baseMat.dispose();
      scanGeo.dispose();
      scanMat.dispose();
    };
  }, [simulating]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[220px] bg-emerald-950/5 border border-forest/10 rounded-[1.5rem] overflow-hidden flex items-center justify-center shadow-inner"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
      
      {/* HUD diagnostic overlays */}
      <div className="absolute top-4 left-4 pointer-events-none text-mono text-[7px] font-bold uppercase tracking-widest text-forest flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-forest animate-ping" />
        <span>Holo-Scan Active</span>
      </div>

      <div className="absolute bottom-4 right-4 pointer-events-none text-mono text-[7px] font-bold uppercase tracking-widest text-muted-foreground">
        Mode: <span className="text-gold font-sans capitalize">{crop}</span>
      </div>
    </div>
  );
}
