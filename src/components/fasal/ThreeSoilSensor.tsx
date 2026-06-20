import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export function ThreeSoilSensor() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Stats overlay values
  const [rotationSpeed, setRotationSpeed] = useState(0.005);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    // Dimensions
    let width = container.clientWidth;
    let height = container.clientHeight || 280;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 1.5, 5);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x34d399, 1.2); // Minty emerald
    dirLight1.position.set(5, 5, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xfbbf24, 0.8); // Harvest gold
    dirLight2.position.set(-5, -5, -5);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0x10b981, 1.5, 10);
    pointLight.position.set(0, 0, 1);
    scene.add(pointLight);

    // ----------------------------------------------------
    // Create the 3D Soil Core Model
    // ----------------------------------------------------
    const group = new THREE.Group();
    scene.add(group);

    // Layer 1: Topsoil / Grass (Green Cylinder)
    const topGeo = new THREE.CylinderGeometry(0.8, 0.8, 0.3, 32);
    const topMat = new THREE.MeshPhongMaterial({
      color: 0x064e3b, // Deep forest green
      flatShading: true,
      shininess: 30,
    });
    const topMesh = new THREE.Mesh(topGeo, topMat);
    topMesh.position.y = 0.9;
    group.add(topMesh);

    // Layer 2: Nutrients / Humus (Rich Dark Brown Cylinder)
    const midGeo = new THREE.CylinderGeometry(0.8, 0.8, 0.8, 32);
    const midMat = new THREE.MeshPhongMaterial({
      color: 0x451a03, // Dark organic brown
      flatShading: true,
      shininess: 10,
    });
    const midMesh = new THREE.Mesh(midGeo, midMat);
    midMesh.position.y = 0.35;
    group.add(midMesh);

    // Layer 3: Root Zone & Moisture (Light brown/blue Cylinder)
    const botGeo = new THREE.CylinderGeometry(0.8, 0.8, 0.7, 32);
    const botMat = new THREE.MeshPhongMaterial({
      color: 0x1e3a8a, // Deep moisture blue
      flatShading: true,
      shininess: 50,
    });
    const botMesh = new THREE.Mesh(botGeo, botMat);
    botMesh.position.y = -0.4;
    group.add(botMesh);

    // Outer Tech Grid Wireframe Envelope
    const envGeo = new THREE.CylinderGeometry(0.95, 0.95, 2.3, 16, 6, true);
    const envMat = new THREE.MeshBasicMaterial({
      color: 0x10b981, // Emerald green grid
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    });
    const envMesh = new THREE.Mesh(envGeo, envMat);
    group.add(envMesh);

    // Center metallic sensor probe axis
    const probeGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.5, 8);
    const probeMat = new THREE.MeshStandardMaterial({
      color: 0x6b7280, // Grey metal
      metalness: 0.8,
      roughness: 0.2,
    });
    const probeMesh = new THREE.Mesh(probeGeo, probeMat);
    group.add(probeMesh);

    // Floating Ring Indicators (Sensor Bands)
    const ringGeo = new THREE.RingGeometry(0.97, 1.02, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24, // gold
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI / 2;
    ring1.position.y = 0.6;
    group.add(ring1);

    const ring2 = ring1.clone();
    ring2.position.y = -0.2;
    ring2.material = new THREE.MeshBasicMaterial({
      color: 0x05ffb0, // neon green
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
    });
    group.add(ring2);

    // ----------------------------------------------------
    // User Interaction & Drag handling
    // ----------------------------------------------------
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let dragRotationX = 0.2;
    let dragRotationY = 0;

    group.rotation.x = dragRotationX;

    const handleMouseDown = (e: MouseEvent) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
      setRotationSpeed(0);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) {
        // Tilt slightly towards cursor when hovering
        const rect = container.getBoundingClientRect();
        const normX = ((e.clientX - rect.left) / width) * 2 - 1;
        const normY = -((e.clientY - rect.top) / height) * 2 + 1;
        group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, -normX * 0.15, 0.1);
        group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, dragRotationX - normY * 0.15, 0.1);
        return;
      }

      const deltaMove = {
        x: e.clientX - previousMousePosition.x,
        y: e.clientY - previousMousePosition.y,
      };

      dragRotationY += deltaMove.x * 0.007;
      dragRotationX += deltaMove.y * 0.007;

      // Bound X rotation so camera doesn't flip
      dragRotationX = Math.max(-0.6, Math.min(0.6, dragRotationX));

      group.rotation.y = dragRotationY;
      group.rotation.x = dragRotationX;

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDragging = false;
      // return slow rotation after drag un-cliches
      setTimeout(() => {
        if (!isDragging) setRotationSpeed(0.004);
      }, 1000);
    };

    container.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    // ----------------------------------------------------
    // Rendering & Animation Loop
    // ----------------------------------------------------
    let animationFrameId: number;

    const animate = () => {
      if (!isDragging) {
        dragRotationY += rotationSpeed;
        group.rotation.y = dragRotationY;
        // Ambient breathing tilt
        group.rotation.x = dragRotationX + Math.sin(Date.now() * 0.001) * 0.05;
        // Rotate outer tech envelope opposite direction
        envMesh.rotation.y -= 0.002;
      }

      // Pulse ring scaling
      const pulseScale = 1 + Math.sin(Date.now() * 0.003) * 0.02;
      ring2.scale.set(pulseScale, pulseScale, 1);

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        width = entry.contentRect.width;
        height = entry.contentRect.height || 280;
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
      container.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);

      // Dispose resources
      topGeo.dispose();
      topMat.dispose();
      midGeo.dispose();
      midMat.dispose();
      botGeo.dispose();
      botMat.dispose();
      envGeo.dispose();
      envMat.dispose();
      probeGeo.dispose();
      probeMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, [rotationSpeed]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[280px] bg-emerald-950/5 border border-forest/10 rounded-[1.5rem] overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing group shadow-inner"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
      
      {/* 3D HUD Diagnostics Overlay */}
      <div className="absolute inset-x-4 top-4 flex justify-between pointer-events-none text-mono text-[8px] font-bold uppercase tracking-widest text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-forest animate-ping" />
          <span>Fasal Core-3D v1.0</span>
        </div>
        <span>Drag to rotate</span>
      </div>

      <div className="absolute inset-x-4 bottom-4 grid grid-cols-3 gap-2 pointer-events-none text-center">
        <div className="bg-emerald-950/40 border border-forest/10 rounded-lg p-1.5 backdrop-blur-md">
          <span className="block text-[7px] text-muted-foreground uppercase tracking-widest">Nitrogen</span>
          <span className="text-[10px] text-forest font-mono font-bold">Optimal</span>
        </div>
        <div className="bg-emerald-950/40 border border-forest/10 rounded-lg p-1.5 backdrop-blur-md">
          <span className="block text-[7px] text-muted-foreground uppercase tracking-widest">Moisture</span>
          <span className="text-[10px] text-gradient-green font-mono font-bold">42%</span>
        </div>
        <div className="bg-emerald-950/40 border border-forest/10 rounded-lg p-1.5 backdrop-blur-md">
          <span className="block text-[7px] text-muted-foreground uppercase tracking-widest">Temp</span>
          <span className="text-[10px] text-gold font-mono font-bold">26°C</span>
        </div>
      </div>
    </div>
  );
}
