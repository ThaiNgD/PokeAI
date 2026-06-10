import { useEffect, useRef } from "react";
import * as THREE from "three";

export const SpinningCube = () => {
  // We use a ref to attach the Three.js canvas to a specific div in the React tree
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // 1. Setup Scene, Camera, and Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );
    const renderer = new THREE.WebGLRenderer({ antialias: true });

    console.log(window);

    renderer.setSize(window.innerWidth, window.innerHeight);
    mountRef.current.appendChild(renderer.domElement);

    // 2. Setup Geometry and Material
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
    const cube = new THREE.Mesh(geometry, material);

    scene.add(cube);
    camera.position.z = 5;

    // 3. Animation Loop
    const animate = (time: number) => {
      cube.rotation.x = time / 2000;
      cube.rotation.y = time / 1000;
      renderer.render(scene, camera);
    };

    renderer.setAnimationLoop(animate);

    // 4. Handle Window Resize (Crucial for responsive layouts)
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    // 5. Cleanup Function (Prevents memory leaks when component unmounts)
    return () => {
      window.removeEventListener("resize", handleResize);
      renderer.setAnimationLoop(null);

      // Clean up Three.js objects
      geometry.dispose();
      material.dispose();
      renderer.dispose();

      // Remove canvas from the DOM
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, []); // Empty dependency array ensures this runs only once on mount

  // The container div that holds our Three.js canvas
  return (
    <div
      ref={mountRef}
      style={{
        width: "100%",
        height: "100vh",
        overflow: "hidden",
        backgroundColor: "#1a1a1a",
      }}
    />
  );
};
