/**
 * User Interface Manager
 * Handles all UI interactions, panels, and user input
 */

class UIManager {
    constructor(solarSystem) {
        this.solarSystem = solarSystem;
        this.currentPlanetKey = null;
        this.currentMoonKey = null;
        this.elements = {
            loadingScreen: document.getElementById('loading-screen'),
            gameContainer: document.getElementById('game-container'),
            infoPanel: document.getElementById('info-panel'),
            searchPanel: document.getElementById('search-panel'),
            searchInput: document.getElementById('search-input'),
            searchResults: document.getElementById('search-results')
        };

        this.setupEventListeners();
        this.hideLoadingScreen();
    }

    setupEventListeners() {
        // Navigation controls
        document.getElementById('reset-view').addEventListener('click', () => {
            this.solarSystem.resetView();
        });

        document.getElementById('zoom-in').addEventListener('click', () => {
            this.solarSystem.zoomIn();
        });

        document.getElementById('zoom-out').addEventListener('click', () => {
            this.solarSystem.zoomOut();
        });

        // Search functionality
        document.getElementById('search-btn').addEventListener('click', () => {
            this.showSearchPanel();
        });

        document.getElementById('close-search').addEventListener('click', () => {
            this.hideSearchPanel();
        });

        // Info panel controls
        document.getElementById('close-info').addEventListener('click', () => {
            this.hidePlanetInfo();
        });

        // Explore planet button
        document.getElementById('explore-planet-btn').addEventListener('click', () => {
            this.handleExplorePlanet();
        });

        // Back button
        document.getElementById('back-btn').addEventListener('click', () => {
            this.handleBackNavigation();
        });

        // Breadcrumb navigation
        document.getElementById('breadcrumb-solar').addEventListener('click', () => {
            this.navigateToSolarSystem();
        });

        document.getElementById('breadcrumb-planet').addEventListener('click', () => {
            this.navigateToPlanet();
        });

        // Search input handling
        this.elements.searchInput.addEventListener('input', (e) => {
            this.handleSearchInput(e.target.value);
        });

        this.elements.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearchEnter();
            }
        });

        // Escape key to close panels
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideAllPanels();
            }
        });

        console.log('✅ UI event listeners set up');
    }

    hideLoadingScreen() {
        setTimeout(() => {
            this.elements.loadingScreen.style.opacity = '0';
            setTimeout(() => {
                this.elements.loadingScreen.style.display = 'none';
                this.elements.gameContainer.style.opacity = '1';
            }, 500);
        }, 2000); // Show loading for 2 seconds
    }

    showPlanetInfo(planetKey, planetData) {
        // Store current planet
        this.currentPlanetKey = planetKey;
        
        // Update planet name
        document.getElementById('planet-name').textContent = planetData.name;
        
        // Update explore button
        document.getElementById('explore-planet-name').textContent = planetData.name;

        // Update habitability score
        const scoreValue = planetData.habitability.score;
        const scoreFill = document.getElementById('hab-score-fill');
        const scoreText = document.getElementById('hab-score-text');
        
        scoreFill.style.width = `${(scoreValue / 10) * 100}%`;
        scoreText.textContent = `${scoreValue}/10`;

        // Color code the score
        if (scoreValue >= 8) {
            scoreFill.style.background = 'linear-gradient(90deg, #2ed573, #7bed9f)';
        } else if (scoreValue >= 5) {
            scoreFill.style.background = 'linear-gradient(90deg, #ffa502, #ff6348)';
        } else {
            scoreFill.style.background = 'linear-gradient(90deg, #ff4757, #c44569)';
        }

        // Update planet statistics
        document.getElementById('distance').textContent = 
            planetKey === 'sun' ? '0 AU' : `${planetData.distance} AU`;
        document.getElementById('diameter').textContent = 
            `${(planetData.radius * 2).toLocaleString()} km`;
        document.getElementById('temperature').textContent = 
            planetData.habitability.factors.temperature;
        document.getElementById('gravity').textContent = 
            planetData.habitability.factors.gravity || 'N/A';

        // Update survival factors
        this.updateSurvivalFactors(planetData.habitability);

        // Show/hide explore button based on whether planet has moons
        const exploreSection = document.querySelector('.explore-section');
        const moons = getPlanetMoons(planetKey);
        
        if (moons.length > 0) {
            // Planet has moons - show explore button
            exploreSection.style.display = 'block';
            console.log(`✅ ${planetData.name} has ${moons.length} moon(s) - showing explore button`);
        } else {
            // Planet has no moons - hide explore button
            exploreSection.style.display = 'none';
            console.log(`ℹ️ ${planetData.name} has no moons - hiding explore button`);
        }

        // Show the panel
        this.elements.infoPanel.classList.remove('hidden');
    }

    updateSurvivalFactors(habitability) {
        const factorsContainer = document.getElementById('survival-factors');
        factorsContainer.innerHTML = '';

        // Create factor items
        Object.entries(habitability.factors).forEach(([key, value]) => {
            const factorDiv = document.createElement('div');
            factorDiv.className = 'factor-item';
            
            // Determine factor quality based on keywords
            let quality = 'poor';
            const lowerValue = value.toLowerCase();
            if (lowerValue.includes('perfect') || lowerValue.includes('breathable') || 
                lowerValue.includes('abundant') || key === 'gravity' && lowerValue.includes('earth')) {
                quality = 'good';
            } else if (lowerValue.includes('manageable') || lowerValue.includes('possible') || 
                      lowerValue.includes('detected') || lowerValue.includes('moderate')) {
                quality = 'moderate';
            }
            
            factorDiv.classList.add(quality);

            // Choose appropriate icon
            let icon = '❓';
            switch (key) {
                case 'temperature': icon = '🌡️'; break;
                case 'atmosphere': icon = '🌬️'; break;
                case 'water': icon = '💧'; break;
                case 'gravity': icon = '⚖️'; break;
                case 'radiation': icon = '☢️'; break;
            }

            factorDiv.innerHTML = `
                <span class="factor-icon">${icon}</span>
                <div class="factor-text">
                    <span class="factor-label">${this.formatFactorLabel(key)}</span>
                    <span class="factor-description">${value}</span>
                </div>
            `;

            factorsContainer.appendChild(factorDiv);
        });

        // Add survival summary
        const summaryDiv = document.createElement('div');
        summaryDiv.className = 'factor-item';
        summaryDiv.classList.add(habitability.score >= 7 ? 'good' : habitability.score >= 4 ? 'moderate' : 'poor');
        summaryDiv.innerHTML = `
            <span class="factor-icon">🚀</span>
            <div class="factor-text">
                <span class="factor-label">Overall Survival</span>
                <span class="factor-description">${habitability.survival}</span>
            </div>
        `;
        factorsContainer.appendChild(summaryDiv);
    }

    formatFactorLabel(key) {
        const labels = {
            temperature: 'Temperature',
            atmosphere: 'Atmosphere',
            water: 'Water Availability',
            gravity: 'Gravity',
            radiation: 'Radiation Level'
        };
        return labels[key] || key.charAt(0).toUpperCase() + key.slice(1);
    }

    hidePlanetInfo() {
        this.elements.infoPanel.classList.add('hidden');
        // Reset explore button visibility (will be set correctly when next planet is shown)
        document.querySelector('.explore-section').style.display = 'block';
    }

    showSearchPanel() {
        this.elements.searchPanel.classList.remove('hidden');
        this.elements.searchInput.focus();
        
        // Update search panel based on current view mode
        if (this.solarSystem.viewMode === 'planet_exploration' && this.currentPlanetKey) {
            // In planet exploration mode - show moons
            this.showMoonSearch();
        } else {
            // In solar system mode - show planets
            this.handleSearchInput(''); // Show all planets initially
        }
    }

    hideSearchPanel() {
        this.elements.searchPanel.classList.add('hidden');
        this.elements.searchInput.value = '';
        this.elements.searchResults.innerHTML = '';
        
        // Reset search header and placeholder based on current mode
        if (this.solarSystem.viewMode === 'planet_exploration' && this.currentPlanetKey) {
            const planetData = PLANET_DATA[this.currentPlanetKey];
            document.querySelector('.search-header h3').textContent = `${planetData.name}'s Moons`;
            this.elements.searchInput.placeholder = 'Search moons...';
        } else {
            document.querySelector('.search-header h3').textContent = 'Find a Planet';
            this.elements.searchInput.placeholder = 'Type planet name...';
        }
    }

    showMoonSearch() {
        // Update search header for moon mode
        const planetData = PLANET_DATA[this.currentPlanetKey];
        document.querySelector('.search-header h3').textContent = `${planetData.name}'s Moons`;
        
        // Clear search input and show all moons
        this.elements.searchInput.value = '';
        this.elements.searchInput.placeholder = 'Search moons...';
        
        // Get moons for current planet
        const moons = getPlanetMoons(this.currentPlanetKey);
        
        if (moons.length === 0) {
            this.elements.searchResults.innerHTML = `
                <div style="padding: 1rem; text-align: center; color: #ccc;">
                    <p>🌑 ${planetData.name} has no moons</p>
                    <p style="font-size: 0.9rem; margin-top: 0.5rem;">Mercury and Venus are the only planets without natural satellites.</p>
                </div>
            `;
        } else {
            this.displayMoonResults(moons);
        }
    }

    displayMoonResults(moons) {
        this.elements.searchResults.innerHTML = '';

        moons.forEach((moonData) => {
            const resultDiv = document.createElement('div');
            resultDiv.className = 'search-result';
            
            // Get habitability color
            let habColor = '#ff4757'; // Poor
            if (moonData.habitability.score >= 7) habColor = '#2ed573'; // Good
            else if (moonData.habitability.score >= 4) habColor = '#ffa502'; // Moderate
            
            resultDiv.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong style="font-size: 1.1rem;">🌙 ${moonData.name}</strong>
                        <br>
                        <small style="color: #ccc;">
                            Habitability: <span style="color: ${habColor}; font-weight: bold;">${moonData.habitability.score}/10</span> • 
                            ${(moonData.radius * 2).toLocaleString()} km diameter
                        </small>
                        <br>
                        <small style="color: #aaa; font-style: italic;">
                            ${moonData.habitability.survival}
                        </small>
                    </div>
                    <div style="color: ${habColor}; font-size: 1.5rem;">
                        ${moonData.habitability.score >= 7 ? '🟢' : moonData.habitability.score >= 4 ? '🟡' : '🔴'}
                    </div>
                </div>
            `;

            resultDiv.addEventListener('click', () => {
                this.selectMoonFromSearch(moonData);
            });

            this.elements.searchResults.appendChild(resultDiv);
        });
    }

    selectMoonFromSearch(moonData) {
        // Hide search panel
        this.hideSearchPanel();
        
        // Show moon info
        this.showMoonInfo(this.currentPlanetKey, moonData);
        
        // Focus camera on the moon
        const moonKey = `${this.currentPlanetKey}_${moonData.name}`;
        this.solarSystem.focusOnMoon(moonKey);
        
        console.log(`🔍 Selected ${moonData.name} from moon search`);
        this.showSuccess(`Focusing on ${moonData.name}!`);
    }

    handleSearchInput(query) {
        if (this.solarSystem.viewMode === 'planet_exploration' && this.currentPlanetKey) {
            // In moon search mode
            this.handleMoonSearchInput(query);
        } else {
            // In planet search mode
            const results = query.trim() === '' ? 
                Object.entries(PLANET_DATA) : // Show all if empty
                searchPlanets(query).map(planet => [planet.key, planet]); // Search results

            this.displaySearchResults(results);
        }
    }

    handleMoonSearchInput(query) {
        const allMoons = getPlanetMoons(this.currentPlanetKey);
        
        if (query.trim() === '') {
            // Show all moons
            this.displayMoonResults(allMoons);
        } else {
            // Filter moons by name
            const filteredMoons = allMoons.filter(moon => 
                moon.name.toLowerCase().includes(query.toLowerCase())
            );
            this.displayMoonResults(filteredMoons);
        }
    }

    displaySearchResults(results) {
        this.elements.searchResults.innerHTML = '';

        if (results.length === 0) {
            this.elements.searchResults.innerHTML = '<p style="padding: 1rem; color: #ccc;">No planets found</p>';
            return;
        }

        results.forEach(([key, planetData]) => {
            const resultDiv = document.createElement('div');
            resultDiv.className = 'search-result';
            resultDiv.innerHTML = `
                <strong>${planetData.name}</strong>
                <br>
                <small>Habitability: ${planetData.habitability.score}/10 • ${planetData.type}</small>
            `;

            resultDiv.addEventListener('click', () => {
                this.selectPlanetFromSearch(key, planetData);
            });

            this.elements.searchResults.appendChild(resultDiv);
        });
    }

    selectPlanetFromSearch(planetKey, planetData) {
        // Hide search panel
        this.hideSearchPanel();
        
        // Focus on the selected planet
        this.solarSystem.focusOnPlanet(planetKey);
        
        // Show planet info
        this.showPlanetInfo(planetKey, planetData);
        
        console.log(`🔍 Selected ${planetData.name} from search`);
    }

    handleSearchEnter() {
        const query = this.elements.searchInput.value.trim();
        if (query === '') return;

        const results = searchPlanets(query);
        if (results.length > 0) {
            // Select the first result
            this.selectPlanetFromSearch(results[0].key, results[0]);
        }
    }

    hideAllPanels() {
        this.hidePlanetInfo();
        this.hideSearchPanel();
    }

    // Method to update loading text
    updateLoadingText(text) {
        const loadingText = document.getElementById('loading-text');
        if (loadingText) {
            loadingText.textContent = text;
        }
    }

    // Method to show error messages
    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(255, 71, 87, 0.9);
            color: white;
            padding: 1rem;
            border-radius: 8px;
            z-index: 1001;
            max-width: 300px;
        `;
        errorDiv.textContent = message;
        
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    // Method to show success messages
    showSuccess(message) {
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(46, 213, 115, 0.9);
            color: white;
            padding: 1rem;
            border-radius: 8px;
            z-index: 1001;
            max-width: 300px;
        `;
        successDiv.textContent = message;
        
        document.body.appendChild(successDiv);
        
        setTimeout(() => {
            successDiv.remove();
        }, 3000);
    }

    // Handle explore planet button click
    handleExplorePlanet() {
        if (!this.currentPlanetKey) {
            console.error('No planet selected for exploration');
            return;
        }

        console.log(`🚀 Starting exploration of ${this.currentPlanetKey}`);
        
        // Start planet exploration in 3D scene
        this.solarSystem.explorePlanet(this.currentPlanetKey);
        
        // Update breadcrumb navigation
        this.updateBreadcrumb('planet', this.currentPlanetKey);
        
        // Show back button
        document.getElementById('back-btn').classList.remove('hidden');
        
        // Hide planet info panel
        this.hidePlanetInfo();
        
        // Show success message
        const planetData = PLANET_DATA[this.currentPlanetKey];
        this.showSuccess(`Now exploring ${planetData.name}! Click on moons to learn about them.`);
    }

    // Handle back navigation
    handleBackNavigation() {
        if (this.solarSystem.viewMode === 'planet_exploration') {
            // Go back to solar system
            this.navigateToSolarSystem();
        } else if (this.solarSystem.viewMode === 'moon_focus') {
            // Go back to planet exploration
            this.navigateToPlanet();
        }
    }

    // Navigate to solar system view
    navigateToSolarSystem() {
        console.log('🏠 Navigating to Solar System');
        
        this.solarSystem.returnToSolarSystem();
        this.updateBreadcrumb('solar_system');
        
        // Hide back button
        document.getElementById('back-btn').classList.add('hidden');
        
        // Clear current selections
        this.currentPlanetKey = null;
        this.currentMoonKey = null;
        
        // Reset search placeholder
        this.elements.searchInput.placeholder = 'Type planet name...';
        
        this.showSuccess('Welcome back to the Solar System!');
    }

    // Navigate to planet view
    navigateToPlanet() {
        if (this.currentPlanetKey) {
            console.log(`🪐 Navigating to ${this.currentPlanetKey} exploration`);
            
            this.solarSystem.explorePlanet(this.currentPlanetKey);
            this.updateBreadcrumb('planet', this.currentPlanetKey);
            
            // Clear moon selection
            this.currentMoonKey = null;
            
            const planetData = PLANET_DATA[this.currentPlanetKey];
            this.showSuccess(`Back to exploring ${planetData.name}`);
        }
    }

    // Update breadcrumb navigation
    updateBreadcrumb(level, objectKey = null) {
        const solarCrumb = document.getElementById('breadcrumb-solar');
        const planetCrumb = document.getElementById('breadcrumb-planet');
        const moonCrumb = document.getElementById('breadcrumb-moon');
        const arrow1 = document.getElementById('breadcrumb-arrow1');
        const arrow2 = document.getElementById('breadcrumb-arrow2');

        // Reset all
        solarCrumb.classList.remove('active');
        planetCrumb.classList.remove('active');
        moonCrumb.classList.remove('active');
        planetCrumb.classList.add('hidden');
        moonCrumb.classList.add('hidden');
        arrow1.classList.add('hidden');
        arrow2.classList.add('hidden');

        if (level === 'solar_system') {
            solarCrumb.classList.add('active');
        } else if (level === 'planet') {
            solarCrumb.classList.add('active');
            planetCrumb.classList.remove('hidden');
            planetCrumb.classList.add('active');
            arrow1.classList.remove('hidden');
            
            if (objectKey) {
                const planetData = PLANET_DATA[objectKey];
                planetCrumb.textContent = `🪐 ${planetData.name}`;
            }
        } else if (level === 'moon') {
            solarCrumb.classList.add('active');
            planetCrumb.classList.remove('hidden');
            planetCrumb.classList.add('active');
            moonCrumb.classList.remove('hidden');
            moonCrumb.classList.add('active');
            arrow1.classList.remove('hidden');
            arrow2.classList.remove('hidden');
            
            if (objectKey) {
                moonCrumb.textContent = `🌙 ${objectKey}`;
            }
        }
    }

    // Show moon information
    showMoonInfo(planetKey, moonData) {
        // Store current moon
        this.currentMoonKey = moonData.name;
        
        // Update planet name to show it's a moon
        document.getElementById('planet-name').textContent = `${moonData.name} (${PLANET_DATA[planetKey].name}'s Moon)`;
        
        // Hide explore button for moons
        document.querySelector('.explore-section').style.display = 'none';
        
        // Update habitability score
        const scoreValue = moonData.habitability.score;
        const scoreFill = document.getElementById('hab-score-fill');
        const scoreText = document.getElementById('hab-score-text');
        
        scoreFill.style.width = `${(scoreValue / 10) * 100}%`;
        scoreText.textContent = `${scoreValue}/10`;

        // Color code the score
        if (scoreValue >= 8) {
            scoreFill.style.background = 'linear-gradient(90deg, #2ed573, #7bed9f)';
        } else if (scoreValue >= 5) {
            scoreFill.style.background = 'linear-gradient(90deg, #ffa502, #ff6348)';
        } else {
            scoreFill.style.background = 'linear-gradient(90deg, #ff4757, #c44569)';
        }

        // Update moon statistics
        document.getElementById('distance').textContent = `${moonData.distance} planet radii`;
        document.getElementById('diameter').textContent = `${(moonData.radius * 2).toLocaleString()} km`;
        document.getElementById('temperature').textContent = moonData.habitability.factors.temperature;
        document.getElementById('gravity').textContent = moonData.habitability.factors.gravity || 'N/A';

        // Update survival factors
        this.updateSurvivalFactors(moonData.habitability);
        
        // Update breadcrumb
        this.updateBreadcrumb('moon', moonData.name);

        // Show the panel
        this.elements.infoPanel.classList.remove('hidden');
        
        console.log(`🌙 Showing info for ${moonData.name}`);
    }
}

// Make UI globally available
window.UIManager = UIManager;
