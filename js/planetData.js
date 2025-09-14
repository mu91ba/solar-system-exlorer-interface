/**
 * Solar System Planet Data
 * Contains accurate astronomical data and habitability assessments
 */

// Planet data with realistic scaling and habitability factors
const PLANET_DATA = {
    sun: {
        name: "Sun",
        type: "star",
        radius: 696340, // km
        distance: 0, // AU from sun
        color: 0xFDB813, // Bright golden yellow
        rotationSpeed: 0.001,
        orbitSpeed: 0,
        texture: null, // We'll create a glowing material
        habitability: {
            score: 0,
            factors: {
                temperature: "5778K surface - instantly fatal",
                atmosphere: "Plasma - no solid surface",
                radiation: "Extreme - lethal at any distance",
                gravity: "28x Earth gravity"
            },
            survival: "Impossible - it's a star!",
            challenges: ["Extreme heat", "Radiation", "No solid surface", "Plasma environment"]
        }
    },

    mercury: {
        name: "Mercury",
        type: "planet",
        radius: 2439.7, // km
        distance: 0.387, // AU from sun
        color: 0xA0A0A0, // Gray-brown (rocky, heavily cratered surface)
        rotationSpeed: 0.002,
        orbitSpeed: 0.008,
        texture: "mercury.jpg",
        habitability: {
            score: 1.5,
            factors: {
                temperature: "Day: 427°C, Night: -173°C - extreme variation",
                atmosphere: "Virtually none - no protection from space",
                water: "None detected - too close to sun",
                gravity: "38% of Earth - manageable for humans"
            },
            survival: "Nearly impossible without advanced technology",
            challenges: ["Extreme temperature swings", "No atmosphere", "High radiation", "No water"]
        }
    },

    venus: {
        name: "Venus",
        type: "planet",
        radius: 6051.8, // km
        distance: 0.723, // AU from sun
        color: 0xFFE5B4, // Pale yellow-white (thick sulfuric acid clouds)
        rotationSpeed: -0.001, // Retrograde rotation
        orbitSpeed: 0.006,
        texture: "venus.jpg",
        habitability: {
            score: 0.5,
            factors: {
                temperature: "462°C average - hotter than Mercury",
                atmosphere: "96% CO₂, crushing pressure (92x Earth)",
                water: "Evaporated long ago due to runaway greenhouse",
                gravity: "91% of Earth - nearly perfect for humans"
            },
            survival: "Impossible on surface - potential for cloud cities",
            challenges: ["Extreme heat", "Crushing pressure", "Sulfuric acid clouds", "No water"]
        }
    },

    earth: {
        name: "Earth",
        type: "planet",
        radius: 6371, // km
        distance: 1.0, // AU from sun
        color: 0x6B93D6, // Blue with white clouds (water and atmosphere)
        rotationSpeed: 0.01,
        orbitSpeed: 0.005,
        texture: "earth.jpg",
        habitability: {
            score: 10,
            factors: {
                temperature: "15°C average - perfect for liquid water",
                atmosphere: "21% O₂, 78% N₂ - breathable",
                water: "71% surface coverage - abundant liquid water",
                gravity: "1g - evolved for human physiology"
            },
            survival: "Perfect - our home planet!",
            challenges: ["None - this is our baseline for comparison"]
        }
    },

    mars: {
        name: "Mars",
        type: "planet",
        radius: 3389.5, // km
        distance: 1.524, // AU from sun
        color: 0xCD5C5C, // Rusty red-orange (iron oxide dust on surface)
        rotationSpeed: 0.009,
        orbitSpeed: 0.004,
        texture: "mars.jpg",
        habitability: {
            score: 6.2,
            factors: {
                temperature: "-65°C average, can reach 20°C at equator",
                atmosphere: "Thin, 95% CO₂ - requires life support",
                water: "Frozen at poles, possible underground reserves",
                gravity: "38% of Earth - long-term effects unknown"
            },
            survival: "Possible with advanced technology and habitats",
            challenges: ["Thin atmosphere", "Cold temperatures", "Dust storms", "Radiation exposure"]
        }
    },

    jupiter: {
        name: "Jupiter",
        type: "gas_giant",
        radius: 69911, // km
        distance: 5.204, // AU from sun
        color: 0xD8CA9D, // Tan with brown stripes (colorful atmospheric bands)
        rotationSpeed: 0.02,
        orbitSpeed: 0.002,
        texture: "jupiter.jpg",
        habitability: {
            score: 2.0,
            factors: {
                temperature: "-110°C average - extremely cold",
                atmosphere: "Dense hydrogen/helium - no solid surface",
                water: "Possible in cloud layers, but inaccessible",
                gravity: "2.36x Earth - would crush human body over time"
            },
            survival: "Impossible - no solid surface, crushing gravity",
            challenges: ["No solid surface", "Crushing gravity", "Extreme cold", "Radiation belts"]
        }
    },

    saturn: {
        name: "Saturn",
        type: "gas_giant",
        radius: 58232, // km
        distance: 9.573, // AU from sun
        color: 0xFAD5A5, // Pale golden yellow (less dense than Jupiter)
        rotationSpeed: 0.018,
        orbitSpeed: 0.001,
        texture: "saturn.jpg",
        hasRings: true,
        habitability: {
            score: 1.8,
            factors: {
                temperature: "-140°C average - extremely cold",
                atmosphere: "Hydrogen/helium - no solid surface",
                water: "Possible in moons like Enceladus",
                gravity: "1.06x Earth - manageable but no surface"
            },
            survival: "Impossible on planet, potential on moons",
            challenges: ["No solid surface", "Extreme cold", "Distance from sun", "Radiation"]
        }
    },

    uranus: {
        name: "Uranus",
        type: "ice_giant",
        radius: 25362, // km
        distance: 19.165, // AU from sun
        color: 0x4FD0E7, // Cyan blue (methane in atmosphere absorbs red light)
        rotationSpeed: 0.012,
        orbitSpeed: 0.0007,
        texture: "uranus.jpg",
        tilt: 98, // Unique sideways rotation
        habitability: {
            score: 1.0,
            factors: {
                temperature: "-195°C average - extremely cold",
                atmosphere: "Hydrogen, helium, methane - toxic",
                water: "Frozen in ice mantle - inaccessible",
                gravity: "0.89x Earth - comfortable if surface existed"
            },
            survival: "Impossible - no solid surface, extreme cold",
            challenges: ["No solid surface", "Extreme cold", "Toxic atmosphere", "Very distant"]
        }
    },

    neptune: {
        name: "Neptune",
        type: "ice_giant",
        radius: 24622, // km
        distance: 30.178, // AU from sun
        color: 0x4B70DD, // Deep blue (methane gives strong blue color)
        rotationSpeed: 0.015,
        orbitSpeed: 0.0005,
        texture: "neptune.jpg",
        habitability: {
            score: 0.8,
            factors: {
                temperature: "-200°C average - extremely cold",
                atmosphere: "Hydrogen, helium, methane - toxic and dense",
                water: "Frozen in ice mantle - inaccessible",
                gravity: "1.13x Earth - slightly heavy but manageable"
            },
            survival: "Impossible - extreme conditions throughout",
            challenges: ["No solid surface", "Extreme cold", "Supersonic winds", "Very distant"]
        }
    }
};

// Scaling factors for visualization
const SCALE_FACTORS = {
    // Real distances would make inner planets invisible, so we use logarithmic scaling
    DISTANCE_SCALE: 50, // AU to Three.js units
    SIZE_SCALE: 0.001, // km to Three.js units (planets would be too small otherwise)
    MIN_PLANET_SIZE: 0.5, // Minimum visual size for small planets
    SUN_SIZE_REDUCTION: 0.1 // Sun is way too big compared to planets
};

// Function to get scaled planet radius for visualization
function getVisualRadius(planetKey) {
    const planet = PLANET_DATA[planetKey];
    let radius = planet.radius * SCALE_FACTORS.SIZE_SCALE;
    
    // Special case for sun - make it smaller for better visualization
    if (planetKey === 'sun') {
        radius *= SCALE_FACTORS.SUN_SIZE_REDUCTION;
    }
    
    // Ensure minimum size for visibility
    return Math.max(radius, SCALE_FACTORS.MIN_PLANET_SIZE);
}

// Function to get scaled distance for visualization
function getVisualDistance(planetKey) {
    const planet = PLANET_DATA[planetKey];
    return planet.distance * SCALE_FACTORS.DISTANCE_SCALE;
}

// Function to get planet by name (case insensitive)
function getPlanetByName(name) {
    const lowerName = name.toLowerCase();
    for (const [key, planet] of Object.entries(PLANET_DATA)) {
        if (planet.name.toLowerCase() === lowerName) {
            return { key, ...planet };
        }
    }
    return null;
}

// Function to search planets by partial name
function searchPlanets(query) {
    const lowerQuery = query.toLowerCase();
    const results = [];
    
    for (const [key, planet] of Object.entries(PLANET_DATA)) {
        if (planet.name.toLowerCase().includes(lowerQuery)) {
            results.push({ key, ...planet });
        }
    }
    
    return results;
}

// Moon data for each planet
const MOON_DATA = {
    mercury: [], // No moons
    venus: [],   // No moons
    
    earth: [
        {
            name: "Moon",
            radius: 1737.4, // km
            distance: 0.384, // Earth radii * 10 for visibility
            color: 0xC0C0C0, // Gray
            rotationSpeed: 0.001,
            orbitSpeed: 0.005, // Slower orbit for easier clicking
            habitability: {
                score: 2.5,
                factors: {
                    temperature: "Day: 127°C, Night: -173°C - extreme variation",
                    atmosphere: "None - complete vacuum",
                    water: "Ice detected in polar craters",
                    gravity: "16% of Earth - very low gravity"
                },
                survival: "Possible with advanced life support systems",
                challenges: ["No atmosphere", "Extreme temperature swings", "Radiation exposure", "Low gravity effects"]
            }
        }
    ],
    
    mars: [
        {
            name: "Phobos",
            radius: 11.1, // km
            distance: 0.8,
            color: 0x8B7765,
            rotationSpeed: 0.05,
            orbitSpeed: 0.02, // Slower orbit for easier clicking
            habitability: {
                score: 0.5,
                factors: {
                    temperature: "Around -40°C - cold but not extreme",
                    atmosphere: "None - tiny asteroid-like moon",
                    water: "None detected",
                    gravity: "0.0057% of Earth - almost weightless"
                },
                survival: "Nearly impossible - too small and no resources",
                challenges: ["No atmosphere", "Almost no gravity", "No resources", "Irregular shape"]
            }
        },
        {
            name: "Deimos",
            radius: 6.2, // km
            distance: 1.5,
            color: 0x8B7765,
            rotationSpeed: 0.03,
            orbitSpeed: 0.015, // Slower orbit for easier clicking
            habitability: {
                score: 0.3,
                factors: {
                    temperature: "Around -40°C - cold",
                    atmosphere: "None - even smaller than Phobos",
                    water: "None detected",
                    gravity: "0.003% of Earth - weightless"
                },
                survival: "Impossible - too small for any infrastructure",
                challenges: ["No atmosphere", "Negligible gravity", "No resources", "Very small size"]
            }
        }
    ],
    
    jupiter: [
        {
            name: "Io",
            radius: 1821.6, // km
            distance: 2.0,
            color: 0xFFFF99, // Sulfur yellow
            rotationSpeed: 0.01,
            orbitSpeed: 0.015, // Slower orbit for easier clicking
            habitability: {
                score: 1.0,
                factors: {
                    temperature: "-143°C average - very cold",
                    atmosphere: "Thin sulfur dioxide - toxic",
                    water: "None - volcanic activity prevents ice",
                    gravity: "18% of Earth - low but manageable"
                },
                survival: "Nearly impossible - active volcanoes everywhere",
                challenges: ["Active volcanism", "Toxic atmosphere", "Extreme radiation", "Sulfur compounds"]
            }
        },
        {
            name: "Europa",
            radius: 1560.8, // km
            distance: 3.0,
            color: 0xB0E0E6, // Icy blue-white
            rotationSpeed: 0.008,
            orbitSpeed: 0.012, // Slower orbit for easier clicking
            habitability: {
                score: 7.5,
                factors: {
                    temperature: "-160°C surface, warmer subsurface ocean",
                    atmosphere: "Thin oxygen - not breathable",
                    water: "Subsurface ocean with more water than Earth!",
                    gravity: "13% of Earth - very low"
                },
                survival: "High potential - subsurface ocean may harbor life",
                challenges: ["Extreme cold surface", "High radiation", "Thin atmosphere", "Access to subsurface ocean"]
            }
        },
        {
            name: "Ganymede",
            radius: 2634.1, // km
            distance: 4.5,
            color: 0x8B7D6B, // Brown-gray
            rotationSpeed: 0.006,
            orbitSpeed: 0.01, // Slower orbit for easier clicking
            habitability: {
                score: 6.0,
                factors: {
                    temperature: "-180°C average - extremely cold",
                    atmosphere: "Thin oxygen - not breathable",
                    water: "Subsurface ocean beneath ice shell",
                    gravity: "15% of Earth - low gravity"
                },
                survival: "Moderate potential - largest moon in solar system",
                challenges: ["Extreme cold", "Radiation from Jupiter", "Thin atmosphere", "Low gravity"]
            }
        },
        {
            name: "Callisto",
            radius: 2410.3, // km
            distance: 6.0,
            color: 0x4A4A4A, // Dark gray
            rotationSpeed: 0.004,
            orbitSpeed: 0.008, // Slower orbit for easier clicking
            habitability: {
                score: 5.5,
                factors: {
                    temperature: "-190°C average - extremely cold",
                    atmosphere: "Very thin carbon dioxide",
                    water: "Possible subsurface ocean",
                    gravity: "13% of Earth - low gravity"
                },
                survival: "Low potential - heavily cratered, ancient surface",
                challenges: ["Extreme cold", "Very thin atmosphere", "Heavy cratering", "Distance from Jupiter"]
            }
        }
    ],
    
    saturn: [
        {
            name: "Titan",
            radius: 2574, // km
            distance: 4.0,
            color: 0xDDA0DD, // Orange-brown haze
            rotationSpeed: 0.005,
            orbitSpeed: 0.01, // Slower orbit for easier clicking
            habitability: {
                score: 8.0,
                factors: {
                    temperature: "-179°C - cold but stable",
                    atmosphere: "Dense nitrogen - similar pressure to Earth",
                    water: "Liquid methane lakes, possible subsurface water ocean",
                    gravity: "14% of Earth - low but manageable"
                },
                survival: "High potential - most Earth-like conditions in outer solar system",
                challenges: ["Extreme cold", "Methane instead of water", "Low oxygen", "Organic haze"]
            }
        },
        {
            name: "Enceladus",
            radius: 252.1, // km
            distance: 2.5,
            color: 0xF0F8FF, // Bright white ice
            rotationSpeed: 0.015,
            orbitSpeed: 0.018, // Slower orbit for easier clicking
            habitability: {
                score: 7.8,
                factors: {
                    temperature: "-200°C surface, warmer near geysers",
                    atmosphere: "Very thin water vapor",
                    water: "Subsurface ocean, water geysers at south pole",
                    gravity: "1% of Earth - very low"
                },
                survival: "High potential - active water geysers suggest habitable ocean",
                challenges: ["Extreme cold", "Very low gravity", "Thin atmosphere", "Small size"]
            }
        }
    ],
    
    uranus: [
        {
            name: "Miranda",
            radius: 235.8, // km
            distance: 2.0,
            color: 0x696969, // Dark gray
            rotationSpeed: 0.01,
            orbitSpeed: 0.08,
            habitability: {
                score: 0.8,
                factors: {
                    temperature: "-214°C - extremely cold",
                    atmosphere: "None detected",
                    water: "Possible subsurface ocean",
                    gravity: "0.8% of Earth - almost weightless"
                },
                survival: "Nearly impossible - too cold and small",
                challenges: ["Extreme cold", "No atmosphere", "Almost no gravity", "Very distant"]
            }
        }
    ],
    
    neptune: [
        {
            name: "Triton",
            radius: 1353.4, // km
            distance: 3.0,
            color: 0xE6E6FA, // Pale blue-white
            rotationSpeed: 0.008,
            orbitSpeed: 0.05,
            habitability: {
                score: 2.0,
                factors: {
                    temperature: "-235°C - among the coldest in solar system",
                    atmosphere: "Thin nitrogen with trace methane",
                    water: "Nitrogen ice surface, possible subsurface ocean",
                    gravity: "8% of Earth - very low"
                },
                survival: "Nearly impossible - extremely cold and distant",
                challenges: ["Extreme cold", "Very thin atmosphere", "Low gravity", "Nitrogen geysers"]
            }
        }
    ],
    
    sun: [] // Sun has no moons
};

// Function to get moons for a planet
function getPlanetMoons(planetKey) {
    return MOON_DATA[planetKey] || [];
}

// Function to get moon by name
function getMoonByName(planetKey, moonName) {
    const moons = getPlanetMoons(planetKey);
    return moons.find(moon => moon.name.toLowerCase() === moonName.toLowerCase());
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        PLANET_DATA,
        MOON_DATA,
        SCALE_FACTORS,
        getVisualRadius,
        getVisualDistance,
        getPlanetByName,
        searchPlanets,
        getPlanetMoons,
        getMoonByName
    };
}
