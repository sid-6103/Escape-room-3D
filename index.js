// Scene setup
let scene, camera, renderer;
let door, isDoorOpen = false;
let mainBox;

// Initialize the first room
function initFirstRoom() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);

  // Lighting setup
  const ambientLight = new THREE.AmbientLight(0x220000, 1.5);
  scene.add(ambientLight);

  const pointLight = new THREE.PointLight(0xff0000, 3, 100);
  pointLight.position.set(5, 5, 5);
  pointLight.castShadow = true;
  pointLight.shadow.mapSize.width = 2048;
  pointLight.shadow.mapSize.height = 2048;
  scene.add(pointLight);

  const blueLight = new THREE.PointLight(0x0066ff, 2, 80);
  blueLight.position.set(-5, 3, -5);
  blueLight.castShadow = true;
  scene.add(blueLight);

  // Create the enhanced 3D rectangular box room
  const roomWidth = 10;
  const roomHeight = 5;
  const roomDepth = 10;

  const roomGeometry = new THREE.BoxGeometry(roomWidth, roomHeight, roomDepth);
  const roomMaterial = new THREE.MeshPhongMaterial({
    color: 0x0066cc,
    transparent: true,
    opacity: 0.8,
    side: THREE.DoubleSide,
    depthWrite: true,
    depthTest: true,
    emissive: 0x004499,
    emissiveIntensity: 0.3,
    shininess: 200,
    specular: 0x4488ff
  });
  
  const room = new THREE.Mesh(roomGeometry, roomMaterial);
  room.castShadow = true;
  room.receiveShadow = true;
  room.name = 'mainBox';
  mainBox = room;
  scene.add(room);

  // Add edge highlights only to main box
  const edges = new THREE.EdgesGeometry(roomGeometry);
  const edgeMaterial = new THREE.LineBasicMaterial({ 
    color: 0x00ffff, 
    transparent: true, 
    opacity: 0.8,
    linewidth: 2
  });
  const edgeLines = new THREE.LineSegments(edges, edgeMaterial);
  room.add(edgeLines);

  // Create the floor
  const floorGeometry = new THREE.PlaneGeometry(roomWidth, roomDepth);
  const floorMaterial = new THREE.MeshPhongMaterial({
    color: 0x110000,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
    shininess: 100
  });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = Math.PI / 2;
  floor.position.y = -roomHeight / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Create the door
  const doorWidth = 3.5;
  const doorHeight = 5;
  const doorThickness = 0.2;

  const doorGeometry = new THREE.BoxGeometry(doorWidth, doorHeight, doorThickness);
  const doorMaterial = new THREE.MeshPhongMaterial({
    color: 0xff0000,
    emissive: 0xff0000,
    emissiveIntensity: 0.3,
    shininess: 150,
    side: THREE.DoubleSide,
    specular: 0xff6666
  });
  door = new THREE.Mesh(doorGeometry, doorMaterial);
  door.castShadow = true;
  door.receiveShadow = true;

  // Set the door's pivot point to its left edge
  door.geometry.translate(-doorWidth / 2, 0, 0);
  door.position.set(doorWidth / 2, -roomHeight / 2 + doorHeight / 2, roomDepth / 2 - doorThickness / 2 + 0.1);
  scene.add(door);

  // Add walls around the door
  const wallThickness = 0.2;
  const wallHeight = 5;

  const wallMaterial = new THREE.MeshPhongMaterial({
    color: 0x0066cc,
    transparent: true,
    opacity: 0.7,
    side: THREE.DoubleSide,
    depthWrite: true,
    depthTest: true,
    emissive: 0x004499,
    emissiveIntensity: 0.4,
    shininess: 180,
    specular: 0x4488ff
  });

  // Left wall
  const leftWallGeometry = new THREE.BoxGeometry(wallThickness, wallHeight, roomDepth);
  const leftWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
  leftWall.position.set(-roomWidth / 2, 0, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  leftWall.name = 'leftWall';
  scene.add(leftWall);

  // Right wall
  const rightWallGeometry = new THREE.BoxGeometry(wallThickness, wallHeight, roomDepth);
  const rightWall = new THREE.Mesh(rightWallGeometry, wallMaterial);
  rightWall.position.set(roomWidth / 2, 0, 0);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  rightWall.name = 'rightWall';
  scene.add(rightWall);

  // Back wall
  const backWallGeometry = new THREE.BoxGeometry(roomWidth, wallHeight, wallThickness);
  const backWall = new THREE.Mesh(backWallGeometry, wallMaterial);
  backWall.position.set(0, 0, -roomDepth / 2);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  backWall.name = 'backWall';
  scene.add(backWall);

  // Front wall (with door opening)
  const frontWallGeometry = new THREE.BoxGeometry(roomWidth, wallHeight, wallThickness);
  const frontWall = new THREE.Mesh(frontWallGeometry, wallMaterial);
  frontWall.position.set(0, 0, roomDepth / 2);
  frontWall.castShadow = true;
  frontWall.receiveShadow = true;
  frontWall.name = 'frontWall';
  scene.add(frontWall);

  // Add background grid
  const gridSize = 60;
  const gridDivisions = 60;
  const gridGeometry = new THREE.PlaneGeometry(gridSize, gridSize, gridDivisions, gridDivisions);
  const gridMaterial = new THREE.MeshBasicMaterial({
    color: 0x00aaff,
    wireframe: true,
    transparent: true,
    opacity: 0.6,
    side: THREE.DoubleSide,
  });
  const grid = new THREE.Mesh(gridGeometry, gridMaterial);
  grid.rotation.x = Math.PI / 2;
  grid.position.y = -roomHeight / 2;
  grid.name = 'grid';
  scene.add(grid);

  // Add energy field effect
  const energyFieldGeometry = new THREE.SphereGeometry(15, 32, 32);
  const energyFieldMaterial = new THREE.MeshBasicMaterial({
    color: 0x00aaff,
    transparent: true,
    opacity: 0.05,
    side: THREE.BackSide,
    wireframe: true
  });
  const energyField = new THREE.Mesh(energyFieldGeometry, energyFieldMaterial);
  energyField.name = 'energyField';
  scene.add(energyField);

  // Camera position
  camera.position.set(0, 2, 15);
  camera.lookAt(0, 0, 0);
}

// Initialize the first room
initFirstRoom();

// Add interactivity to the door
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

let isAnimating = false;
let targetCameraPosition = new THREE.Vector3();

window.addEventListener('click', (event) => {
  if (isAnimating) return;

  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects([door]);

  if (intersects.length > 0 && !isDoorOpen) {
    isAnimating = true;
    door.rotation.y = -Math.PI / 2;
    isDoorOpen = true;

    targetCameraPosition.set(0, 2.2, door.position.z - 0.5);

    const startPosition = camera.position.clone();
    const animationDuration = 2000;
    const startTime = performance.now();

    function zoomAnimation() {
      const currentTime = performance.now();
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / animationDuration, 1);

      const easeProgress = 1 - Math.pow(1 - progress, 3);

      const currentPosition = new THREE.Vector3();
      currentPosition.lerpVectors(startPosition, targetCameraPosition, easeProgress);
      camera.position.copy(currentPosition);

      camera.lookAt(0, 1.8 - easeProgress * 0.3, 0);

      if (progress < 1) {
        requestAnimationFrame(zoomAnimation);
      } else {
        window.location.href = 'room%201.html';
      }
    }

    zoomAnimation();
  }
});

// Animation loop
function animate() {
  requestAnimationFrame(animate);

  // Dynamic lighting effects
  const pointLight = scene.children.find(child => child.type === 'PointLight' && child.color.getHex() === 0xff0000);
  if (pointLight) {
    pointLight.position.x = Math.sin(Date.now() * 0.001) * 10;
    pointLight.position.z = Math.cos(Date.now() * 0.001) * 10;
    pointLight.intensity = 3 + Math.sin(Date.now() * 0.002) * 0.5;
  }

  const blueLight = scene.children.find(child => child.type === 'PointLight' && child.color.getHex() === 0x0066ff);
  if (blueLight) {
    blueLight.position.x = Math.cos(Date.now() * 0.0008) * 8;
    blueLight.position.z = Math.sin(Date.now() * 0.0008) * 8;
    blueLight.intensity = 2 + Math.sin(Date.now() * 0.003) * 0.3;
  }

  // Grid animation
  const grid = scene.getObjectByName('grid');
  if (grid) {
    grid.rotation.z += 0.001;
  }

  // Energy field animation
  const energyField = scene.getObjectByName('energyField');
  if (energyField) {
    energyField.rotation.y += 0.002;
    energyField.rotation.x += 0.001;
    
    // Pulsing opacity
    const fieldOpacity = 0.03 + Math.sin(Date.now() * 0.002) * 0.02;
    energyField.material.opacity = fieldOpacity;
  }

  renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Start the animation loop
animate();