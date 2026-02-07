const featureRanges = {
    bedrooms: { min: 1, max: 10 },
    bathrooms: { min: 1, max: 8 },
    sqft_living: { min: 500, max: 10000 }
};

// DOM Elements
const form = document.getElementById('predictionForm');
const predictBtn = document.getElementById('predictBtn');
const resetBtn = document.getElementById('resetBtn');
const priceDisplay = document.getElementById('priceDisplay');
const confidenceFill = document.getElementById('confidenceFill');
const confidenceValue = document.getElementById('confidenceValue');
const spinner = document.getElementById('spinner');

// Summary elements
const sumBedrooms = document.getElementById('sum-bedrooms');
const sumBathrooms = document.getElementById('sum-bathrooms');
const sumSqft = document.getElementById('sum-sqft');

// Sliders and number inputs
const bedroomsInput = document.getElementById('bedrooms');
const bedroomsSlider = document.getElementById('bedrooms-slider');
const bathroomsInput = document.getElementById('bathrooms');
const bathroomsSlider = document.getElementById('bathrooms-slider');
const sqftInput = document.getElementById('sqft_living');
const sqftSlider = document.getElementById('sqft-slider');

// Sync sliders with number inputs
bedroomsInput.addEventListener('input', () => {
    bedroomsSlider.value = bedroomsInput.value;
});

bedroomsSlider.addEventListener('input', () => {
    bedroomsInput.value = bedroomsSlider.value;
});

bathroomsInput.addEventListener('input', () => {
    bathroomsSlider.value = bathroomsInput.value;
});

bathroomsSlider.addEventListener('input', () => {
    bathroomsInput.value = bathroomsSlider.value;
});

sqftInput.addEventListener('input', () => {
    sqftSlider.value = sqftInput.value;
});

sqftSlider.addEventListener('input', () => {
    sqftInput.value = sqftSlider.value;
});

// Load feature ranges from saved JSON if available
async function loadFeatureRanges() {
    try {
        const response = await fetch('feature_info.json');
        if (response.ok) {
            const data = await response.json();
            // Update ranges based on saved data
            Object.keys(data.feature_ranges).forEach(feature => {
                if (featureRanges[feature]) {
                    featureRanges[feature].min = data.feature_ranges[feature].min;
                    featureRanges[feature].max = data.feature_ranges[feature].max;
                    
                    // Update UI
                    if (feature === 'bedrooms') {
                        bedroomsInput.min = data.feature_ranges[feature].min;
                        bedroomsInput.max = data.feature_ranges[feature].max;
                        bedroomsSlider.min = data.feature_ranges[feature].min;
                        bedroomsSlider.max = data.feature_ranges[feature].max;
                        document.getElementById('bedrooms-min').textContent = Math.round(data.feature_ranges[feature].min);
                        document.getElementById('bedrooms-max').textContent = Math.round(data.feature_ranges[feature].max);
                    } else if (feature === 'bathrooms') {
                        bathroomsInput.min = data.feature_ranges[feature].min;
                        bathroomsInput.max = data.feature_ranges[feature].max;
                        bathroomsSlider.min = data.feature_ranges[feature].min;
                        bathroomsSlider.max = data.feature_ranges[feature].max;
                        document.getElementById('bathrooms-min').textContent = data.feature_ranges[feature].min;
                        document.getElementById('bathrooms-max').textContent = data.feature_ranges[feature].max;
                    } else if (feature === 'sqft_living') {
                        sqftInput.min = data.feature_ranges[feature].min;
                        sqftInput.max = data.feature_ranges[feature].max;
                        sqftSlider.min = data.feature_ranges[feature].min;
                        sqftSlider.max = data.feature_ranges[feature].max;
                        document.getElementById('sqft-min').textContent = Math.round(data.feature_ranges[feature].min);
                        document.getElementById('sqft-max').textContent = Math.round(data.feature_ranges[feature].max);
                    }
                }
            });
        }
    } catch (error) {
        console.log('Using default feature ranges');
    }
}

// Initialize
loadFeatureRanges();

// Form submission handler
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Show loading spinner
    spinner.style.display = 'flex';
    
    // Get form values
    const bedrooms = parseFloat(bedroomsInput.value);
    const bathrooms = parseFloat(bathroomsInput.value);
    const sqft_living = parseFloat(sqftInput.value);
    
    // Update summary
    sumBedrooms.textContent = bedrooms;
    sumBathrooms.textContent = bathrooms;
    sumSqft.textContent = sqft_living.toLocaleString();
    
    try {
        // Simulate API call (you'll need to implement a real backend)
        const prediction = await predictPrice(bedrooms, bathrooms, sqft_living);
        
        // Display result
        displayPrediction(prediction);
        
    } catch (error) {
        console.error('Prediction error:', error);
        priceDisplay.innerHTML = `
            <div class="error">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Prediction Failed</h3>
                <p>${error.message || 'Please try again'}</p>
            </div>
        `;
        updateConfidence(0);
    } finally {
        // Hide spinner
        spinner.style.display = 'none';
    }
});

// Simulated prediction function
async function predictPrice(bedrooms, bathrooms, sqft_living) {
    // This is a simulated prediction
    async function predictPrice(bedrooms, bathrooms, sqft_living) {
    const response = await fetch('http://localhost:5000/predict', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            bedrooms: bedrooms,
            bathrooms: bathrooms,
            sqft_living: sqft_living
        })
    });
    
    const result = await response.json();
    
    if (!result.success) {
        throw new Error(result.error);
    }
    
    return result.predicted_price;
}

// And update displayPrediction to use real confidence:
function displayPrediction(price, confidence = 85) {
    // ... rest of the function stays the same
}
    // In a real application, you would:
    // 1. Send data to a backend server
    // 2. The server loads the model and makes prediction
    // 3. Returns the result
    
    // For now, we'll simulate with a formula based on typical housing data
    // Replace this with actual API call to your backend
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Base price calculation (simplified)
    const basePrice = 100000;
    const bedroomValue = bedrooms * 50000;
    const bathroomValue = bathrooms * 30000;
    const sqftValue = sqft_living * 150;
    
    const predictedPrice = basePrice + bedroomValue + bathroomValue + sqftValue;
    
    // Add some random variation to make it realistic
    const variation = 0.9 + Math.random() * 0.2; // ±10%
    
    return Math.round(predictedPrice * variation);
}

// Display prediction result
function displayPrediction(price) {
    const formattedPrice = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
    }).format(price);
    
    priceDisplay.innerHTML = `
        <div class="prediction-result">
            <div class="price">${formattedPrice}</div>
            <div class="price-label">Estimated Market Value</div>
            <div class="prediction-time">
                <i class="fas fa-clock"></i>
                Predicted: ${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </div>
        </div>
    `;
    
    // Calculate and display confidence (simulated)
    const confidence = 75 + Math.random() * 20; // 75-95%
    updateConfidence(Math.round(confidence));
}

// Update confidence indicator
function updateConfidence(percent) {
    confidenceFill.style.width = `${percent}%`;
    confidenceValue.textContent = `${percent}%`;
    
    // Change color based on confidence
    if (percent >= 85) {
        confidenceFill.style.background = 'linear-gradient(to right, #2ecc71, #27ae60)';
    } else if (percent >= 70) {
        confidenceFill.style.background = 'linear-gradient(to right, #f39c12, #e67e22)';
    } else {
        confidenceFill.style.background = 'linear-gradient(to right, #e74c3c, #c0392b)';
    }
}

// Reset button handler
resetBtn.addEventListener('click', () => {
    form.reset();
    priceDisplay.innerHTML = `
        <div class="placeholder">
            <i class="fas fa-search-dollar"></i>
            <p>Enter property details and click "Predict Price"</p>
        </div>
    `;
    updateConfidence(0);
    sumBedrooms.textContent = '-';
    sumBathrooms.textContent = '-';
    sumSqft.textContent = '-';
    
    // Reset sliders to defaults
    bedroomsSlider.value = 3;
    bathroomsSlider.value = 2;
    sqftSlider.value = 2000;
});

// Add some sample predictions for demonstration
function addSamplePredictions() {
    const samples = [
        { bedrooms: 2, bathrooms: 1, sqft_living: 1200 },
        { bedrooms: 3, bathrooms: 2, sqft_living: 2000 },
        { bedrooms: 4, bathrooms: 3, sqft_living: 3000 }
    ];
    
    const container = document.createElement('div');
    container.className = 'sample-predictions';
    
    samples.forEach((sample, index) => {
        const btn = document.createElement('button');
        btn.className = 'sample-btn';
        btn.innerHTML = `<i class="fas fa-home"></i> Sample ${index + 1}`;
        btn.onclick = () => {
            bedroomsInput.value = sample.bedrooms;
            bedroomsSlider.value = sample.bedrooms;
            bathroomsInput.value = sample.bathrooms;
            bathroomsSlider.value = sample.bathrooms;
            sqftInput.value = sample.sqft_living;
            sqftSlider.value = sample.sqft_living;
        };
        container.appendChild(btn);
    });
    
    const inputSection = document.querySelector('.input-section');
    inputSection.appendChild(container);
}

// Add sample prediction buttons
addSamplePredictions();