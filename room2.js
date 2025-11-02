  // Set up the scene, camera, and renderer
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000814); // Dark blue-black background
  const camera = new THREE.PerspectiveCamera(85, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  // Enhanced lighting for futuristic look
  const ambientLight = new THREE.AmbientLight(0x0066ff, 0.3); // Blue tint ambient
  scene.add(ambientLight);

  // Add multiple colored lights for sci-fi effect
  const blueLight = new THREE.PointLight(0x0066ff, 1, 10);
  blueLight.position.set(-2, 3, 2);
  scene.add(blueLight);

  const purpleLight = new THREE.PointLight(0xff00ff, 1, 10);
  purpleLight.position.set(2, 3, -2);
  scene.add(purpleLight);

  // Create the room
  const roomSize = 8;
  
  // Add missing variable declaration
  let challengeSolved = false;
  let zoomingAnimation = false;
  let showingRoomTwoPopup = false;
  
  // Updated materials for futuristic look
  const wallMaterial = new THREE.MeshPhongMaterial({ 
    color: 0x1a1a1a,  // Dark gray
    shininess: 100,
    emissive: 0x001133,
    emissiveIntensity: 0.2
  });
  
  const floorMaterial = new THREE.MeshPhongMaterial({ 
    color: 0x0a0a0a,  // Almost black
    shininess: 150,
    emissive: 0x000066,
    emissiveIntensity: 0.1
  });

  const trimMaterial = new THREE.MeshPhongMaterial({
    color: 0x00ffff,  // Cyan
    shininess: 100,
    emissive: 0x00ffff,
    emissiveIntensity: 0.5
  });

  // Create a futuristic ceiling pattern - moved here before it's used
  const ceilingPattern = () => {
    const group = new THREE.Group();
    
    // Main ceiling
    const ceilingMaterial = new THREE.MeshPhongMaterial({
      color: 0x1a1a1a,
      shininess: 100,
      emissive: 0x001133,
      emissiveIntensity: 0.2
    });
    
    const mainCeiling = new THREE.Mesh(
      new THREE.BoxGeometry(roomSize, 0.1, roomSize),
      ceilingMaterial
    );
    group.add(mainCeiling);

    // Add glowing circular patterns
    const circleGeometry = new THREE.TorusGeometry(1, 0.05, 16, 100);
    const circleMaterial = new THREE.MeshPhongMaterial({
      color: 0x00ffff,
      emissive: 0x00ffff,
      emissiveIntensity: 1,
      transparent: true,
      opacity: 0.8
    });

    // Create concentric circles
    for (let i = 0; i < 3; i++) {
      const circle = new THREE.Mesh(circleGeometry, circleMaterial);
      circle.rotation.x = Math.PI / 2;
      circle.scale.set(0.5 + i * 0.3, 0.5 + i * 0.3, 1);
      group.add(circle);
    }

    return group;
  };

  // Create baseboards
  const baseboardHeight = 0.2;
  const baseboardDepth = 0.05;
  const baseboardGeometry = new THREE.BoxGeometry(roomSize, baseboardHeight, baseboardDepth);
  
  // Add baseboards to walls
  const frontBaseboard = new THREE.Mesh(baseboardGeometry, trimMaterial);
  frontBaseboard.position.set(0, -roomSize/2 + baseboardHeight/2, roomSize/2);
  scene.add(frontBaseboard);

  const backBaseboard = new THREE.Mesh(baseboardGeometry, trimMaterial);
  backBaseboard.position.set(0, -roomSize/2 + baseboardHeight/2, -roomSize/2);
  scene.add(backBaseboard);

  const leftBaseboardGeom = new THREE.BoxGeometry(baseboardDepth, baseboardHeight, roomSize);
  const leftBaseboard = new THREE.Mesh(leftBaseboardGeom, trimMaterial);
  leftBaseboard.position.set(-roomSize/2, -roomSize/2 + baseboardHeight/2, 0);
  scene.add(leftBaseboard);

  const rightBaseboard = new THREE.Mesh(leftBaseboardGeom, trimMaterial);
  rightBaseboard.position.set(roomSize/2, -roomSize/2 + baseboardHeight/2, 0);
  scene.add(rightBaseboard);

  // Add corner trim
  const cornerTrimHeight = roomSize;
  const cornerTrimWidth = 0.1;
  const cornerTrimGeometry = new THREE.BoxGeometry(cornerTrimWidth, cornerTrimHeight, cornerTrimWidth);

  // Add corner trims
  const corners = [
    { x: -roomSize/2, z: -roomSize/2 },
    { x: roomSize/2, z: -roomSize/2 },
    { x: -roomSize/2, z: roomSize/2 },
    { x: roomSize/2, z: roomSize/2 }
  ];

  corners.forEach(corner => {
    const cornerTrim = new THREE.Mesh(cornerTrimGeometry, trimMaterial);
    cornerTrim.position.set(corner.x, 0, corner.z);
    scene.add(cornerTrim);
  });

  // Create ceiling trim (crown molding)
  const crownMoldingGeometry = new THREE.BoxGeometry(roomSize, 0.15, 0.15);
  const frontCrown = new THREE.Mesh(crownMoldingGeometry, trimMaterial);
  frontCrown.position.set(0, roomSize/2 - 0.1, roomSize/2);
  scene.add(frontCrown);

  const backCrown = new THREE.Mesh(crownMoldingGeometry, trimMaterial);
  backCrown.position.set(0, roomSize/2 - 0.1, -roomSize/2);
  scene.add(backCrown);

  const sideCrownGeometry = new THREE.BoxGeometry(0.15, 0.15, roomSize);
  const leftCrown = new THREE.Mesh(sideCrownGeometry, trimMaterial);
  leftCrown.position.set(-roomSize/2, roomSize/2 - 0.1, 0);
  scene.add(leftCrown);

  const rightCrown = new THREE.Mesh(sideCrownGeometry, trimMaterial);
  rightCrown.position.set(roomSize/2, roomSize/2 - 0.1, 0);
  scene.add(rightCrown);

  // Create a more detailed door
  const doorWidth = 2.2;
  const doorHeight = 4;
  const doorDepth = 0.1;
  
  // Create door
  const doorMaterial = new THREE.MeshPhongMaterial({ 
    color: 0x0a0a0a,
    shininess: 100,
    emissive: 0x000066,
    emissiveIntensity: 0.3
  });

  // Main door
  const doorGeometry = new THREE.BoxGeometry(doorWidth, doorHeight, doorDepth);
  doorGeometry.translate(doorWidth/2, 0, 0);
  const door = new THREE.Mesh(doorGeometry, doorMaterial);
  door.position.set(-doorWidth/2, -0.5, roomSize/2 - doorDepth/2);
  scene.add(door);

  // Add door frame with more detail
  const frameWidth = 0.2;
  const frameMaterial = new THREE.MeshPhongMaterial({ 
    color: 0x00ffff,
    shininess: 100,
    emissive: 0x00ffff,
    emissiveIntensity: 0.5
  });

  // Vertical frame pieces
  const verticalFrameGeometry = new THREE.BoxGeometry(frameWidth, doorHeight + frameWidth*2, doorDepth*2);
  const leftFrame = new THREE.Mesh(verticalFrameGeometry, frameMaterial);
  leftFrame.position.set(-doorWidth/2 - frameWidth/2, -0.5, roomSize/2);
  scene.add(leftFrame);

  const rightFrame = new THREE.Mesh(verticalFrameGeometry, frameMaterial);
  rightFrame.position.set(doorWidth/2 + frameWidth/2, -0.5, roomSize/2);
  scene.add(rightFrame);

  // Horizontal frame piece
  const horizontalFrameGeometry = new THREE.BoxGeometry(doorWidth + frameWidth*2, frameWidth, doorDepth*2);
  const topFrame = new THREE.Mesh(horizontalFrameGeometry, frameMaterial);
  topFrame.position.set(0, -0.5 + doorHeight/2 + frameWidth/2, roomSize/2);
  scene.add(topFrame);

  // Add door hinges
  const hingeGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.15, 8);
  const hingeMaterial = new THREE.MeshPhongMaterial({ color: 0x808080 }); // Silver color

  const hingePositions = [
    { y: doorHeight/3 },
    { y: -doorHeight/3 }
  ];

  hingePositions.forEach(pos => {
    const hinge = new THREE.Mesh(hingeGeometry, hingeMaterial);
    hinge.rotation.x = Math.PI/2;
    hinge.position.set(0.05, pos.y - 0.5, roomSize/2 - doorDepth/2);
    scene.add(hinge);
  });

  // Add door handle
  const handleGeometry = new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8);
  const handleMaterial = new THREE.MeshPhongMaterial({ color: 0xc0c0c0 }); // Silver color
  const handle = new THREE.Mesh(handleGeometry, handleMaterial);
  handle.rotation.z = Math.PI/2;
  handle.position.set(doorWidth - 0.3, 0, -doorDepth/2);
  door.add(handle);

  // Add door knob
  const knobGeometry = new THREE.SphereGeometry(0.06, 8, 8);
  const knob = new THREE.Mesh(knobGeometry, handleMaterial);
  knob.position.set(doorWidth - 0.25, 0, -doorDepth/2);
  door.add(knob);

  // Create walls with better detail
  const wallGeometry = new THREE.BoxGeometry(0.3, roomSize, roomSize);
  
  // Add walls with slight texture variation
  const leftWall = new THREE.Mesh(wallGeometry, wallMaterial);
  leftWall.position.x = -roomSize/2;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(wallGeometry, wallMaterial);
  rightWall.position.x = roomSize/2;
  scene.add(rightWall);

  const backWall = new THREE.Mesh(wallGeometry, wallMaterial);
  backWall.rotation.y = Math.PI/2;
  backWall.position.z = -roomSize/2;
  scene.add(backWall);

  // Floor with wood pattern
  const floorGeometry = new THREE.BoxGeometry(roomSize, 0.1, roomSize);
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.position.y = -roomSize/2;
  scene.add(floor);

  // Ceiling
  const ceiling = ceilingPattern();
  ceiling.position.y = roomSize/2;
  scene.add(ceiling);

  // Position camera at the maximum back position with slight elevation for better view
  camera.position.set(0, 1, -roomSize/2 + 0.2);
  camera.lookAt(0, 0, roomSize/2);

  // Variables for door interaction
  let doorOpened = false;
  let doorRotation = 0;
  let isAnimating = false;

  // Raycaster for door interaction
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  // Handle mouse clicks for door interaction with smooth animation
  window.addEventListener('click', (event) => {
    if (!challengeSolved || isAnimating || zoomingAnimation) return;

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(door);
    
    if (intersects.length > 0) {
      isAnimating = true;
      // Open door and then start zoom animation
      const openDoor = () => {
        if (doorRotation < Math.PI / 2) {
          const step = 0.08;
          doorRotation += step;
          door.rotation.y = doorRotation;
          if (doorRotation < Math.PI / 2) {
            requestAnimationFrame(openDoor);
          } else {
            door.rotation.y = Math.PI / 2;
            isAnimating = false;
            doorOpened = true;
            // Start zoom animation immediately after door is open
            startZoomAnimation();
          }
        } else {
          isAnimating = false;
        }
      };
      openDoor();
    }
  });

  // Function to start zoom animation
  function startZoomAnimation() {
    if (!doorOpened || zoomingAnimation) return;
    
    zoomingAnimation = true;
    
    // Calculate target position (just inside the doorway)
    const targetPosition = new THREE.Vector3(0, 0, roomSize/2 - 1);
    const startPosition = camera.position.clone();
    const startLookAt = new THREE.Vector3(0, 0, roomSize/2);
    
    // Animation duration in milliseconds
    const duration = 2000;
    const startTime = Date.now();
    
    function animateZoom() {
      const elapsedTime = Date.now() - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      
      // Use easing function for smooth animation
      const easeProgress = easeInOutQuad(progress);
      
      // Interpolate camera position
      camera.position.lerpVectors(startPosition, targetPosition, easeProgress);
      
      // Gradually lower camera height during zoom
      if (startPosition.y > 0) {
        camera.position.y = startPosition.y * (1 - easeProgress);
      }
      
      if (progress < 1) {
        requestAnimationFrame(animateZoom);
      } else {
        // Animation complete, transition to room three
        window.location.href = 'room3.html';
      }
      
      // Ensure camera is always looking at the door
      camera.lookAt(startLookAt);
    }
    
    animateZoom();
  }
  
  // Easing function for smooth animation
  function easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  // Function to show room three popup
  function showRoomThreePopup() {
    if (showingRoomTwoPopup) return;
    showingRoomTwoPopup = true;
    
    // Create popup container
    const popupContainer = document.createElement('div');
    popupContainer.id = 'room-three-popup';
    popupContainer.style.position = 'fixed';
    popupContainer.style.top = '50%';
    popupContainer.style.left = '50%';
    popupContainer.style.transform = 'translate(-50%, -50%) scale(0.9)';
    popupContainer.style.backgroundColor = 'rgba(0, 10, 30, 0.9)';
    popupContainer.style.border = '2px solid #00ffff';
    popupContainer.style.borderRadius = '10px';
    popupContainer.style.padding = '30px';
    popupContainer.style.boxShadow = '0 0 20px rgba(0, 255, 255, 0.5)';
    popupContainer.style.color = '#ffffff';
    popupContainer.style.textAlign = 'center';
    popupContainer.style.zIndex = '1000';
    popupContainer.style.maxWidth = '400px';
    popupContainer.style.opacity = '0';
    popupContainer.style.transition = 'all 0.5s ease-in-out';
    
    // Add content to popup
    const popupTitle = document.createElement('h2');
    popupTitle.textContent = 'Room Two Complete!';
    popupTitle.style.color = '#00ffff';
    popupTitle.style.marginBottom = '20px';
    popupContainer.appendChild(popupTitle);
    
    const popupText = document.createElement('p');
    popupText.textContent = 'You have successfully escaped the second room. Are you ready to enter Room Three?';
    popupText.style.marginBottom = '30px';
    popupText.style.lineHeight = '1.5';
    popupContainer.appendChild(popupText);
    
    // Add enter button
    const enterButton = document.createElement('button');
    enterButton.textContent = 'Enter Room Three';
    enterButton.style.backgroundColor = '#00ffff';
    enterButton.style.color = '#001a33';
    enterButton.style.border = 'none';
    enterButton.style.padding = '12px 24px';
    enterButton.style.borderRadius = '5px';
    enterButton.style.fontSize = '16px';
    enterButton.style.fontWeight = 'bold';
    enterButton.style.cursor = 'pointer';
    enterButton.style.transition = 'all 0.3s ease';
    enterButton.style.boxShadow = '0 0 10px rgba(0, 255, 255, 0.5)';
    
    enterButton.addEventListener('mouseover', () => {
      enterButton.style.backgroundColor = '#66ffff';
      enterButton.style.boxShadow = '0 0 15px rgba(0, 255, 255, 0.8)';
    });
    
    enterButton.addEventListener('mouseout', () => {
      enterButton.style.backgroundColor = '#00ffff';
      enterButton.style.boxShadow = '0 0 10px rgba(0, 255, 255, 0.5)';
    });
    
    enterButton.addEventListener('click', () => {
      // Fade out the popup
      popupContainer.style.opacity = '0';
      popupContainer.style.transform = 'translate(-50%, -50%) scale(0.9)';
      
      setTimeout(() => {
        // Remove the popup
        document.body.removeChild(popupContainer);
        
        // Only set challengeSolved
        challengeSolved = true;
      }, 500);
    });
    
    // Add enter button to popup container
    popupContainer.appendChild(enterButton);
    
    // Add to document
    document.body.appendChild(popupContainer);
    
    // Trigger animation with scale and fade
    setTimeout(() => {
      popupContainer.style.opacity = '1';
      popupContainer.style.transform = 'translate(-50%, -50%) scale(1)';
    }, 100);
  }

  // Add glowing lines to walls
  const addGlowingLine = (x, y, z, width, height, isVertical = false) => {
    const lineGeometry = new THREE.BoxGeometry(
      isVertical ? 0.02 : width,
      height,
      isVertical ? width : 0.02
    );
    const lineMaterial = new THREE.MeshPhongMaterial({
      color: 0x00ffff,
      emissive: 0x00ffff,
      emissiveIntensity: 1,
      transparent: true,
      opacity: 0.8
    });
    const line = new THREE.Mesh(lineGeometry, lineMaterial);
    line.position.set(x, y, z);
    scene.add(line);
  };

  // Add horizontal lines to side walls
  // Left wall - horizontal lines
  for (let y = -3; y <= 3; y += 1) {
    
      // Make the line span across the wall
      const leftWallLine = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.05, roomSize),
        new THREE.MeshPhongMaterial({
          color: 0x00ffff,
          emissive: 0x00ffff,
          emissiveIntensity: 1,
          transparent: true,
          opacity: 0.8
        })
      );
      leftWallLine.position.set(-roomSize/2 + 0.1, y, 0);
      scene.add(leftWallLine);
    }
  
  
  // Right wall - horizontal lines
  for (let y = -3; y <= 3; y += 1) {
    const rightWallLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.05, roomSize),
      new THREE.MeshPhongMaterial({
        color: 0x00ffff,
        emissive: 0x00ffff,
        emissiveIntensity: 1,
        transparent: true,
        opacity: 0.8
      })
    );
    rightWallLine.position.set(roomSize/2 - 0.1, y, 0);
    scene.add(rightWallLine);
  }
  
  // Back wall - horizontal lines
  for (let y = -3; y <= 3; y += 1) {
    const backWallLine = new THREE.Mesh(
      new THREE.BoxGeometry(roomSize, 0.05, 0.1),
      new THREE.MeshPhongMaterial({
        color: 0x00ffff,
        emissive: 0x00ffff,
        emissiveIntensity: 1,
        transparent: true,
        opacity: 0.8
      })
    );
    backWallLine.position.set(0, y, -roomSize/2 + 0.1);
    scene.add(backWallLine);
  }
  
  // Floor lines - completely flat grid pattern
  // Create a grid material for the floor
  const gridMaterial = new THREE.MeshPhongMaterial({
    color: 0x00ffff,
    emissive: 0x00ffff,
    emissiveIntensity: 0.8,
    transparent: true,
    opacity: 0.5
  });
  
  // Horizontal grid lines (along x-axis)
  for (let z = -roomSize/2 + 1; z < roomSize/2; z += 1) {
    const horizontalLine = new THREE.Mesh(
      new THREE.BoxGeometry(roomSize - 1, 0.01, 0.05),
      gridMaterial
    );
    horizontalLine.position.set(0, -roomSize/2 + 0.01, z);
    scene.add(horizontalLine);
  }
  
  // Vertical grid lines (along z-axis)
  for (let x = -roomSize/2 + 1; x < roomSize/2; x += 1) {
    const verticalLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.01, roomSize - 1),
      gridMaterial
    );
    verticalLine.position.set(x, -roomSize/2 + 0.01, 0);
    scene.add(verticalLine);
  }

  // Add particle system for ambient effects
  const particleCount = 1000;
  const particles = new THREE.Group();
  
  // Create square geometry for particles instead of spheres
  const particleGeometry = new THREE.BoxGeometry(0.04, 0.04, 0.04);
  const particleMaterial = new THREE.MeshPhongMaterial({
    color: 0xff0000, // Red color
    emissive: 0xff0000, // Red emissive
    emissiveIntensity: 1,
    transparent: true,
    opacity: 0.5
  });

  for (let i = 0; i < particleCount; i++) {
    const particle = new THREE.Mesh(particleGeometry, particleMaterial);
    particle.position.set(
      (Math.random() - 0.5) * roomSize,
      (Math.random() - 0.5) * roomSize,
      (Math.random() - 0.5) * roomSize
    );
    particle.userData = {
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.01,
        (Math.random() - 0.5) * 0.01,
        (Math.random() - 0.5) * 0.01
      )
    };
    particles.add(particle);
  }
  scene.add(particles);

  // Add holographic display effect near the door
  const holoDisplay = new THREE.Group();
  
  // Create holographic circle base
  const holoBaseGeometry = new THREE.CircleGeometry(0.5, 32);
  const holoBaseMaterial = new THREE.MeshPhongMaterial({
    color: 0x00ffff,
    emissive: 0x00ffff,
    emissiveIntensity: 0.5,
    transparent: true,
    opacity: 0.3,
    side: THREE.DoubleSide
  });
  
  const holoBase = new THREE.Mesh(holoBaseGeometry, holoBaseMaterial);
  holoBase.rotation.x = -Math.PI / 2;
  holoBase.position.set(1.5, -1, roomSize/2 - 1);
  holoDisplay.add(holoBase);

  // Add animated rings
  const ringCount = 3;
  for (let i = 0; i < ringCount; i++) {
    const ringGeometry = new THREE.TorusGeometry(0.3 + i * 0.1, 0.02, 16, 50);
    const ring = new THREE.Mesh(ringGeometry, holoBaseMaterial.clone());
    ring.position.copy(holoBase.position);
    ring.position.y += 0.1;
    holoDisplay.add(ring);
  }
  scene.add(holoDisplay);

  // Add interactive hover effects for the door
  const doorHoverEffect = () => {
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    window.addEventListener('mousemove', (event) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObject(door);

      if (intersects.length > 0 && challengeSolved) {
        document.body.style.cursor = 'pointer';
        door.material.emissiveIntensity = 0.5;
      } else {
        document.body.style.cursor = 'default';
        door.material.emissiveIntensity = 0.3;
      }
    });
  };
  doorHoverEffect();

  // Update the animation loop with new effects
  let time = 0;
  const animate = () => {
    requestAnimationFrame(animate);

    time += 0.02;
    
    // Pulse the lights
    blueLight.intensity = 1 + Math.sin(time) * 0.2;
    purpleLight.intensity = 1 + Math.cos(time) * 0.2;

    // Animate ceiling circles
    ceiling.children.forEach((child, index) => {
      if (index > 0) {
        child.rotation.z = time * (index * 0.2);
      }
    });

    // Animate particles
    particles.children.forEach(particle => {
      particle.position.add(particle.userData.velocity);
      
      // Bounce particles off room boundaries
      ['x', 'y', 'z'].forEach(axis => {
        if (Math.abs(particle.position[axis]) > roomSize/2) {
          particle.userData.velocity[axis] *= -1;
        }
      });
      
      particle.material.opacity = 0.3 + Math.sin(time + particle.position.x) * 0.2;
    });

    // Animate holographic display
    holoDisplay.children.forEach((ring, index) => {
      if (index > 0) { // Skip the base
        ring.rotation.z = time * (0.5 + index * 0.2);
        ring.rotation.x = Math.sin(time * 0.5) * 0.2;
        ring.rotation.y = Math.cos(time * 0.5) * 0.2;
      }
    });

    renderer.render(scene, camera);
  };
  animate();

  // Update instructions
  const instructions = document.createElement('div');
  instructions.style.position = 'fixed';
  instructions.style.bottom = '20px';
  instructions.style.left = '20px';
  instructions.style.color = '#fff';
  instructions.style.backgroundColor = 'rgba(0,0,0,0.7)';
  instructions.style.padding = '10px';
  instructions.style.borderRadius = '5px';
  instructions.innerHTML = 'Solve the puzzle to unlock the door<br>Click on the door to open it after solving the puzzle';
  document.body.appendChild(instructions);

  // Handle window resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Add code execution functionality
  function runCode() {
    const artifacts = ["Phoenix", "Dragon", "Griffin", "Sphinx"];
    const years = ["2023", "1999", "1987", "1975"];
    const symbols = ["!", "@", "#", "$"];
    
    const randomArtifact = artifacts[Math.floor(Math.random() * artifacts.length)];
    const randomYear = years[Math.floor(Math.random() * years.length)];
    const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
    
    const password = randomArtifact + randomYear + randomSymbol;
    
    const output = document.getElementById("output");
    output.style.display = "block";
    output.innerHTML = "Artifact Password: " + password;
  }

      // Initialize timer display
      function initializeTimerDisplay() {
        const minutesTensEl = document.querySelector('.minutes-tens');
        const minutesOnesEl = document.querySelector('.minutes-ones');
        const secondsTensEl = document.querySelector('.seconds-tens');
        const secondsOnesEl = document.querySelector('.seconds-ones');
        
        // Set initial display to 1:30 (90 seconds)
        const initialMinutes = Math.floor(90 / 60);
        const initialSeconds = 90 % 60;
        
        const minutesTens = Math.floor(initialMinutes / 10);
        const minutesOnes = initialMinutes % 10;
        const secondsTens = Math.floor(initialSeconds / 10);
        const secondsOnes = initialSeconds % 10;
        
        minutesTensEl.querySelector('.top').textContent = minutesTens;
        minutesTensEl.querySelector('.bottom').textContent = minutesTens;
        minutesOnesEl.querySelector('.top').textContent = minutesOnes;
        minutesOnesEl.querySelector('.bottom').textContent = minutesOnes;
        secondsTensEl.querySelector('.top').textContent = secondsTens;
        secondsTensEl.querySelector('.bottom').textContent = secondsTens;
        secondsOnesEl.querySelector('.top').textContent = secondsOnes;
        secondsOnesEl.querySelector('.bottom').textContent = secondsOnes;
      }
      
      // Add timer functionality
    function startTimer() {
      let totalSeconds = 1.5 * 60; // 1 minute 30 seconds
      
      const minutesTensEl = document.querySelector('.minutes-tens');
    const minutesOnesEl = document.querySelector('.minutes-ones');
    const secondsTensEl = document.querySelector('.seconds-tens');
    const secondsOnesEl = document.querySelector('.seconds-ones');
    
    const timerInterval = setInterval(() => {
      totalSeconds--;
      
      if (totalSeconds < 0) {
        clearInterval(timerInterval);
        // Show game over screen when time runs out
        gameOver();
        return;
      }
      
              // Add warning effect when time is running low (less than 1 minute)
        if (totalSeconds <= 60) {
          document.getElementById('timer-container').style.borderColor = '#ff0066';
          document.getElementById('timer-container').style.color = '#ff0066';
          
          // Add warning class to all flip cards for red numbers
          document.querySelectorAll('.flip-card').forEach(card => {
            card.classList.add('warning');
          });
          
          // Flash effect for last 10 seconds
          if (totalSeconds <= 10) {
            document.getElementById('timer-container').style.animation = 'flash 0.5s infinite alternate';
          }
        } else {
          // Remove warning class when time is above 1 minute
          document.querySelectorAll('.flip-card').forEach(card => {
            card.classList.remove('warning');
          });
        }
      
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      
      const minutesTens = Math.floor(minutes / 10);
      const minutesOnes = minutes % 10;
      const secondsTens = Math.floor(seconds / 10);
      const secondsOnes = seconds % 10;
      
      // Update minutes tens
      if (parseInt(minutesTensEl.querySelector('.top').textContent) !== minutesTens) {
        updateFlipCard(minutesTensEl, minutesTens);
      }
      
      // Update minutes ones
      if (parseInt(minutesOnesEl.querySelector('.top').textContent) !== minutesOnes) {
        updateFlipCard(minutesOnesEl, minutesOnes);
      }
      
      // Update seconds tens
      if (parseInt(secondsTensEl.querySelector('.top').textContent) !== secondsTens) {
        updateFlipCard(secondsTensEl, secondsTens);
      }
      
      // Update seconds ones
      if (parseInt(secondsOnesEl.querySelector('.top').textContent) !== secondsOnes) {
        updateFlipCard(secondsOnesEl, secondsOnes);
      }
    }, 1000);
    
      function updateFlipCard(cardEl, newValue) {
        // Set the current top value
        const topEl = cardEl.querySelector('.top');
        const bottomEl = cardEl.querySelector('.bottom');
        
        // Add flipping class
        cardEl.classList.add('flipping');
        
        // After animation completes (use the longer animation duration)
        setTimeout(() => {
          topEl.textContent = newValue;
          bottomEl.textContent = newValue;
          cardEl.classList.remove('flipping');
        }, 600); // Match the flipBottom animation duration
      }
  }
  
  // Function to handle game over
  function gameOver() {
    // Hide the challenge container
    document.getElementById('container').style.display = 'none';
    
    // Show the game over screen with animation
    const gameOverContainer = document.getElementById('game-over-container');
    gameOverContainer.classList.add('active');
    
    // Add sound effect for game over (optional)
    const gameOverSound = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-retro-arcade-game-over-470.mp3');
    gameOverSound.volume = 0.5;
    gameOverSound.play().catch(e => console.log('Audio play failed:', e));
    
    // Disable door interaction
    challengeSolved = false;
  }
  
  // Function to go to home page
  function goToHomePage() {
    window.location.href = 'index.html'; // Change this to your actual home page URL
  }
  
  // Add flash animation for timer
  const style = document.createElement('style');
  style.textContent = `
    @keyframes flash {
      0% { box-shadow: 0 0 20px rgba(255,0,102,0.5); }
      100% { box-shadow: 0 0 40px rgba(255,0,102,0.8); }
    }
  `;
  document.head.appendChild(style);
  
      // Start the timer when the page loads
    window.addEventListener('load', () => {
      // Initialize the timer display first
      initializeTimerDisplay();
      startTimer();
    });

  // Challenge: Sequence Puzzle
  function checkPassword() {
    const input = document.getElementById("passwordInput").value.trim();
    const message = document.getElementById("passwordMessage");
    const container = document.getElementById("container");
    
    // The sequence is 3, 7, 15, 31, 63 (each number is 2n+1)
    const correctAnswer = "63";
    
    if (input === correctAnswer) {
      message.textContent = "Success! You've solved the sequence puzzle.";
      message.className = "message success";
      message.style.color = '#00ff00';
      message.style.backgroundColor = 'rgba(0, 255, 0, 0.1)';
      message.style.padding = '10px';
      message.style.borderRadius = '5px';
      message.style.border = '1px solid #00ff00';
      message.style.marginTop = '10px';

      // Hide the challenge box with fade out effect
      container.style.opacity = '0';
      setTimeout(() => {
        container.style.display = 'none';
        // Show room three popup after challenge is solved
        showRoomThreePopup();
      }, 500);

      // Allow door interaction
      challengeSolved = true;
    } else {
      message.textContent = "Incorrect answer. Try again.";
      message.className = "message error";
      message.style.color = '#ff0000';
      message.style.backgroundColor = 'rgba(255, 0, 0, 0.1)';
      message.style.padding = '10px';
      message.style.borderRadius = '5px';
      message.style.border = '1px solid #ff0000';
      message.style.marginTop = '10px';
      message.style.animation = 'shake 0.5s';

      // Add shake animation
      const style = document.createElement('style');
      style.textContent = `
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }
      `;
      document.head.appendChild(style);
    }
  }

  // Add enter key support for input
  const input = document.getElementById('passwordInput');
  if (input) {
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        checkPassword();
      }
    });
  }