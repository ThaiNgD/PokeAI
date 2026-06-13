import { useEffect, useRef } from "react";
import * as THREE from "three";

export const SpinningCube = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 1. Lưu lại tham chiếu hiện tại để đảm bảo cleanup chạy đúng
    const currentMount = mountRef.current;
    if (!currentMount) return;

    // Lấy kích thước thực tế của container thay vì window
    const width = currentMount.clientWidth;
    const height = currentMount.clientHeight;

    // 2. Setup Scene, Camera, and Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);

    // Đặt background trong suốt để nhìn thấy màu CSS #1a1a1a của thẻ div
    renderer.setClearColor(0x000000, 0);

    currentMount.appendChild(renderer.domElement);

    // 3. Setup Geometry and Material
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
    const cube = new THREE.Mesh(geometry, material);

    scene.add(cube);
    camera.position.z = 5;

    // 4. Animation Loop (Sửa lỗi NaN)
    const animate = () => {
      // Dùng phép cộng dồn thay vì chia time để luôn an toàn
      cube.rotation.x += 0.01;
      cube.rotation.y += 0.01;
      renderer.render(scene, camera);
    };

    renderer.setAnimationLoop(animate);

    // 5. Handle Resize bám sát theo container
    const handleResize = () => {
      if (!currentMount) return;
      const newWidth = currentMount.clientWidth;
      const newHeight = currentMount.clientHeight;

      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    window.addEventListener("resize", handleResize);

    // 6. Cleanup Function
    return () => {
      window.removeEventListener("resize", handleResize);
      renderer.setAnimationLoop(null);

      // Dọn dẹp bộ nhớ Three.js
      geometry.dispose();
      material.dispose();
      renderer.dispose();

      // Xóa canvas bằng biến currentMount đã lưu thay vì mountRef.current
      if (currentMount && renderer.domElement) {
        currentMount.removeChild(renderer.domElement);
      }
    };
  }, []);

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
