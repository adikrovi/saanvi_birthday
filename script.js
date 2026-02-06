// Image list - all images from the images folder
const imageFiles = [
    'FullSizeRender.jpg',
    'image_1.jpg',
    'IMG_0259.jpg',
    'IMG_0276.jpg',
    'IMG_0773.jpg',
    'IMG_0775.jpg',
    'IMG_0973.jpg',
    'IMG_1896.jpg',
    'IMG_2332.jpg',
    'IMG_3406.jpg',
    'IMG_3421.jpg',
    'IMG_4072.jpg',
    'IMG_4347.jpg',
    'IMG_4554.jpg',
    'IMG_6300.jpg',
    'IMG_6422.jpg',
    'IMG_6939_Original.jpg',
    'IMG_7548.jpg',
    'IMG_9205.jpg',
    'lp_image.jpg',
    'Screen Shot 2026-01-10 at 1.25.49 PM.jpg',
    'Screen Shot 2026-01-10 at 1.26.46 PM.jpg'
].filter(file => file !== '.DS_Store'); // Remove any system files

// State management
let shuffledImages = [];
let currentIndex = -1;
let hasStarted = false;

// DOM elements
const exploreBtn = document.getElementById('exploreBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const restartBtn = document.getElementById('restartBtn');
const discoveryTitle = document.getElementById('discoveryTitle');
const discoveryText = document.getElementById('discoveryText');
const discoveryMessage = document.getElementById('discoveryMessage');
const imageContainer = document.getElementById('imageContainer');
const discoveredImage = document.getElementById('discoveredImage');
const discoveryCount = document.getElementById('discoveryCount');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const endingPage = document.getElementById('endingPage');
const totalDiscoveries = document.getElementById('totalDiscoveries');
const leafCover = document.getElementById('leafCover');

// Jurassic Park discovery messages
const discoveryMessages = [
    "A remarkable discovery!",
    "Look what we've found!",
    "Incredible specimen detected!",
    "Jungle exploration successful!",
    "What an amazing find!",
    "Nature reveals its secrets!",
    "A treasure in the wilderness!",
    "The jungle shares its beauty!",
    "Another wonderful discovery!",
    "The expedition continues!",
    "Spectacular find ahead!",
    "Nature's gift revealed!",
    "The adventure continues!",
    "An incredible moment captured!",
    "The jungle never disappoints!",
    "What beauty awaits us!",
    "A delightful surprise!",
    "The wild shares its story!",
    "Nature's masterpiece!",
    "Another beautiful discovery!",
    "The journey brings rewards!",
    "What wonders we find!"
];

// Shuffle array function (Fisher-Yates algorithm) - ensures no duplicates
function shuffleArray(array) {
    // Remove duplicates first
    const uniqueArray = [...new Set(array)];
    const shuffled = [...uniqueArray];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Verify no duplicates in array
function verifyNoDuplicates(array) {
    const seen = new Set();
    for (const item of array) {
        if (seen.has(item)) {
            console.warn('Duplicate found:', item);
            return false;
        }
        seen.add(item);
    }
    return true;
}

// Initialize the safari
function initSafari() {
    shuffledImages = shuffleArray(imageFiles);
    // Verify no duplicates - if found, re-shuffle until clean
    let attempts = 0;
    while (!verifyNoDuplicates(shuffledImages) && attempts < 10) {
        console.warn('Duplicates detected! Re-shuffling...');
        shuffledImages = shuffleArray(imageFiles);
        attempts++;
    }
    if (attempts >= 10) {
        console.error('Failed to create unique array after 10 attempts');
        // Fallback: use Set to remove duplicates
        shuffledImages = [...new Set(imageFiles)];
        shuffledImages = shuffleArray(shuffledImages);
    }
    console.log(`Initialized safari with ${shuffledImages.length} images`);
    console.log('Image order:', shuffledImages.map((img, idx) => `${idx + 1}. ${img}`).join(', '));
    currentIndex = -1;
    hasStarted = false;
    isNavigating = false;
    currentLoadingIndex = -1;
    currentImageLoader = null;
    leavesRemoved = 0;
    
    // Hide leaf cover initially
    if (leafCover) {
        leafCover.style.display = 'none';
    }
    
    if (endingPage) {
        endingPage.classList.remove('show');
    }
    // Show main content again
    const viewport = document.querySelector('.safari-viewport');
    const progress = document.querySelector('.progress-section');
    if (viewport) viewport.style.display = 'block';
    if (progress) progress.style.display = 'block';
    updateUI();
}

// Start exploration
function startExploration() {
    if (!hasStarted && !isNavigating) {
        hasStarted = true;
        isNavigating = true;
        currentIndex = 0;
        currentLoadingIndex = 0;
        console.log(`Starting exploration with image ${currentIndex + 1}/${shuffledImages.length}`);
        exploreBtn.style.display = 'none';
        showDiscovery();
    }
}

// Track current loading to prevent conflicts
let currentLoadingIndex = -1;
let currentImageLoader = null;
let isNavigating = false; // Prevent double-clicks and rapid navigation

// Leaf swipe tracking
let isSwipping = false;
let swipeStartX = 0;
let swipeStartY = 0;
let leavesRemoved = 0;
let totalLeaves = 24; // Total number of leaves

// Show current discovery
function showDiscovery() {
    if (currentIndex < 0 || currentIndex >= shuffledImages.length) {
        isNavigating = false; // Reset navigation lock
        return;
    }

    // Clear any previous image loading timeouts
    if (currentImageLoader && currentImageLoader.loadTimeout) {
        clearTimeout(currentImageLoader.loadTimeout);
    }
    
    // Set the current index we're loading for
    currentLoadingIndex = currentIndex;
    const targetIndex = currentIndex; // Capture for closure
    
    const currentImageFile = shuffledImages[currentIndex];
    const discoveryNumber = currentIndex + 1;
    const totalImages = shuffledImages.length;

    console.log(`Showing discovery ${discoveryNumber}/${totalImages}: ${currentImageFile}`);

    // Update discovery message immediately (don't wait for image)
    const randomMessage = discoveryMessages[currentIndex % discoveryMessages.length];
    discoveryTitle.textContent = randomMessage;
    discoveryText.textContent = `You've discovered ${discoveryNumber} of ${totalImages} treasures in the jungle!`;

    // Update count
    discoveryCount.textContent = `Discovery ${discoveryNumber} / ${totalImages}`;

    // Update progress
    const progress = ((currentIndex + 1) / totalImages) * 100;
    progressBar.style.width = `${progress}%`;
    progressText.textContent = `Exploring the jungle... ${discoveryNumber}/${totalImages} discoveries found`;

    // Update buttons
    updateButtons();

    // Use the simplest path format - browsers handle URL encoding automatically
    const imagePath = `images/${currentImageFile}`;
    let imageLoaded = false;
    let loadTimeout = null;
    
    // Create new image object for this specific load
    const img = new Image();
    
    img.onload = () => {
        // Only update if we're still showing this image
        if (currentIndex === targetIndex && currentLoadingIndex === targetIndex && !imageLoaded) {
            imageLoaded = true;
            discoveredImage.src = imagePath;
            imageContainer.classList.add('show');
            discoveryMessage.style.display = 'none';
            
            // Set initial blur immediately
            if (discoveredImage) {
                discoveredImage.style.filter = 'blur(15px)';
            }
            
            // Show leaf cover after a brief moment so image appears first
            setTimeout(() => {
                if (currentIndex === targetIndex) {
                    resetLeafCover();
                }
            }, 100);
            
            if (loadTimeout) {
                clearTimeout(loadTimeout);
                loadTimeout = null;
            }
            isNavigating = false; // Allow navigation now that image is loaded
            updateButtons(); // Re-enable buttons now that image is loaded
            console.log(`✓ Successfully loaded image ${targetIndex + 1}/${totalImages}: ${currentImageFile}`);
        } else {
            console.log(`✗ Image load completed but index changed. Was: ${targetIndex}, Now: ${currentIndex}`);
        }
    };
    
    img.onerror = () => {
        // Try alternative paths if the first one fails
        if (currentIndex === targetIndex && currentLoadingIndex === targetIndex && !imageLoaded) {
            console.warn(`Failed to load from 'images/${currentImageFile}', trying alternatives...`);
            
            // Try alternative paths
            const altPaths = [
                `./images/${currentImageFile}`,
                `/images/${currentImageFile}`,
                `images/${encodeURIComponent(currentImageFile)}`
            ];
            
            let altIndex = 0;
            const tryAlt = () => {
                if (currentIndex !== targetIndex || imageLoaded) return;
                
                if (altIndex < altPaths.length) {
                    const altImg = new Image();
                    altImg.onload = () => {
                        if (currentIndex === targetIndex && !imageLoaded) {
                            imageLoaded = true;
                            discoveredImage.src = altPaths[altIndex];
                            imageContainer.classList.add('show');
                            discoveryMessage.style.display = 'none';
                            
                            // Set initial blur immediately
                            if (discoveredImage) {
                                discoveredImage.style.filter = 'blur(15px)';
                            }
                            
                            // Show leaf cover after a brief moment
                            setTimeout(() => {
                                if (currentIndex === targetIndex) {
                                    resetLeafCover();
                                }
                            }, 100);
                            
                            isNavigating = false;
                            updateButtons(); // Re-enable buttons
                            console.log(`✓ Successfully loaded image ${targetIndex + 1} from alternative path: ${altPaths[altIndex]}`);
                        }
                    };
                    altImg.onerror = () => {
                        altIndex++;
                        if (currentIndex === targetIndex && !imageLoaded) {
                            setTimeout(tryAlt, 50);
                        }
                    };
                    altImg.src = altPaths[altIndex];
                } else {
                    // All paths failed
                    discoveryText.textContent = `Failed to load: ${currentImageFile}. Please check that the image exists.`;
                    discoveryMessage.style.display = 'block';
                    imageContainer.classList.remove('show');
                    console.error(`✗ Failed to load image ${targetIndex + 1}: ${currentImageFile} after trying all paths`);
                    isNavigating = false; // Allow navigation even if image failed
                }
            };
            
            setTimeout(tryAlt, 100);
        }
    };
    
    // Store reference and start loading
    currentImageLoader = img;
    img.src = imagePath;
    
    // Fallback timeout to prevent infinite waiting
    loadTimeout = setTimeout(() => {
        if (!imageLoaded && currentIndex === targetIndex) {
            console.warn(`Image load timeout for ${currentImageFile}, allowing navigation`);
            isNavigating = false;
        }
    }, 5000);
    
    // Reset navigation lock after a timeout as fallback
    setTimeout(() => {
        if (currentIndex === targetIndex) {
            isNavigating = false;
        }
    }, 2000);
    
    // If this is the last image, show ending page after a reasonable delay
    if (currentIndex >= shuffledImages.length - 1) {
        // Clear any existing timeout
        if (window.endingTimeout) {
            clearTimeout(window.endingTimeout);
        }
        // Show ending after 4 seconds of viewing the last image
        window.endingTimeout = setTimeout(() => {
            showEndingPage();
        }, 4000);
    } else {
        // Clear timeout if not on last image
        if (window.endingTimeout) {
            clearTimeout(window.endingTimeout);
            window.endingTimeout = null;
        }
    }
}

// Navigate to previous discovery
function goToPrevious() {
    // Prevent rapid clicking/navigation
    if (isNavigating) {
        console.log('Navigation in progress, ignoring...');
        return;
    }
    
    if (currentIndex > 0) {
        isNavigating = true;
        
        // Clear any pending timeouts
        if (window.endingTimeout) {
            clearTimeout(window.endingTimeout);
            window.endingTimeout = null;
        }
        
        // Clear any image loading
        if (currentImageLoader && currentImageLoader.loadTimeout) {
            clearTimeout(currentImageLoader.loadTimeout);
        }
        
        currentIndex--;
        currentLoadingIndex = currentIndex; // Set to new index
        
        discoveryMessage.style.display = 'block';
        imageContainer.classList.remove('show');
        // Hide leaf cover when navigating away and reset blur
        if (leafCover) {
            leafCover.style.display = 'none';
        }
        if (discoveredImage) {
            discoveredImage.style.filter = 'blur(0px)';
        }
        
        // Small delay to allow UI to update
        setTimeout(() => {
            showDiscovery();
        }, 150);
    } else {
        isNavigating = false;
    }
}

// Navigate to next discovery
function goToNext() {
    // Prevent rapid clicking/navigation
    if (isNavigating) {
        console.log('Navigation in progress, ignoring...');
        return;
    }
    
    // Clear any pending ending timeout
    if (window.endingTimeout) {
        clearTimeout(window.endingTimeout);
        window.endingTimeout = null;
    }
    
    if (currentIndex < shuffledImages.length - 1) {
        isNavigating = true;
        
        // Clear any image loading
        if (currentImageLoader && currentImageLoader.loadTimeout) {
            clearTimeout(currentImageLoader.loadTimeout);
        }
        
        currentIndex++;
        currentLoadingIndex = currentIndex; // Set to new index
        
        console.log(`Navigating to image ${currentIndex + 1}/${shuffledImages.length}`);
        
        discoveryMessage.style.display = 'block';
        imageContainer.classList.remove('show');
        // Hide leaf cover when navigating away and reset blur
        if (leafCover) {
            leafCover.style.display = 'none';
        }
        if (discoveredImage) {
            discoveredImage.style.filter = 'blur(0px)';
        }
        
        // Small delay to allow UI to update
        setTimeout(() => {
            showDiscovery();
        }, 150);
    } else {
        // End of safari - show ending page immediately
        isNavigating = false;
        showEndingPage();
    }
}

// Show ending page
function showEndingPage() {
    totalDiscoveries.textContent = shuffledImages.length;
    endingPage.classList.add('show');
    progressBar.style.width = '100%';
    progressText.textContent = `Safari Complete! All ${shuffledImages.length} discoveries found!`;
    nextBtn.disabled = true;
    
    // Hide main content
    document.querySelector('.safari-viewport').style.display = 'none';
    document.querySelector('.progress-section').style.display = 'none';
}

// Shuffle the route
function shuffleRoute() {
    if (hasStarted) {
        // Save current image and already discovered images
        const currentImage = shuffledImages[currentIndex];
        const alreadyDiscovered = new Set(shuffledImages.slice(0, currentIndex + 1));
        
        // Shuffle remaining undiscovered images only
        const remainingImages = shuffledImages.slice(currentIndex + 1);
        const shuffledRemaining = shuffleArray(remainingImages);
        
        // Reconstruct array: keep discovered in order, shuffle the rest
        shuffledImages = [...shuffledImages.slice(0, currentIndex + 1), ...shuffledRemaining];
        
        // Verify no duplicates
        if (!verifyNoDuplicates(shuffledImages)) {
            console.warn('Duplicates after shuffle, re-shuffling...');
            shuffledImages = shuffleArray(imageFiles);
            currentIndex = shuffledImages.indexOf(currentImage);
            if (currentIndex === -1) currentIndex = 0;
        }
        
        // Show updated discovery (same image, but route changed)
        discoveryMessage.style.display = 'block';
        imageContainer.classList.remove('show');
        setTimeout(() => {
            showDiscovery();
        }, 300);
        
        // Show shuffle confirmation
        progressText.textContent = 'Route shuffled! Continuing exploration...';
        setTimeout(() => {
            progressText.textContent = `Exploring the jungle... ${currentIndex + 1}/${shuffledImages.length} discoveries found`;
        }, 2000);
    } else {
        // If not started, just shuffle
        shuffledImages = shuffleArray(imageFiles);
        if (!verifyNoDuplicates(shuffledImages)) {
            shuffledImages = shuffleArray(imageFiles);
        }
        progressText.textContent = 'Route prepared. Ready to explore!';
    }
}

// Update button states
function updateButtons() {
    const prevDisabled = currentIndex <= 0 || isNavigating;
    const nextDisabled = currentIndex >= shuffledImages.length - 1 || isNavigating;
    
    if (prevBtn) prevBtn.disabled = prevDisabled;
    if (nextBtn) nextBtn.disabled = nextDisabled;
    
    // Visual feedback during navigation
    if (isNavigating) {
        if (prevBtn) prevBtn.style.opacity = '0.6';
        if (nextBtn) nextBtn.style.opacity = '0.6';
    } else {
        if (prevBtn) prevBtn.style.opacity = prevDisabled ? '0.5' : '1';
        if (nextBtn) nextBtn.style.opacity = nextDisabled ? '0.5' : '1';
    }
}

// Update UI based on state
function updateUI() {
    if (!hasStarted) {
        discoveryMessage.style.display = 'block';
        imageContainer.classList.remove('show');
        exploreBtn.style.display = 'flex';
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        progressBar.style.width = '0%';
        progressText.textContent = 'Ready to explore...';
    }
}

// Reset leaf cover when new image appears
function resetLeafCover() {
    if (!leafCover) return;
    
    leavesRemoved = 0;
    
    // Remove all swiped classes from leaves
    const allLeaves = leafCover.querySelectorAll('.cover-leaf');
    allLeaves.forEach(leaf => {
        leaf.classList.remove('swiped');
        leaf.style.setProperty('--swipe-x', '0');
        leaf.style.setProperty('--swipe-y', '0');
    });
    
    // Reset and show hint
    const hint = leafCover.querySelector('.swipe-hint');
    if (hint) {
        hint.classList.remove('fade-out');
        hint.style.display = 'block';
    }
    
    // Reset blur to maximum
    if (discoveredImage) {
        discoveredImage.style.filter = 'blur(15px)';
    }
    if (leafCover) {
        leafCover.style.backdropFilter = 'blur(8px)';
        leafCover.style.background = 'rgba(26, 58, 26, 0.6)';
    }
    
    // Show the leaf cover
    leafCover.style.display = 'block';
}

// Handle leaf swipe interactions
function setupLeafSwipe() {
    if (!leafCover) return;
    
    // Mouse events for desktop
    leafCover.addEventListener('mousedown', (e) => {
        isSwipping = true;
        swipeStartX = e.clientX;
        swipeStartY = e.clientY;
        e.preventDefault();
    });
    
    leafCover.addEventListener('mousemove', (e) => {
        if (!isSwipping) return;
        
        const deltaX = e.clientX - swipeStartX;
        const deltaY = e.clientY - swipeStartY;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        
        // If moved more than 10px, check for leaf collisions
        if (distance > 10) {
            checkLeafCollision(e.clientX, e.clientY, deltaX, deltaY);
        }
    });
    
    leafCover.addEventListener('mouseup', () => {
        isSwipping = false;
    });
    
    leafCover.addEventListener('mouseleave', () => {
        isSwipping = false;
    });
    
    // Touch events for mobile
    leafCover.addEventListener('touchstart', (e) => {
        isSwipping = true;
        const touch = e.touches[0];
        swipeStartX = touch.clientX;
        swipeStartY = touch.clientY;
        e.preventDefault();
    });
    
    leafCover.addEventListener('touchmove', (e) => {
        if (!isSwipping) return;
        
        const touch = e.touches[0];
        const deltaX = touch.clientX - swipeStartX;
        const deltaY = touch.clientY - swipeStartY;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        
        if (distance > 10) {
            checkLeafCollision(touch.clientX, touch.clientY, deltaX, deltaY);
        }
        e.preventDefault();
    });
    
    leafCover.addEventListener('touchend', () => {
        isSwipping = false;
    });
}

// Update blur based on remaining leaves
function updateBlur() {
    if (!discoveredImage || !imageContainer.classList.contains('show')) return;
    
    const remainingLeaves = totalLeaves - leavesRemoved;
    const blurAmount = (remainingLeaves / totalLeaves) * 15; // Max blur is 15px
    const backdropBlur = (remainingLeaves / totalLeaves) * 8; // Max backdrop blur is 8px
    const backgroundOpacity = 0.3 + (remainingLeaves / totalLeaves) * 0.3; // 0.3 to 0.6
    
    // Update image blur
    discoveredImage.style.filter = `blur(${blurAmount}px)`;
    
    // Update leaf cover blur and opacity
    if (leafCover) {
        leafCover.style.backdropFilter = `blur(${backdropBlur}px)`;
        leafCover.style.background = `rgba(26, 58, 26, ${backgroundOpacity})`;
    }
}

// Check if cursor/touch is over a leaf and remove it
function checkLeafCollision(x, y, deltaX, deltaY) {
    const allLeaves = leafCover.querySelectorAll('.cover-leaf:not(.swiped)');
    const hint = leafCover.querySelector('.swipe-hint');
    
    // Hide hint after first swipe
    if (hint && !hint.classList.contains('fade-out') && leavesRemoved === 0) {
        hint.classList.add('fade-out');
        setTimeout(() => {
            if (hint) hint.style.display = 'none';
        }, 500);
    }
    
    allLeaves.forEach(leaf => {
        const rect = leaf.getBoundingClientRect();
        
        // Check if cursor is within leaf bounds (with some padding for easier interaction)
        const padding = 50;
        if (x >= rect.left - padding && x <= rect.right + padding &&
            y >= rect.top - padding && y <= rect.bottom + padding) {
            
            // Calculate swipe direction for animation
            const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
            const swipeDistance = 300;
            const swipeX = Math.cos(angle * Math.PI / 180) * swipeDistance;
            const swipeY = Math.sin(angle * Math.PI / 180) * swipeDistance;
            
            // Mark leaf as swiped (only if not already swiped)
            if (!leaf.classList.contains('swiped')) {
                leaf.style.setProperty('--swipe-x', `${swipeX}px`);
                leaf.style.setProperty('--swipe-y', `${swipeY}px`);
                leaf.classList.add('swiped');
                
                leavesRemoved++;
                
                // Update blur as leaves are removed
                updateBlur();
                
                // Check if all leaves are removed
                if (leavesRemoved >= totalLeaves) {
                    setTimeout(() => {
                        if (leafCover) {
                            leafCover.style.display = 'none';
                        }
                        // Ensure blur is completely removed
                        if (discoveredImage) {
                            discoveredImage.style.filter = 'blur(0px)';
                        }
                    }, 600);
                }
            }
        }
    });
}

// Restart safari
function restartSafari() {
    endingPage.classList.remove('show');
    document.querySelector('.safari-viewport').style.display = 'block';
    document.querySelector('.progress-section').style.display = 'block';
    initSafari();
    exploreBtn.style.display = 'flex';
}

// Event listeners - with error checking and debouncing
let eventListenersSetup = false;

function setupEventListeners() {
    // Prevent duplicate event listeners
    if (eventListenersSetup) {
        return;
    }
    eventListenersSetup = true;
    
    if (exploreBtn) {
        exploreBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            console.log('Explore button clicked');
            startExploration();
        }, { once: false, passive: false });
    }
    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            console.log('Previous button clicked, currentIndex:', currentIndex);
            goToPrevious();
        }, { once: false, passive: false });
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            console.log('Next button clicked, currentIndex:', currentIndex);
            goToNext();
        }, { once: false, passive: false });
    }
    if (shuffleBtn) {
        shuffleBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            shuffleRoute();
        }, { once: false, passive: false });
    }
    if (restartBtn) {
        restartBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            restartSafari();
        }, { once: false, passive: false });
    }
}

// Keyboard navigation with debouncing
let lastKeyPress = 0;
const KEY_DEBOUNCE = 300; // 300ms debounce

document.addEventListener('keydown', (e) => {
    if (!hasStarted || isNavigating) return;
    
    const now = Date.now();
    if (now - lastKeyPress < KEY_DEBOUNCE) {
        console.log('Key press debounced');
        return;
    }
    lastKeyPress = now;
    
    if (e.key === 'ArrowLeft' && !prevBtn.disabled && !isNavigating) {
        e.preventDefault();
        console.log('Left arrow pressed, currentIndex:', currentIndex);
        goToPrevious();
    } else if (e.key === 'ArrowRight' && !nextBtn.disabled && !isNavigating) {
        e.preventDefault();
        console.log('Right arrow pressed, currentIndex:', currentIndex);
        goToNext();
    }
});

// Initialize on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setupEventListeners();
        setupLeafSwipe();
        initSafari();
    });
} else {
    // DOM already loaded
    setupEventListeners();
    setupLeafSwipe();
    initSafari();
}

// Handle image load errors (backup error handler)
discoveredImage.addEventListener('error', function() {
    console.error('Image failed to load:', this.src);
    // Error handling is already done in showDiscovery function
});

