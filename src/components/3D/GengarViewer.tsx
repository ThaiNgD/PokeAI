import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/Addons.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { MTLLoader } from "three/examples/jsm/loaders/MTLLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";

export const GengarViewer = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadingStatus, setLoadingStatus] = useState<string>("Bắt đầu...");

  useEffect(() => {
    const currentContainer = containerRef.current;
    let gengarRef = null; // Dùng để điều khiển Gengar sau khi đã tải xong
    let isGengarSpinning = false; // "Công tắc" bật tắt xoay

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    if (!currentContainer) return;

    // 1. Setup Cảnh (Scene), Máy ảnh (Camera) và Bộ hiển thị (Renderer)
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#1a1a1a"); // Dark Mode theo yêu cầu

    // 1.1. Gọi pokedex
    const pokedexSystem = new THREE.Group();
    scene.add(pokedexSystem);

    const loadingManager = new THREE.LoadingManager();

    // 1.2. Tải mô hình Pokédex (GLTF/GLB)
    const gltfLoader = new GLTFLoader(loadingManager);
    gltfLoader.load("/pokedex/source/Pokedex.glb", (gltf) => {
      const pokedexModel = gltf.scene;

      // Đặt Pokédex ở trung tâm
      pokedexModel.position.set(0, 0, 0);
      pokedexModel.scale.set(1, 1, 1);

      // Thêm Pokédex vào Group
      pokedexSystem.add(pokedexModel);
    });

    const width = currentContainer.clientWidth;
    const height = currentContainer.clientHeight;
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(0, 1, 3); // Điều chỉnh vị trí máy ảnh

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.outputColorSpace = THREE.SRGBColorSpace; // Giúp hiển thị đúng màu ảnh PNG
    renderer.toneMapping = THREE.ACESFilmicToneMapping; // Tạo hiệu ứng màu như phim ảnh
    renderer.toneMappingExposure = 1.2; // Độ sáng tổng thể
    renderer.shadowMap.enabled = true; // Bật đổ bóng
    renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Bóng đổ viền mềm mại
    renderer.localClippingEnabled = true;
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace; // Đảm bảo màu sắc hiển thị đúng
    currentContainer.appendChild(renderer.domElement);

    const onMouseClick = (event) => {
      const canvas = renderer.domElement;
      const rect = canvas.getBoundingClientRect();

      // Chuyển đổi tọa độ chuột trên màn hình thành tọa độ 3D chuẩn hóa (-1 đến +1)
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      // Bắn tia từ Camera xuyên qua vị trí chuột
      raycaster.setFromCamera(mouse, camera);

      // Kiểm tra xem tia có đâm trúng Gengar không
      if (gengarRef) {
        // Tham số 'true' để kiểm tra va chạm với cả các bộ phận nhỏ của Gengar
        const intersects = raycaster.intersectObject(gengarRef, true);

        if (intersects.length > 0) {
          // Nếu trúng đích -> Đảo ngược trạng thái xoay (Đang đứng thì xoay, đang xoay thì dừng)
          isGengarSpinning = !isGengarSpinning;
        }
      }
    };

    // Lắng nghe sự kiện click
    window.addEventListener("click", onMouseClick);

    // 2. Thêm Điều khiển Quỹ đạo (OrbitControls) để tương tác
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; // Thêm độ mượt khi xoay

    // 3. Thêm Ánh sáng (Lighting)
    // const ambientLight = new THREE.AmbientLight(0xffffff, 0.5); // Ánh sáng xung quanh
    // scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1); // Ánh sáng định hướng
    directionalLight.position.set(5, 10, 7.5);
    scene.add(directionalLight);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    // 2. Đèn chùm chính (Tạo hình khối và bóng đổ cho Pokédex)
    const mainLight = new THREE.DirectionalLight(0xffffff, 2); // Cường độ mạnh
    mainLight.position.set(5, 10, 7); // Đặt chéo từ trên xuống
    mainLight.castShadow = true;
    scene.add(mainLight);

    // 3. Đèn hắt ngược (Rim Light - Làm nổi bật viền của Pokédex)
    const backLight = new THREE.DirectionalLight(0x88bbff, 1);
    backLight.position.set(-5, 5, -5);
    scene.add(backLight);

    // 4. HIỆU ỨNG: Ánh sáng hắt ra từ màn hình vào Gengar
    const screenGlow = new THREE.PointLight(0xaa00ff, 10, 5); // Đèn màu tím Gengar, cường độ 10, bán kính chiếu 5
    // Đặt tọa độ Z nhích ra phía trước Gengar một chút
    screenGlow.position.set(0, 2, 2.5);
    pokedexSystem.add(screenGlow);

    // 4. Tải Mô hình (Model Loading)
    const manager = new THREE.LoadingManager();
    manager.onProgress = (item, loaded, total) => {
      setLoadingStatus(`Đang tải... ${Math.round((loaded / total) * 100)}%`);
    };

    const textureLoader = new THREE.TextureLoader(manager);
    const mtlLoader = new MTLLoader(manager);
    mtlLoader.setPath("/models/Gengar/"); // Đường dẫn cơ sở của các tệp

    mtlLoader.load("model.mtl", (materials) => {
      materials.preload();
      setLoadingStatus("Đã tải vật liệu...");

      const objLoader = new OBJLoader(manager);
      objLoader.setMaterials(materials);
      objLoader.setPath("/models/Gengar/"); // Đường dẫn cơ sở của tệp OBJ

      objLoader.load("model.obj", (gengarModel) => {
        const backClipPlane = new THREE.Plane(
          new THREE.Vector3(1, 0, 0),
          -0.05,
        );
        // gengarModel.scale.set(1, 1, 1); // Điều chỉnh tỷ lệ mô hình
        // gengarModel.position.set(0, 0, 0); // Vị trí mô hình

        gengarModel.rotation.y = Math.PI / 2;

        gengarModel.scale.set(0.3, 0.3, 0.3);

        // QUAN TRỌNG: Điều chỉnh tọa độ X, Y, Z để Gengar "ngồi" đúng vị trí màn hình chiếu
        // Trục Y đẩy lên trên, trục Z kéo ra phía trước mặt Pokédex
        gengarModel.position.set(0.04, -0.175, 0.675);
        scene.add(gengarModel);
        setLoadingStatus("Mô hình đã tải xong!");

        // --- Cải thiện vật liệu thủ công (Tùy chọn, để kết quả tốt hơn) ---
        // Lặp qua các con của mô hình (mesh) để áp dụng bản đồ chuẩn
        // Gengar_BodyCl_ctr.png và Gengar_BodyNorOS_ctr_nrm.png có thể cho thân
        // Gengar_EyeCl_ctr.png và Gengar_EyeNorOS_ctr_nrm.png có thể cho mắt
        gengarModel.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material) {
            const material = child.material;

            // Áp dụng kết cấu màu sắc (Diffuse Maps) nếu chưa được áp dụng đúng từ MTL
            if (!material.map) {
              const bodyColorTexture = textureLoader.load(
                "/models/Gengar/Gengar_BodyCl_ctr.png",
              );
              bodyColorTexture.colorSpace = THREE.SRGBColorSpace;
              const eyeColorTexture = textureLoader.load(
                "/models/Gengar/Gengar_EyeCl_ctr.png",
              );
              eyeColorTexture.colorSpace = THREE.SRGBColorSpace;
              // material.map = bodyColorTexture; // Giả định áp dụng cho tất cả meshe
              // Bạn có thể cần kiểm tra tên vật liệu hoặc thứ tự của meshe
            }

            // Áp dụng bản đồ chuẩn (Normal Maps)
            const bodyNormalTexture = textureLoader.load(
              "/models/Gengar/Gengar_BodyNorOS_ctr_nrm.png",
            );
            const eyeNormalTexture = textureLoader.load(
              "/models/Gengar/Gengar_EyeNorOS_ctr_nrm.png",
            );
            // Bạn có thể cần kiểm tra tên vật liệu hoặc thứ tự meshe
            // Giả định áp dụng bản đồ chuẩn cho tất cả meshe, bạn cần điều chỉnh logic cho phù hợp
            if (material instanceof THREE.MeshStandardMaterial) {
              material.normalMap = bodyNormalTexture;
            }

            if (child.isMesh) {
              child.castShadow = true; // Cho Gengar đổ bóng xuống Pokédex
              child.receiveShadow = true;

              if (child.material) {
                // Ép sang vật liệu tiêu chuẩn để nhận ánh sáng
                // Tăng độ nhám (roughness) giảm độ kim loại (metalness) để giống da thật hơn
                child.material.roughness = 0.6;
                child.material.metalness = 0.1;

                // MẸO: Thêm một chút màu tự phát sáng (emissive) cực nhẹ
                // để Gengar không bao giờ bị đen kịt dù thiếu sáng
                child.material.emissive = new THREE.Color(0x220033);
                child.material.emissiveIntensity = 0.5;

                child.material.clippingPlanes = [backClipPlane];

                // Cắt bỏ cả bóng đổ ở phần bị cắt
                child.material.clipShadows = true;
              }
            }
          }
        });
        // ------------------------------------------------------------------

        pokedexSystem.add(gengarModel); // Thêm Gengar vào hệ thống Pokédex

        gengarRef = gengarModel; // Lưu tham chiếu để điều khiển sau này
      });
    });

    // 5. Vòng lặp Hoạt ảnh (Animation Loop)
    const animate = () => {
      requestAnimationFrame(animate);
      if (gengarRef && isGengarSpinning) {
        gengarRef.rotation.y += 0.05; // Thay đổi số này để xoay nhanh hay chậm
      }

      controls.update();
      renderer.render(scene, camera);
      controls.update(); // Yêu cầu cho OrbitControls damping
      renderer.render(scene, camera);
    };
    animate();

    // 6. Xử lý Thay đổi Kích thước Cửa sổ
    const handleResize = () => {
      if (!currentContainer) return;
      const newWidth = currentContainer.clientWidth;
      const newHeight = currentContainer.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    window.addEventListener("resize", handleResize);

    // 7. Cleanup Function
    return () => {
      window.removeEventListener("click", onMouseClick);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      currentContainer.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100dvw",
        height: "100dvh",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* <div
        style={{
          position: "absolute",
          top: "10px",
          left: "10px",
          color: "white",
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          padding: "5px 10px",
          borderRadius: "5px",
        }}
      >
        {loadingStatus}
      </div> */}
    </div>
  );
};
