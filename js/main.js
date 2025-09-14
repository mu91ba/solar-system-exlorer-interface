/**
 * Solar System Explorer - Main Application
 * Entry point that initializes and coordinates all systems
 */

class SolarSystemExplorer {
    constructor() {
        this.solarSystem = null;
        this.ui = null;
        this.isInitialized = false;
        
        // Start the application
        this.init();
    }

    async init() {
        try {
            console.log('🚀 Starting Solar System Explorer...');
            
            // Update loading text
            this.updateLoadingText('Loading 3D engine...');
            
            // Small delay to show loading text
            await this.delay(500);
            
            // Check if Three.js is loaded
            if (typeof THREE === 'undefined') {
                throw new Error('Three.js library not loaded');
            }
            
            // Check if OrbitControls is loaded
            if (typeof THREE.OrbitControls === 'undefined') {
                throw new Error('OrbitControls not loaded');
            }
            
            this.updateLoadingText('Creating solar system...');
            await this.delay(500);
            
            // Initialize the 3D solar system
            this.solarSystem = new SolarSystem('solar-system-canvas');
            
            this.updateLoadingText('Setting up user interface...');
            await this.delay(500);
            
            // Initialize the UI manager
            this.ui = new UIManager(this.solarSystem);
            
            // Make UI globally available for cross-component communication
            window.UI = this.ui;
            
            this.updateLoadingText('Finalizing...');
            await this.delay(500);
            
            this.isInitialized = true;
            
            console.log('✅ Solar System Explorer initialized successfully!');
            
            // Show welcome message
            setTimeout(() => {
                this.ui.showSuccess('Welcome to the Solar System Explorer! Click on planets to explore.');
            }, 3000);
            
        } catch (error) {
            console.error('❌ Failed to initialize Solar System Explorer:', error);
            this.showError('Failed to initialize the application. Please refresh and try again.');
        }
    }

    updateLoadingText(text) {
        const loadingText = document.getElementById('loading-text');
        if (loadingText) {
            loadingText.textContent = text;
        }
    }

    showError(message) {
        // Update loading screen to show error
        const loadingContent = document.querySelector('.loading-content');
        if (loadingContent) {
            loadingContent.innerHTML = `
                <h1 style="color: #ff4757;">Error</h1>
                <p style="color: #ccc; margin-top: 1rem;">${message}</p>
                <button onclick="location.reload()" style="
                    background: #4facfe;
                    border: none;
                    color: white;
                    padding: 0.75rem 1.5rem;
                    border-radius: 5px;
                    cursor: pointer;
                    margin-top: 1rem;
                    font-size: 1rem;
                ">Reload Page</button>
            `;
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Public methods for external control
    getPlanet(planetKey) {
        if (!this.isInitialized || !this.solarSystem) return null;
        return this.solarSystem.planets.get(planetKey);
    }

    focusOnPlanet(planetKey) {
        if (!this.isInitialized || !this.solarSystem) return;
        this.solarSystem.focusOnPlanet(planetKey);
    }

    resetView() {
        if (!this.isInitialized || !this.solarSystem) return;
        this.solarSystem.resetView();
    }

    destroy() {
        if (this.solarSystem) {
            this.solarSystem.destroy();
        }
        this.isInitialized = false;
        console.log('🧹 Application cleaned up');
    }
}

// Global error handling
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('📄 DOM loaded, initializing Solar System Explorer...');
    
    // Create global app instance
    window.SolarSystemApp = new SolarSystemExplorer();
});

// Handle page visibility changes to optimize performance
document.addEventListener('visibilitychange', () => {
    if (window.SolarSystemApp && window.SolarSystemApp.solarSystem) {
        if (document.hidden) {
            // Pause animations when tab is not visible
            console.log('⏸️ Pausing animations (tab hidden)');
        } else {
            // Resume animations when tab becomes visible
            console.log('▶️ Resuming animations (tab visible)');
        }
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (event) => {
    if (!window.SolarSystemApp || !window.SolarSystemApp.isInitialized) return;
    
    switch (event.key) {
        case 'h':
        case 'H':
            // Home view
            window.SolarSystemApp.resetView();
            break;
        case 's':
        case 'S':
            // Search
            if (window.UI) {
                window.UI.showSearchPanel();
            }
            break;
        case '1':
            window.SolarSystemApp.focusOnPlanet('mercury');
            break;
        case '2':
            window.SolarSystemApp.focusOnPlanet('venus');
            break;
        case '3':
            window.SolarSystemApp.focusOnPlanet('earth');
            break;
        case '4':
            window.SolarSystemApp.focusOnPlanet('mars');
            break;
        case '5':
            window.SolarSystemApp.focusOnPlanet('jupiter');
            break;
        case '6':
            window.SolarSystemApp.focusOnPlanet('saturn');
            break;
        case '7':
            window.SolarSystemApp.focusOnPlanet('uranus');
            break;
        case '8':
            window.SolarSystemApp.focusOnPlanet('neptune');
            break;
    }
});

// Console welcome message
console.log(`
🌌 Solar System Explorer
========================
Welcome to the Solar System Explorer!

Keyboard shortcuts:
- H: Home view
- S: Search planets
- 1-8: Focus on planets (Mercury to Neptune)
- Escape: Close panels

Mouse controls:
- Click and drag: Rotate view
- Scroll: Zoom in/out
- Click planets: View details

Have fun exploring! 🚀
`);

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SolarSystemExplorer;
}
