import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const isMobile = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

const isLowPerfDevice = () => {
  if (isMobile()) return true;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  return cores <= 4 || memory <= 4;
};

const checkWebGLSupport = () => {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return !!gl;
  } catch (e) {
    return false;
  }
};

export default function ThreeViewer({ matrixColor, reinforcementColor, volumeRatio }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const fibersRef = useRef([]);
  const matrixParticlesRef = useRef([]);
  const animationIdRef = useRef(null);
  const controlsRef = useRef(null);
  
  const [renderError, setRenderError] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [useLowQuality, setUseLowQuality] = useState(false);

  const cleanupResources = useCallback(() => {
    if (animationIdRef.current) {
      cancelAnimationFrame(animationIdRef.current);
      animationIdRef.current = null;
    }

    fibersRef.current.forEach(fiber => {
      if (fiber.geometry) fiber.geometry.dispose();
      if (fiber.material) {
        if (Array.isArray(fiber.material)) {
          fiber.material.forEach(m => m.dispose());
        } else {
          fiber.material.dispose();
        }
      }
    });
    fibersRef.current = [];

    matrixParticlesRef.current.forEach(particle => {
      if (particle.geometry) particle.geometry.dispose();
      if (particle.material) {
        if (Array.isArray(particle.material)) {
          particle.material.forEach(m => m.dispose());
        } else {
          particle.material.dispose();
        }
      }
    });
    matrixParticlesRef.current = [];

    if (controlsRef.current) {
      controlsRef.current.dispose();
      controlsRef.current = null;
    }

    if (rendererRef.current) {
      rendererRef.current.dispose();
      if (rendererRef.current.domElement && containerRef.current) {
        try {
          containerRef.current.removeChild(rendererRef.current.domElement);
        } catch (e) {
          // Ignore removal errors
        }
      }
      rendererRef.current = null;
    }

    sceneRef.current = null;
    cameraRef.current = null;
  }, []);

  const render2DFallback = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !containerRef.current) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    canvas.width = width;
    canvas.height = height;

    const fiberCount = Math.floor((volumeRatio / 100) * 25) + 5;
    const matrixCount = 30 - Math.floor(fiberCount / 2);

    ctx.fillStyle = '#0a0f1a';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#1a2744';
    ctx.lineWidth = 1;
    const gridSize = Math.min(width, height) / 10;
    for (let i = 0; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo(i * gridSize, 0);
      ctx.lineTo(i * gridSize, height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * gridSize);
      ctx.lineTo(width, i * gridSize);
      ctx.stroke();
    }

    for (let i = 0; i < matrixCount; i++) {
      ctx.fillStyle = matrixColor || '#8B4513';
      ctx.globalAlpha = 0.5 + Math.random() * 0.3;
      const x = Math.random() * width;
      const y = Math.random() * height;
      const size = 10 + Math.random() * 20;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.random() * Math.PI);
      ctx.fillRect(-size / 2, -size / 2, size, size * 0.6);
      ctx.restore();
    }

    for (let i = 0; i < fiberCount; i++) {
      ctx.fillStyle = reinforcementColor || '#1a1a1a';
      ctx.globalAlpha = 0.8;
      const x = Math.random() * width;
      const y = Math.random() * height;
      const length = 30 + Math.random() * 50;
      const thickness = 3 + Math.random() * 4;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.random() * Math.PI * 2);
      ctx.fillRect(-length / 2, -thickness / 2, length, thickness);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
  }, [matrixColor, reinforcementColor, volumeRatio]);

  const initScene = useCallback(() => {
    if (!containerRef.current) return;

    cleanupResources();

    const lowQuality = isLowPerfDevice();
    setUseLowQuality(lowQuality);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0f1a);
    scene.fog = new THREE.Fog(0x0a0f1a, 15, 40);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      60,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(8, 6, 8);
    cameraRef.current = camera;

    const rendererOptions = {
      antialias: !lowQuality,
      alpha: false,
      powerPreference: lowQuality ? 'low-power' : 'high-performance',
      failIfMajorPerformanceCaveat: true,
    };

    try {
      const renderer = new THREE.WebGLRenderer(rendererOptions);
      const pixelRatio = lowQuality ? Math.min(window.devicePixelRatio, 1.5) : Math.min(window.devicePixelRatio, 2);
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
      
      if (lowQuality) {
        renderer.shadowMap.enabled = false;
      } else {
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
      }
      
      containerRef.current.appendChild(renderer.domElement);
      rendererRef.current = renderer;
    } catch (e) {
      console.warn('WebGL renderer initialization failed, using fallback', e);
      setRenderError(true);
      setIsFallback(true);
      return;
    }

    const controls = new OrbitControls(camera, rendererRef.current.domElement);
    controls.enableDamping = !lowQuality;
    controls.dampingFactor = lowQuality ? 0 : 0.05;
    controls.minDistance = 6;
    controls.maxDistance = 18;
    controls.enablePan = !lowQuality;
    controlsRef.current = controls;

    const ambientLight = new THREE.AmbientLight(0xffffff, lowQuality ? 0.6 : 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, lowQuality ? 1 : 0.8);
    directionalLight.position.set(10, 15, 10);
    if (!lowQuality) {
      directionalLight.castShadow = true;
      directionalLight.shadow.mapSize.width = 512;
      directionalLight.shadow.mapSize.height = 512;
      directionalLight.shadow.camera.near = 0.5;
      directionalLight.shadow.camera.far = 50;
    }
    scene.add(directionalLight);

    if (!lowQuality) {
      const pointLight = new THREE.PointLight(0x0ea5e9, 0.3, 30);
      pointLight.position.set(-5, 5, -5);
      scene.add(pointLight);
    }

    const gridHelper = new THREE.GridHelper(12, 12, 0x333333, 0x222222);
    gridHelper.position.y = -3;
    scene.add(gridHelper);

    const boxGeometry = new THREE.BoxGeometry(6, 6, 6);
    const boxEdges = new THREE.EdgesGeometry(boxGeometry);
    const boxLine = new THREE.LineSegments(
      boxEdges,
      new THREE.LineBasicMaterial({ color: 0x0ea5e9, opacity: 0.5, transparent: true })
    );
    scene.add(boxLine);

    const baseFiberCount = lowQuality ? 40 : 80;
    const baseMatrixCount = lowQuality ? 30 : 60;

    const createFibers = (count, color) => {
      const fibers = [];
      const fiberMaterial = new THREE.MeshLambertMaterial({
        color: color,
      });

      const segments = lowQuality ? 4 : 8;
      const actualCount = Math.min(count, lowQuality ? 25 : 50);

      for (let i = 0; i < actualCount; i++) {
        const fiberGeometry = new THREE.CylinderGeometry(0.08, 0.08, 4 + Math.random() * 1.5, segments);
        const fiber = new THREE.Mesh(fiberGeometry, fiberMaterial);
        
        fiber.position.set(
          (Math.random() - 0.5) * 5,
          (Math.random() - 0.5) * 5,
          (Math.random() - 0.5) * 5
        );
        
        fiber.rotation.set(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        );
        
        if (!lowQuality) {
          fiber.castShadow = true;
          fiber.receiveShadow = true;
        }
        
        scene.add(fiber);
        fibers.push(fiber);
      }
      
      return fibers;
    };

    const createMatrixParticles = (count, color) => {
      const particles = [];
      const matrixMaterial = new THREE.MeshLambertMaterial({
        color: color,
        transparent: true,
        opacity: lowQuality ? 0.6 : 0.7,
      });

      const actualCount = Math.min(count, lowQuality ? 15 : 35);

      for (let i = 0; i < actualCount; i++) {
        const size = 0.2 + Math.random() * 0.3;
        const particleGeometry = new THREE.BoxGeometry(size, size, size);
        const particle = new THREE.Mesh(particleGeometry, matrixMaterial);
        
        particle.position.set(
          (Math.random() - 0.5) * 5.5,
          (Math.random() - 0.5) * 5.5,
          (Math.random() - 0.5) * 5.5
        );
        
        particle.rotation.set(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        );
        
        if (!lowQuality) {
          particle.castShadow = true;
          particle.receiveShadow = true;
        }
        
        scene.add(particle);
        particles.push(particle);
      }
      
      return particles;
    };

    const fiberCount = Math.floor((volumeRatio / 100) * baseFiberCount) + (lowQuality ? 5 : 10);
    const matrixCount = (lowQuality ? 30 : 60) - fiberCount + (lowQuality ? 10 : 20);
    
    fibersRef.current = createFibers(fiberCount, reinforcementColor || '#1a1a1a');
    matrixParticlesRef.current = createMatrixParticles(matrixCount, matrixColor || '#8B4513');

    let animationId;
    let frameCount = 0;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      frameCount++;

      const skipFrames = lowQuality ? (frameCount % 2 === 0) : false;
      
      if (!skipFrames) {
        fibersRef.current.forEach((fiber, i) => {
          fiber.rotation.x += 0.001 + i * 0.00005;
          fiber.rotation.y += 0.0015 + i * 0.00005;
        });
        
        matrixParticlesRef.current.forEach((particle, i) => {
          particle.rotation.x += 0.0005 + i * 0.00002;
          particle.rotation.z += 0.0008 + i * 0.00002;
        });
      }

      if (controlsRef.current && !lowQuality) {
        controlsRef.current.update();
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        try {
          rendererRef.current.render(sceneRef.current, cameraRef.current);
        } catch (e) {
          console.warn('Render error, switching to fallback', e);
          setRenderError(true);
          setIsFallback(true);
          cancelAnimationFrame(animationId);
        }
      }
    };
    animate();
    animationIdRef.current = animationId;

    const handleResize = () => {
      if (!containerRef.current || !cameraRef.current || !rendererRef.current) return;
      cameraRef.current.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [matrixColor, reinforcementColor, volumeRatio, cleanupResources]);

  useEffect(() => {
    const hasWebGL = checkWebGLSupport();
    
    if (!hasWebGL) {
      setIsFallback(true);
      return;
    }

    try {
      initScene();
    } catch (e) {
      console.warn('Scene init failed, using fallback', e);
      setRenderError(true);
      setIsFallback(true);
    }

    return cleanupResources;
  }, [initScene, cleanupResources]);

  useEffect(() => {
    if (!sceneRef.current || renderError) return;

    const scene = sceneRef.current;
    if (!scene) return;

    fibersRef.current.forEach(fiber => {
      scene.remove(fiber);
      if (fiber.geometry) fiber.geometry.dispose();
      if (fiber.material) {
        if (Array.isArray(fiber.material)) {
          fiber.material.forEach(m => m.dispose());
        } else {
          fiber.material.dispose();
        }
      }
    });
    fibersRef.current = [];
    
    matrixParticlesRef.current.forEach(particle => {
      scene.remove(particle);
      if (particle.geometry) particle.geometry.dispose();
      if (particle.material) {
        if (Array.isArray(particle.material)) {
          particle.material.forEach(m => m.dispose());
        } else {
          particle.material.dispose();
        }
      }
    });
    matrixParticlesRef.current = [];

    const lowQuality = isLowPerfDevice();
    const baseFiberCount = lowQuality ? 40 : 80;
    const baseMatrixCount = lowQuality ? 30 : 60;

    const createFibers = (count, color) => {
      const fibers = [];
      const fiberMaterial = new THREE.MeshLambertMaterial({
        color: color,
      });

      const segments = lowQuality ? 4 : 8;
      const actualCount = Math.min(count, lowQuality ? 25 : 50);

      for (let i = 0; i < actualCount; i++) {
        const fiberGeometry = new THREE.CylinderGeometry(0.08, 0.08, 4 + Math.random() * 1.5, segments);
        const fiber = new THREE.Mesh(fiberGeometry, fiberMaterial);
        
        fiber.position.set(
          (Math.random() - 0.5) * 5,
          (Math.random() - 0.5) * 5,
          (Math.random() - 0.5) * 5
        );
        
        fiber.rotation.set(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        );
        
        if (!lowQuality) {
          fiber.castShadow = true;
          fiber.receiveShadow = true;
        }
        
        scene.add(fiber);
        fibers.push(fiber);
      }
      
      return fibers;
    };

    const createMatrixParticles = (count, color) => {
      const particles = [];
      const matrixMaterial = new THREE.MeshLambertMaterial({
        color: color,
        transparent: true,
        opacity: lowQuality ? 0.6 : 0.7,
      });

      const actualCount = Math.min(count, lowQuality ? 15 : 35);

      for (let i = 0; i < actualCount; i++) {
        const size = 0.2 + Math.random() * 0.3;
        const particleGeometry = new THREE.BoxGeometry(size, size, size);
        const particle = new THREE.Mesh(particleGeometry, matrixMaterial);
        
        particle.position.set(
          (Math.random() - 0.5) * 5.5,
          (Math.random() - 0.5) * 5.5,
          (Math.random() - 0.5) * 5.5
        );
        
        particle.rotation.set(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        );
        
        if (!lowQuality) {
          particle.castShadow = true;
          particle.receiveShadow = true;
        }
        
        scene.add(particle);
        particles.push(particle);
      }
      
      return particles;
    };

    const fiberCount = Math.floor((volumeRatio / 100) * baseFiberCount) + (lowQuality ? 5 : 10);
    const matrixCount = (lowQuality ? 30 : 60) - fiberCount + (lowQuality ? 10 : 20);

    fibersRef.current = createFibers(fiberCount, reinforcementColor || '#1a1a1a');
    matrixParticlesRef.current = createMatrixParticles(matrixCount, matrixColor || '#8B4513');
  }, [matrixColor, reinforcementColor, volumeRatio, renderError]);

  useEffect(() => {
    if (isFallback) {
      render2DFallback();
    }
  }, [isFallback, render2DFallback]);

  return (
    <div className="h-full w-full relative">
      <div ref={containerRef} className="w-full h-full rounded-xl overflow-hidden" />
      
      {isFallback && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full rounded-xl"
        />
      )}
      
      <div className="absolute top-4 left-4 glass-card px-4 py-2 rounded-lg">
        <p className="text-white/80 text-sm">
          {isFallback ? '📊 2D简化模式' : '🖱️ 拖拽旋转 | 滚轮缩放'}
          {useLowQuality && !isFallback && ' (省电模式)'}
        </p>
      </div>
      
      <div className="absolute bottom-4 left-4 glass-card px-4 py-3 rounded-lg">
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: matrixColor || '#8B4513' }}
            />
            <span className="text-white/70">基体</span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: reinforcementColor || '#1a1a1a' }}
            />
            <span className="text-white/70">增强体</span>
          </div>
        </div>
      </div>

      {renderError && !isFallback && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-xl">
          <div className="glass-card p-6 text-center">
            <p className="text-white text-lg mb-2">🔄 正在切换到兼容模式...</p>
          </div>
        </div>
      )}
    </div>
  );
}
