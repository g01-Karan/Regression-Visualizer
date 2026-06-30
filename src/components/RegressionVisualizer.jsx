import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export default function RegressionVisualizer({
  data,
  coefficients,
  predictInputs,
  toggles
}) {
  const mountRef = useRef(null);
  const tooltipRef = useRef(null);
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Keep refs of scene items so we can update them dynamically
  const sceneRef = useRef(null);
  const pointsGroupRef = useRef(null);
  const residualsGroupRef = useRef(null);
  const planeMeshRef = useRef(null);
  const predictionMarkerRef = useRef(null);
  const predictionProjGroupRef = useRef(null);
  const ticksGroupRef = useRef(null); // Separate group for ticks so they can update dynamically

  // Cache domain ranges for normalization
  const domainRef = useRef({
    minAge: 18, maxAge: 65,
    minExp: 0, maxExp: 20,
    minInc: 20000, maxInc: 75000
  });

  // Calculate dynamic domain ranges
  useEffect(() => {
    if (data && data.length > 0) {
      const ages = data.map(d => d.age);
      const exps = data.map(d => d.experience);
      const incomes = data.map(d => d.income);

      const computedMinAge = Math.min(...ages);
      const computedMaxAge = Math.max(...ages);
      const computedMinExp = Math.min(...exps);
      const computedMaxExp = Math.max(...exps);
      const computedMinInc = Math.min(...incomes);
      const computedMaxInc = Math.max(...incomes);

      domainRef.current = {
        minAge: Math.min(18, computedMinAge - 2),
        maxAge: Math.max(65, computedMaxAge + 2),
        minExp: Math.min(0, computedMinExp - 1),
        maxExp: Math.max(20, computedMaxExp + 1),
        minInc: Math.max(10000, Math.floor((computedMinInc - 5000) / 5000) * 5000),
        maxInc: Math.ceil((computedMaxInc + 8000) / 5000) * 5000
      };
    }
  }, [data]);

  // Safe Coordinate mapping functions (Maps actual values to -5 to +5 range in 3D Space)
  const mapAgeToX = (age) => {
    const { minAge, maxAge } = domainRef.current;
    if (maxAge === minAge) return 0;
    return -5 + 10 * ((age - minAge) / (maxAge - minAge));
  };

  const mapExpToZ = (exp) => {
    const { minExp, maxExp } = domainRef.current;
    if (maxExp === minExp) return 0;
    return -5 + 10 * ((exp - minExp) / (maxExp - minExp));
  };

  const mapIncomeToY = (income) => {
    const { minInc, maxInc } = domainRef.current;
    if (maxInc === minInc) return 0;
    return -5 + 10 * ((income - minInc) / (maxInc - minInc));
  };

  // Canvas-based sprite text generator
  const createTextSprite = (text, color = '#3a3f47', size = 28, bold = true) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.font = `${bold ? 'bold' : 'normal'} ${size}px Sora, sans-serif`;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(2, 0.5, 1);
    return sprite;
  };

  // Primary Scene Construction Effect
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Setup Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#eef0f5');
    sceneRef.current = scene;

    // Fallback size to prevent 0x0 NaN aspect ratio initializations
    const initialWidth = container.clientWidth || 800;
    const initialHeight = container.clientHeight || 500;

    const camera = new THREE.PerspectiveCamera(45, initialWidth / initialHeight, 0.1, 100);
    camera.position.set(11, 8, 11);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(initialWidth, initialHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // 2. Setup Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 + 0.1; // Don't look from below the floor
    controls.minDistance = 5;
    controls.maxDistance = 25;

    // 3. Lighting Setup
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight('#ffffff', 0.8);
    dirLight.position.set(10, 18, 10);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Subtle blue point light for the regression plane highlight
    const pointLight = new THREE.PointLight('#8aa0c0', 0.5, 15);
    pointLight.position.set(0, 2, 0);
    scene.add(pointLight);

    // 4. Bounding Box Frame (10x10x10 cube from -5 to +5)
    const boxGeo = new THREE.BoxGeometry(10, 10, 10);
    const edges = new THREE.EdgesGeometry(boxGeo);
    const lineMat = new THREE.LineBasicMaterial({ color: '#c9ccd4', linewidth: 1.5 });
    const boxLines = new THREE.LineSegments(edges, lineMat);
    scene.add(boxLines);

    // Grid Floor lines (along constant X and constant Z)
    const floorGridGeo = new THREE.BufferGeometry();
    const floorVertices = [];
    for (let i = -5; i <= 5; i += 2) {
      // constant X lines
      floorVertices.push(i, -5, -5, i, -5, 5);
      // constant Z lines
      floorVertices.push(-5, -5, i, 5, -5, i);
    }
    floorGridGeo.setAttribute('position', new THREE.Float32BufferAttribute(floorVertices, 3));
    const floorGridMat = new THREE.LineBasicMaterial({ color: 'rgba(201, 204, 212, 0.4)' });
    const floorGrid = new THREE.LineSegments(floorGridGeo, floorGridMat);
    scene.add(floorGrid);

    // Add main axis labels
    const ageLabel = createTextSprite('Age (years) ➔', '#2b3a4a', 28);
    ageLabel.position.set(0, -5.8, 5.5);
    scene.add(ageLabel);

    const expLabel = createTextSprite('➔ Experience (years)', '#2b3a4a', 28);
    expLabel.position.set(5.5, -5.8, 0);
    expLabel.rotation.y = Math.PI / 2;
    scene.add(expLabel);

    const incLabel = createTextSprite('▲ Income (Rs)', '#2b3a4a', 28);
    incLabel.position.set(-5.5, 5.5, -5.5);
    scene.add(incLabel);

    // Group for ticks (so we can clear and redraw them dynamically)
    const ticksGroup = new THREE.Group();
    ticksGroupRef.current = ticksGroup;
    scene.add(ticksGroup);

    // 5. Group for Scatter Points
    const pointsGroup = new THREE.Group();
    pointsGroupRef.current = pointsGroup;
    scene.add(pointsGroup);

    // 6. Group for Residual Lines
    const residualsGroup = new THREE.Group();
    residualsGroupRef.current = residualsGroup;
    scene.add(residualsGroup);

    // 7. Regression Plane Setup
    const planeGeo = new THREE.BufferGeometry();
    const indices = [0, 1, 2, 2, 1, 3];
    planeGeo.setIndex(indices);
    const planeVertices = new Float32Array(12);
    planeGeo.setAttribute('position', new THREE.BufferAttribute(planeVertices, 3));

    const planeMat = new THREE.MeshPhongMaterial({
      color: '#8aa0c0',
      opacity: 0.45,
      transparent: true,
      side: THREE.DoubleSide,
      specular: '#ffffff',
      shininess: 80,
      flatShading: false
    });
    const planeMesh = new THREE.Mesh(planeGeo, planeMat);
    planeMeshRef.current = planeMesh;
    scene.add(planeMesh);

    // 8. Prediction Marker Setup
    const markerGeo = new THREE.SphereGeometry(0.24, 32, 32);
    const markerMat = new THREE.MeshStandardMaterial({
      color: '#ff7a59',
      emissive: '#ff7a59',
      emissiveIntensity: 0.35,
      roughness: 0.1,
      metalness: 0.2
    });
    const predictionMarker = new THREE.Mesh(markerGeo, markerMat);
    predictionMarkerRef.current = predictionMarker;
    scene.add(predictionMarker);

    // 9. Prediction Projection Lines Setup
    const predictionProjGroup = new THREE.Group();
    predictionProjGroupRef.current = predictionProjGroup;
    scene.add(predictionProjGroup);

    // 10. Raycasting & Mouse Interaction Setup
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleMouseMove = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const pointObjects = pointsGroup.children;
      const intersects = raycaster.intersectObjects(pointObjects);

      const tooltip = tooltipRef.current;

      if (intersects.length > 0) {
        const hitMesh = intersects[0].object;
        const hitData = hitMesh.userData;

        pointObjects.forEach(p => p.scale.set(1, 1, 1));
        hitMesh.scale.set(1.4, 1.4, 1.4);
        setHoveredPoint(hitData);

        if (tooltip) {
          tooltip.style.display = 'block';
          tooltip.style.left = `${event.clientX - rect.left + 15}px`;
          tooltip.style.top = `${event.clientY - rect.top - 15}px`;
          tooltip.innerHTML = `
            <strong>Employee Record</strong><br/>
            Age: ${hitData.age} years<br/>
            Exp: ${hitData.experience} years<br/>
            Salary: Rs ${hitData.income.toLocaleString()}<br/>
            <span style="color: ${hitData.residual >= 0 ? '#10b981' : '#f59e0b'}">
              Residual: ${hitData.residual >= 0 ? '+' : ''}${Math.round(hitData.residual).toLocaleString()}
            </span>
          `;
        }
      } else {
        pointObjects.forEach(p => p.scale.set(1, 1, 1));
        setHoveredPoint(null);
        if (tooltip) {
          tooltip.style.display = 'none';
        }
      }
    };

    renderer.domElement.addEventListener('mousemove', handleMouseMove);

    // 11. Animation loop
    let animationFrameId;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // 12. Setup ResizeObserver to handle container size changes robustly (resolves 0x0 canvas bug)
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width: newWidth, height: newHeight } = entry.contentRect;
        if (newWidth > 0 && newHeight > 0) {
          camera.aspect = newWidth / newHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(newWidth, newHeight);
        }
      }
    });
    resizeObserver.observe(container);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        renderer.domElement.removeEventListener('mousemove', handleMouseMove);
        container.removeChild(renderer.domElement);
      }
      boxGeo.dispose();
      edges.dispose();
      lineMat.dispose();
      floorGridGeo.dispose();
      floorGridMat.dispose();
      planeGeo.dispose();
      planeMat.dispose();
      markerGeo.dispose();
      markerMat.dispose();
      renderer.dispose();
    };
  }, []);

  // Update Scene elements when inputs, coefficients, or toggles change
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const { minAge, maxAge, minExp, maxExp, minInc, maxInc } = domainRef.current;
    const { intercept, age: ageCoef, experience: expCoef } = coefficients;

    // 1. Redraw Grid Ticks dynamically
    const ticksGroup = ticksGroupRef.current;
    if (ticksGroup) {
      // Clear previous ticks
      while (ticksGroup.children.length > 0) {
        const obj = ticksGroup.children[0];
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
        ticksGroup.remove(obj);
      }

      const gridLineMat = new THREE.LineBasicMaterial({ color: 'rgba(201, 204, 212, 0.4)' });

      // Age Ticks (X-Axis)
      const ageStep = (maxAge - minAge) / 5;
      for (let i = 0; i <= 5; i++) {
        const val = Math.round(minAge + i * ageStep);
        const x = -5 + i * 2;
        const tickVal = createTextSprite(val.toString(), '#6b7280', 22, false);
        tickVal.position.set(x, -5.4, 5.2);
        ticksGroup.add(tickVal);

        // Grid lines on back wall
        const tickLineGeo = new THREE.BufferGeometry();
        tickLineGeo.setAttribute('position', new THREE.Float32BufferAttribute([x, -5, -5, x, 5, -5], 3));
        const tickLine = new THREE.Line(tickLineGeo, gridLineMat);
        ticksGroup.add(tickLine);
      }

      // Experience Ticks (Z-Axis)
      const expStep = (maxExp - minExp) / 4;
      for (let i = 0; i <= 4; i++) {
        const val = Math.round(minExp + i * expStep);
        const z = -5 + i * 2.5;
        const tickVal = createTextSprite(`${val}y`, '#6b7280', 22, false);
        tickVal.position.set(5.3, -5.4, z);
        ticksGroup.add(tickVal);

        // Grid lines on side wall
        const tickLineGeo = new THREE.BufferGeometry();
        tickLineGeo.setAttribute('position', new THREE.Float32BufferAttribute([-5, -5, z, -5, 5, z], 3));
        const tickLine = new THREE.Line(tickLineGeo, gridLineMat);
        ticksGroup.add(tickLine);
      }

      // Income Ticks (Y-Axis)
      const incStep = (maxInc - minInc) / 5;
      for (let i = 0; i <= 5; i++) {
        const val = Math.round((minInc + i * incStep) / 1000) * 1000;
        const y = -5 + i * 2;
        const tickVal = createTextSprite(`Rs ${(val / 1000).toFixed(0)}k`, '#6b7280', 22, false);
        tickVal.position.set(-6.2, y, -5.2);
        ticksGroup.add(tickVal);

        // Horizontal wall lines
        const tickLineGeo = new THREE.BufferGeometry();
        tickLineGeo.setAttribute('position', new THREE.Float32BufferAttribute([-5, y, -5, 5, y, -5, -5, y, -5, -5, y, 5], 3));
        const tickLine = new THREE.LineSegments(tickLineGeo, gridLineMat);
        ticksGroup.add(tickLine);
      }
    }

    // 2. Rebuild Points Group
    const pointsGroup = pointsGroupRef.current;
    if (pointsGroup) {
      while (pointsGroup.children.length > 0) {
        const obj = pointsGroup.children[0];
        obj.geometry.dispose();
        obj.material.dispose();
        pointsGroup.remove(obj);
      }

      if (toggles.showPoints && data) {
        const sphereGeo = new THREE.SphereGeometry(0.18, 16, 16);
        const pointMat = new THREE.MeshStandardMaterial({
          color: '#ff5e62',
          roughness: 0.2,
          metalness: 0.1
        });

        data.forEach((d) => {
          const x = mapAgeToX(d.age);
          const y = mapIncomeToY(d.income);
          const z = mapExpToZ(d.experience);

          const mesh = new THREE.Mesh(sphereGeo, pointMat.clone());
          mesh.position.set(x, y, z);
          
          const predicted = intercept + ageCoef * d.age + expCoef * d.experience;
          const residual = d.income - predicted;

          mesh.userData = { ...d, residual };
          pointsGroup.add(mesh);
        });
      }
    }

    // 3. Rebuild Residual Lines Group
    const residualsGroup = residualsGroupRef.current;
    if (residualsGroup) {
      while (residualsGroup.children.length > 0) {
        const obj = residualsGroup.children[0];
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
        residualsGroup.remove(obj);
      }

      if (toggles.showResiduals && toggles.showPoints && toggles.showPlane && data) {
        data.forEach((d) => {
          const x = mapAgeToX(d.age);
          const yActual = mapIncomeToY(d.income);
          const z = mapExpToZ(d.experience);

          const predictedInc = intercept + ageCoef * d.age + expCoef * d.experience;
          const yPredicted = mapIncomeToY(predictedInc);

          const residual = d.income - predictedInc;
          const color = residual >= 0 ? '#10b981' : '#f59e0b';

          const points = [
            new THREE.Vector3(x, yActual, z),
            new THREE.Vector3(x, yPredicted, z)
          ];

          const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
          const lineMat = new THREE.LineBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.7
          });
          const line = new THREE.Line(lineGeo, lineMat);
          residualsGroup.add(line);
        });
      }
    }

    // 4. Update Regression Plane vertices
    const planeMesh = planeMeshRef.current;
    if (planeMesh) {
      planeMesh.visible = toggles.showPlane;

      if (toggles.showPlane) {
        const inc_00 = intercept + ageCoef * minAge + expCoef * minExp;
        const inc_10 = intercept + ageCoef * maxAge + expCoef * minExp;
        const inc_01 = intercept + ageCoef * minAge + expCoef * maxExp;
        const inc_11 = intercept + ageCoef * maxAge + expCoef * maxExp;

        const x_min = mapAgeToX(minAge);
        const x_max = mapAgeToX(maxAge);
        const z_min = mapExpToZ(minExp);
        const z_max = mapExpToZ(maxExp);

        const y_00 = mapIncomeToY(inc_00);
        const y_10 = mapIncomeToY(inc_10);
        const y_01 = mapIncomeToY(inc_01);
        const y_11 = mapIncomeToY(inc_11);

        const vertices = new Float32Array([
          x_min, y_00, z_min, // 0
          x_max, y_10, z_min, // 1
          x_min, y_01, z_max, // 2
          x_max, y_11, z_max  // 3
        ]);

        planeMesh.geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
        planeMesh.geometry.computeVertexNormals();
        planeMesh.geometry.attributes.position.needsUpdate = true;
      }
    }

    // 5. Update Prediction Marker Position
    const predictionMarker = predictionMarkerRef.current;
    const predictionProjGroup = predictionProjGroupRef.current;
    
    if (predictionMarker && predictionProjGroup) {
      const predAge = predictInputs.age;
      const predExp = predictInputs.experience;
      const predInc = intercept + ageCoef * predAge + expCoef * predExp;

      const px = mapAgeToX(predAge);
      const py = mapIncomeToY(predInc);
      const pz = mapExpToZ(predExp);

      predictionMarker.position.set(px, py, pz);

      while (predictionProjGroup.children.length > 0) {
        const obj = predictionProjGroup.children[0];
        obj.geometry.dispose();
        obj.material.dispose();
        predictionProjGroup.remove(obj);
      }

      const pointsToFloor = [
        new THREE.Vector3(px, py, pz),
        new THREE.Vector3(px, -5, pz)
      ];
      const floorLineGeo = new THREE.BufferGeometry().setFromPoints(pointsToFloor);
      const floorLineMat = new THREE.LineDashedMaterial({
        color: '#ff7a59',
        dashSize: 0.15,
        gapSize: 0.1,
        transparent: true,
        opacity: 0.8
      });
      const floorLine = new THREE.Line(floorLineGeo, floorLineMat);
      floorLine.computeLineDistances();
      predictionProjGroup.add(floorLine);

      const pointsToAgeAxis = [
        new THREE.Vector3(px, -5, pz),
        new THREE.Vector3(px, -5, -5)
      ];
      const ageLineGeo = new THREE.BufferGeometry().setFromPoints(pointsToAgeAxis);
      const ageLine = new THREE.Line(ageLineGeo, floorLineMat);
      ageLine.computeLineDistances();
      predictionProjGroup.add(ageLine);

      const pointsToExpAxis = [
        new THREE.Vector3(px, -5, pz),
        new THREE.Vector3(-5, -5, pz)
      ];
      const expLineGeo = new THREE.BufferGeometry().setFromPoints(pointsToExpAxis);
      const expLine = new THREE.Line(expLineGeo, floorLineMat);
      expLine.computeLineDistances();
      predictionProjGroup.add(expLine);
    }
  }, [data, coefficients, predictInputs, toggles]);

  return (
    <div className="visualizer-container">
      <div ref={mountRef} className="visualizer-canvas" />
      <div ref={tooltipRef} className="canvas-tooltip" />
      
      {/* HUD Info overlays */}
      <div className="hud-legend">
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: '#ff5e62' }}></span>
          <span>Actual Point (Coral)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: 'rgba(138, 160, 192, 0.8)' }}></span>
          <span>Regression Plane (Blue-Gray)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: '#ff7a59' }}></span>
          <span>Prediction Marker (Orange)</span>
        </div>
        <div className="legend-item">
          <span style={{ borderLeft: '2px dashed #10b981', paddingLeft: '5px', height: '12px', display: 'inline-block' }}></span>
          <span style={{ borderLeft: '2px dashed #f59e0b', paddingLeft: '5px', height: '12px', display: 'inline-block', marginLeft: '-5px' }}></span>
          <span>Residual lines (Green: +, Orange: -)</span>
        </div>
      </div>
    </div>
  );
}
