/**
 * Solar System 3D Scene Manager
 * Handles Three.js scene creation, planet rendering, and animations
 */

class SolarSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.planets = new Map(); // Store planet meshes
        this.moons = new Map(); // Store moon meshes for current planet
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.selectedPlanet = null;
        this.selectedMoon = null;
        this.animationId = null;
        this.viewMode = 'solar_system'; // 'solar_system', 'planet_exploration', 'moon_focus'
        this.currentPlanet = null; // Currently explored planet
        
        // Initialize the scene
        this.init();
        this.createLighting();
        this.createPlanets();
        this.setupEventListeners();
        this.animate();
    }

    init() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = this.createStarField();

        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            75, // Field of view
            window.innerWidth / window.innerHeight, // Aspect ratio
            0.1, // Near clipping plane
            10000 // Far clipping plane
        );
        this.camera.position.set(0, 50, 100);

        // Create renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // Create orbital controls
        this.controls = new THREE.OrbitControls(this.camera, this.canvas);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 5;
        this.controls.maxDistance = 1000;
        this.controls.enablePan = true;
        this.controls.enableZoom = true;
        this.controls.enableRotate = true;

        console.log('✅ Three.js scene initialized successfully');
    }

    createStarField() {
        // Create a star field background
        const starGeometry = new THREE.BufferGeometry();
        const starCount = 2000;
        const positions = new Float32Array(starCount * 3);

        for (let i = 0; i < starCount * 3; i += 3) {
            // Random positions in a large sphere
            positions[i] = (Math.random() - 0.5) * 2000;     // x
            positions[i + 1] = (Math.random() - 0.5) * 2000; // y
            positions[i + 2] = (Math.random() - 0.5) * 2000; // z
        }

        starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const starMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 1,
            transparent: true,
            opacity: 0.8
        });

        const stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(stars);

        // Create a dark space background color
        return new THREE.Color(0x000511);
    }

    createLighting() {
        // Sun light (point light from the center) - much brighter
        const sunLight = new THREE.PointLight(0xffffff, 3, 2000);
        sunLight.position.set(0, 0, 0);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.width = 2048;
        sunLight.shadow.mapSize.height = 2048;
        this.scene.add(sunLight);

        // Much brighter ambient light so planets are always visible
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);

        // Add a secondary light to illuminate the dark sides of planets
        const fillLight = new THREE.DirectionalLight(0x4488ff, 0.3);
        fillLight.position.set(100, 100, 100);
        this.scene.add(fillLight);

        // Add another fill light from the opposite side
        const backLight = new THREE.DirectionalLight(0xff8844, 0.2);
        backLight.position.set(-100, -100, -100);
        this.scene.add(backLight);

        console.log('✅ Enhanced lighting system created');
    }

    createPlanets() {
        Object.entries(PLANET_DATA).forEach(([key, planetData]) => {
            const planet = this.createPlanet(key, planetData);
            this.planets.set(key, planet);
            this.scene.add(planet.group);
        });

        console.log(`✅ Created ${this.planets.size} celestial bodies`);
    }


    createPlanet(key, planetData) {
        const group = new THREE.Group();
        
        // Get visual properties
        const radius = getVisualRadius(key);
        const distance = getVisualDistance(key);

        // Create planet geometry
        const geometry = new THREE.SphereGeometry(radius, 32, 32);
        
        // Create material based on planet type
        let material;
        if (key === 'sun') {
            // Special glowing material for the sun
            material = new THREE.MeshBasicMaterial({
                color: planetData.color,
                emissive: planetData.color,
                emissiveIntensity: 0.4
            });
        } else {
            // Enhanced material for planets - much more visible
            material = new THREE.MeshPhongMaterial({
                color: planetData.color,
                emissive: new THREE.Color(planetData.color).multiplyScalar(0.1), // Slight self-glow
                emissiveIntensity: 0.2,
                shininess: 30,
                specular: 0x111111
            });
        }

        // Create mesh
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { planetKey: key, planetData };

        // Position planet at correct distance
        mesh.position.x = distance;
        
        // Add to group
        group.add(mesh);

        // Create orbital path visualization
        if (key !== 'sun') {
            const orbitGeometry = new THREE.RingGeometry(distance - 0.1, distance + 0.1, 64);
            const orbitMaterial = new THREE.MeshBasicMaterial({
                color: 0x444444,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.2
            });
            const orbitRing = new THREE.Mesh(orbitGeometry, orbitMaterial);
            orbitRing.rotation.x = Math.PI / 2; // Make it horizontal
            this.scene.add(orbitRing); // Add directly to scene, not to planet group
        }

        // Create Saturn's rings
        if (key === 'saturn') {
            const ringInnerRadius = radius * 1.2;
            const ringOuterRadius = radius * 2.2;
            const ringGeometry = new THREE.RingGeometry(ringInnerRadius, ringOuterRadius, 32);
            const ringMaterial = new THREE.MeshLambertMaterial({
                color: 0xC4A484,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.7
            });
            const rings = new THREE.Mesh(ringGeometry, ringMaterial);
            rings.rotation.x = Math.PI / 2;
            group.add(rings);
        }

        return {
            group,
            mesh,
            planetData,
            angle: Math.random() * Math.PI * 2, // Random starting position
            orbitSpeed: planetData.orbitSpeed,
            rotationSpeed: planetData.rotationSpeed
        };
    }

    setupEventListeners() {
        // Handle window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Handle mouse clicks for planet selection
        this.canvas.addEventListener('click', (event) => {
            this.handlePlanetClick(event);
        });

        // Handle mouse move for hover effects
        this.canvas.addEventListener('mousemove', (event) => {
            this.handleMouseMove(event);
        });

        console.log('✅ Event listeners set up');
    }

    handlePlanetClick(event) {
        // Calculate mouse position in normalized device coordinates
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        // Update raycaster
        this.raycaster.setFromCamera(this.mouse, this.camera);

        if (this.viewMode === 'solar_system') {
            // Handle planet clicks in solar system view
            const planetMeshes = Array.from(this.planets.values()).map(planet => planet.mesh);
            const intersects = this.raycaster.intersectObjects(planetMeshes);

            if (intersects.length > 0) {
                const clickedPlanet = intersects[0].object;
                const planetKey = clickedPlanet.userData.planetKey;
                const planetData = clickedPlanet.userData.planetData;

                console.log(`🪐 Clicked on ${planetData.name}`);
                
                // Update selected planet
                this.selectedPlanet = planetKey;
                
                // Trigger UI update
                if (window.UI) {
                    window.UI.showPlanetInfo(planetKey, planetData);
                }

                // Smooth camera transition to planet
                this.focusOnPlanet(planetKey);
            }
        } else if (this.viewMode === 'planet_exploration') {
            // Handle moon clicks in planet exploration view
            const moonMeshes = Array.from(this.moons.values()).map(moon => moon.mesh);
            const intersects = this.raycaster.intersectObjects(moonMeshes);

            if (intersects.length > 0) {
                const clickedMoon = intersects[0].object;
                const moonKey = clickedMoon.userData.moonKey;
                const moonData = clickedMoon.userData.moonData;
                const planetKey = clickedMoon.userData.planetKey;

                console.log(`🌙 Clicked on ${moonData.name}`);
                
                // Update selected moon
                this.selectedMoon = moonKey;
                
                // Trigger UI update for moon
                if (window.UI) {
                    window.UI.showMoonInfo(planetKey, moonData);
                }

                // Focus camera on moon
                this.focusOnMoon(moonKey);
            }
        }
    }

    handleMouseMove(event) {
        // Calculate mouse position for hover effects
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        // Update raycaster
        this.raycaster.setFromCamera(this.mouse, this.camera);

        if (this.viewMode === 'solar_system') {
            // Handle planet hover effects in solar system view
            const planetMeshes = Array.from(this.planets.values()).map(planet => planet.mesh);
            const intersects = this.raycaster.intersectObjects(planetMeshes);

            // Reset all planet materials to their base emissive color
            planetMeshes.forEach(mesh => {
                if (mesh.userData.planetKey === 'sun') return; // Skip sun
                const planetData = mesh.userData.planetData;
                mesh.material.emissive.copy(new THREE.Color(planetData.color).multiplyScalar(0.1));
                mesh.material.emissiveIntensity = 0.2;
            });

            // Highlight hovered planet with a bright glow
            if (intersects.length > 0) {
                const hoveredPlanet = intersects[0].object;
                if (hoveredPlanet.userData.planetKey !== 'sun') {
                    const planetData = hoveredPlanet.userData.planetData;
                    hoveredPlanet.material.emissive.copy(new THREE.Color(planetData.color).multiplyScalar(0.3));
                    hoveredPlanet.material.emissiveIntensity = 0.4;
                }
                this.canvas.style.cursor = 'pointer';
            } else {
                this.canvas.style.cursor = 'default';
            }
        } else if (this.viewMode === 'planet_exploration') {
            // Handle moon hover effects in planet exploration view
            const moonMeshes = Array.from(this.moons.values()).map(moon => moon.mesh);
            const planetMeshes = this.currentPlanet ? [this.planets.get(this.currentPlanet).mesh] : [];
            const allMeshes = [...moonMeshes, ...planetMeshes];
            
            const intersects = this.raycaster.intersectObjects(allMeshes);

            // Reset all moon materials to their base emissive color
            moonMeshes.forEach(mesh => {
                const moonData = mesh.userData.moonData;
                mesh.material.emissive.copy(new THREE.Color(moonData.color).multiplyScalar(0.12));
                mesh.material.emissiveIntensity = 0.18;
            });

            // Highlight hovered moon with a bright glow
            if (intersects.length > 0) {
                const hoveredObject = intersects[0].object;
                if (hoveredObject.userData.moonData) {
                    // It's a moon
                    const moonData = hoveredObject.userData.moonData;
                    hoveredObject.material.emissive.copy(new THREE.Color(moonData.color).multiplyScalar(0.3));
                    hoveredObject.material.emissiveIntensity = 0.4;
                }
                this.canvas.style.cursor = 'pointer';
            } else {
                this.canvas.style.cursor = 'default';
            }
        }
    }

    focusOnPlanet(planetKey) {
        const planet = this.planets.get(planetKey);
        if (!planet) return;

        const planetPosition = planet.mesh.position.clone();
        const planetRadius = getVisualRadius(planetKey);
        
        // Calculate optimal camera position
        const distance = planetRadius * 5; // 5x the planet radius
        const cameraTarget = planetPosition.clone();
        const cameraPosition = planetPosition.clone();
        cameraPosition.z += distance;

        // Smooth transition using controls
        this.controls.target.copy(cameraTarget);
        this.camera.position.copy(cameraPosition);
        this.controls.update();
    }

    focusOnMoon(moonKey) {
        const moon = this.moons.get(moonKey);
        if (!moon) return;

        const moonPosition = moon.mesh.position.clone();
        const moonRadius = moon.mesh.geometry.parameters.radius;
        
        // Calculate optimal camera position for moon
        const distance = Math.max(moonRadius * 8, 2); // Closer view for moons
        const cameraTarget = moonPosition.clone();
        const cameraPosition = moonPosition.clone();
        cameraPosition.x += distance;
        cameraPosition.y += distance * 0.5;

        // Smooth transition using controls
        this.controls.target.copy(cameraTarget);
        this.camera.position.copy(cameraPosition);
        this.controls.update();
    }

    resetView() {
        // Return to overview of entire solar system
        this.camera.position.set(0, 50, 100);
        this.controls.target.set(0, 0, 0);
        this.controls.update();
        
        // Hide planet info panel
        if (window.UI) {
            window.UI.hidePlanetInfo();
        }
        
        this.selectedPlanet = null;
    }

    // Enter planet exploration mode
    explorePlanet(planetKey) {
        console.log(`🚀 Exploring ${planetKey}...`);
        
        this.viewMode = 'planet_exploration';
        this.currentPlanet = planetKey;
        
        // Hide all planets except the current one
        this.planets.forEach((planet, key) => {
            if (key !== planetKey) {
                planet.group.visible = false;
            }
        });
        
        // Create moons for this planet
        this.createMoonsForPlanet(planetKey);
        
        // Position camera to focus on the planet and its moons
        const planet = this.planets.get(planetKey);
        if (planet) {
            // Position the planet at the center
            planet.group.position.set(0, 0, 0);
            
            // Set camera to view the planet and moon system
            const planetRadius = getVisualRadius(planetKey);
            const cameraDistance = Math.max(planetRadius * 8, 15);
            
            this.camera.position.set(cameraDistance, cameraDistance * 0.5, cameraDistance);
            this.controls.target.set(0, 0, 0);
            this.controls.update();
        }
        
        console.log(`✅ Now exploring ${PLANET_DATA[planetKey].name}`);
    }

    // Create moons for a specific planet
    createMoonsForPlanet(planetKey) {
        // Clear existing moons and their orbit rings
        this.moons.forEach((moon) => {
            this.scene.remove(moon.group);
            if (moon.orbitRing) {
                this.scene.remove(moon.orbitRing);
            }
        });
        this.moons.clear();
        
        const moonData = getPlanetMoons(planetKey);
        const planetRadius = getVisualRadius(planetKey);
        
        moonData.forEach((moonInfo, index) => {
            const moon = this.createMoon(planetKey, moonInfo, index);
            this.moons.set(`${planetKey}_${moonInfo.name}`, moon);
            this.scene.add(moon.group);
        });
        
        console.log(`✅ Created ${moonData.length} moons for ${PLANET_DATA[planetKey].name}`);
    }

    // Create a single moon
    createMoon(planetKey, moonInfo, index) {
        const group = new THREE.Group();
        
        // Enhanced moon size for better visibility - ensure moons are large enough to see and click
        const planetRadius = getVisualRadius(planetKey);
        const baseMoonRadius = Math.max(moonInfo.radius * 0.001, 0.15); // Increased minimum size
        const moonRadius = Math.max(baseMoonRadius, planetRadius * 0.1); // At least 10% of planet size
        
        // Better orbit distance calculation for visual appeal
        const baseOrbitDistance = (moonInfo.distance + 1.5) * planetRadius;
        const orbitDistance = Math.max(baseOrbitDistance, planetRadius * 2); // Ensure visible separation
        
        // Create moon geometry with higher detail for better appearance
        const geometry = new THREE.SphereGeometry(moonRadius, 24, 24);
        
        // Enhanced moon material with proper color and visibility
        const material = new THREE.MeshPhongMaterial({
            color: moonInfo.color,
            emissive: new THREE.Color(moonInfo.color).multiplyScalar(0.12), // Brighter glow for visibility
            emissiveIntensity: 0.18, // Higher intensity for better visibility
            shininess: 25,
            specular: 0x333333, // More shine for better definition
            transparent: false,
            opacity: 1.0
        });
        
        // Create mesh
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { 
            moonKey: `${planetKey}_${moonInfo.name}`,
            moonData: moonInfo,
            planetKey: planetKey
        };
        
        // Improved positioning - spread moons out evenly and add some variation
        const totalMoons = getPlanetMoons(planetKey).length;
        const angle = (index * Math.PI * 2) / totalMoons + (Math.random() * 0.2 - 0.1); // Add slight randomness
        
        // Position with slight Y variation for more natural look
        mesh.position.x = Math.cos(angle) * orbitDistance;
        mesh.position.z = Math.sin(angle) * orbitDistance;
        mesh.position.y = (Math.random() - 0.5) * planetRadius * 0.3; // Slight Y variation
        
        group.add(mesh);
        
        // Enhanced orbital path visualization
        const orbitGeometry = new THREE.RingGeometry(orbitDistance - 0.08, orbitDistance + 0.08, 48);
        const orbitMaterial = new THREE.MeshBasicMaterial({
            color: new THREE.Color(moonInfo.color).multiplyScalar(0.3), // Use moon's color for orbit
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.2 // Slightly more visible
        });
        const orbitRing = new THREE.Mesh(orbitGeometry, orbitMaterial);
        orbitRing.rotation.x = Math.PI / 2;
        this.scene.add(orbitRing); // Store reference for cleanup
        
        return {
            group,
            mesh,
            moonData: moonInfo,
            angle: angle,
            orbitSpeed: moonInfo.orbitSpeed,
            rotationSpeed: moonInfo.rotationSpeed,
            orbitDistance: orbitDistance,
            orbitRing: orbitRing // Store orbit ring for cleanup
        };
    }

    // Return to solar system view
    returnToSolarSystem() {
        console.log('🏠 Returning to Solar System view...');
        
        this.viewMode = 'solar_system';
        this.currentPlanet = null;
        this.selectedMoon = null;
        
        // Clear all moons and their orbit rings
        this.moons.forEach((moon) => {
            this.scene.remove(moon.group);
            if (moon.orbitRing) {
                this.scene.remove(moon.orbitRing);
            }
        });
        this.moons.clear();
        
        // Show all planets again and reset their positions
        Object.entries(PLANET_DATA).forEach(([key, planetData]) => {
            const planet = this.planets.get(key);
            if (planet) {
                planet.group.visible = true;
                // Reset planet position to its orbital position
                const distance = getVisualDistance(key);
                planet.mesh.position.x = Math.cos(planet.angle) * distance;
                planet.mesh.position.z = Math.sin(planet.angle) * distance;
                planet.mesh.position.y = 0;
            }
        });
        
        // Show orbital rings again
        this.scene.traverse((child) => {
            if (child.name === 'orbitRing') {
                child.visible = true;
            }
        });
        
        // Reset camera to solar system view
        this.camera.position.set(0, 50, 100);
        this.controls.target.set(0, 0, 0);
        this.controls.update();
        
        console.log('✅ Back in Solar System view');
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        // Update orbital controls
        this.controls.update();

        // Animate planets (only in solar system view)
        if (this.viewMode === 'solar_system') {
            this.planets.forEach((planet, key) => {
                if (key === 'sun') return; // Sun doesn't orbit

                // Update orbital position
                planet.angle += planet.orbitSpeed;
                const distance = getVisualDistance(key);
                planet.mesh.position.x = Math.cos(planet.angle) * distance;
                planet.mesh.position.z = Math.sin(planet.angle) * distance;

                // Update rotation
                planet.mesh.rotation.y += planet.rotationSpeed;
            });
        }

        // Animate moons (only in planet exploration view)
        if (this.viewMode === 'planet_exploration') {
            this.moons.forEach((moon, key) => {
                // Update orbital position around the planet
                moon.angle += moon.orbitSpeed;
                moon.mesh.position.x = Math.cos(moon.angle) * moon.orbitDistance;
                moon.mesh.position.z = Math.sin(moon.angle) * moon.orbitDistance;

                // Update rotation
                moon.mesh.rotation.y += moon.rotationSpeed;
            });

            // Keep the planet rotating
            if (this.currentPlanet && this.planets.has(this.currentPlanet)) {
                const planet = this.planets.get(this.currentPlanet);
                planet.mesh.rotation.y += planet.rotationSpeed;
            }
        }

        // Render the scene
        this.renderer.render(this.scene, this.camera);
    }

    // Public methods for external control
    zoomIn() {
        const currentDistance = this.camera.position.distanceTo(this.controls.target);
        const newDistance = Math.max(currentDistance * 0.8, this.controls.minDistance);
        
        const direction = this.camera.position.clone().sub(this.controls.target).normalize();
        this.camera.position.copy(this.controls.target).add(direction.multiplyScalar(newDistance));
        this.controls.update();
    }

    zoomOut() {
        const currentDistance = this.camera.position.distanceTo(this.controls.target);
        const newDistance = Math.min(currentDistance * 1.2, this.controls.maxDistance);
        
        const direction = this.camera.position.clone().sub(this.controls.target).normalize();
        this.camera.position.copy(this.controls.target).add(direction.multiplyScalar(newDistance));
        this.controls.update();
    }

    destroy() {
        // Clean up resources
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        
        this.planets.clear();
        this.scene.clear();
        this.renderer.dispose();
        
        console.log('🧹 Solar system cleaned up');
    }
}
