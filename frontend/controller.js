/**
 * Controller Module - API Communication and UI Event Handling
 * Manages the interaction between user controls, backend API, and visualization
 */

// Configuration
const API_BASE = 'http://localhost:5001';

// State management
let algorithmSteps = [];
let currentStepIndex = 0;
let isPlaying = false;
let animationInterval = null;
let animationSpeed = 1000; // milliseconds
let currentStartNode = null;
let currentEndNode = null;
let finalPath = [];
let totalDistance = null;

/**
 * Initialize event listeners when page loads
 */
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    console.log('Dijkstra Visualizer Controller Initialized');
});

/**
 * Set up all event listeners for UI controls
 */
function setupEventListeners() {
    // Algorithm control buttons
    document.getElementById('solve-btn').addEventListener('click', solveAlgorithm);
    document.getElementById('play-btn').addEventListener('click', playAnimation);
    document.getElementById('pause-btn').addEventListener('click', pauseAnimation);
    document.getElementById('prev-step-btn').addEventListener('click', previousStep);
    document.getElementById('next-step-btn').addEventListener('click', nextStep);
    document.getElementById('reset-btn').addEventListener('click', resetVisualization);
    
    // Custom graph builder
    document.getElementById('generate-matrix-btn').addEventListener('click', generateMatrix);
    document.getElementById('load-custom-graph-btn').addEventListener('click', loadCustomGraph);
    
    // Enter key support for input fields
    document.getElementById('start-node').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') solveAlgorithm();
    });
    document.getElementById('end-node').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') solveAlgorithm();
    });
}

/**
 * Load a sample graph from the backend
 * @param {string} graphType - Type of graph ('simple', 'city', or 'complex')
 */
async function loadSampleGraph(graphType = 'city') {
    try {
        showMessage('Loading graph...', 'info');
        
        const response = await fetch(`${API_BASE}/api/sample-graph?type=${graphType}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error);
        }
        
        // Render the graph
        renderGraph(data.graph);
        
        // Set recommended start and end nodes
        document.getElementById('start-node').value = data.recommended_start || '';
        document.getElementById('end-node').value = data.recommended_end || '';
        
        // Reset algorithm state
        resetAlgorithmState();
        
        showMessage(`Loaded ${graphType} graph (${data.node_count} nodes, ${data.edge_count} edges)`, 'success');
        
        console.log(`Loaded ${graphType} graph:`, data);
        
    } catch (error) {
        console.error('Error loading sample graph:', error);
        showMessage(`Error loading graph: ${error.message}`, 'error');
    }
}

/**
 * Solve Dijkstra's algorithm with current inputs
 */
async function solveAlgorithm() {
    try {
        // Get input values
        const startNode = document.getElementById('start-node').value.trim();
        const endNode = document.getElementById('end-node').value.trim();
        
        console.log('Solving algorithm:', { startNode, endNode });
        
        // Validate inputs
        if (!startNode || !endNode) {
            showMessage('Please enter both start and end nodes', 'error');
            return;
        }
        
        // Get current graph
        const graph = getCurrentGraph();
        console.log('Current graph:', graph);
        
        if (!graph) {
            showMessage('Please load a graph first', 'error');
            return;
        }
        
        // Validate nodes exist in graph
        if (!graph[startNode]) {
            showMessage(`Start node "${startNode}" not found in graph`, 'error');
            return;
        }
        if (!graph[endNode]) {
            showMessage(`End node "${endNode}" not found in graph`, 'error');
            return;
        }
        
        showMessage('Solving...', 'info');
        
        // Disable solve button while processing
        document.getElementById('solve-btn').disabled = true;
        
        console.log('Sending request to API...');
        
        // Call backend API
        const response = await fetch(`${API_BASE}/api/solve`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                graph: graph,
                start: startNode,
                end: endNode
            })
        });
        
        console.log('Response status:', response.status);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('Server error response:', errorText);
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Response data:', data);
        
        if (data.error) {
            throw new Error(data.error);
        }
        
        // Store results
        algorithmSteps = data.steps;
        finalPath = data.final_path;
        totalDistance = data.total_distance;
        currentStartNode = startNode;
        currentEndNode = endNode;
        currentStepIndex = 0;
        
        console.log('Algorithm results stored:', {
            steps: algorithmSteps.length,
            path: finalPath,
            distance: totalDistance
        });
        
        // Enable animation controls
        enableAnimationControls(true);
        
        // Show first step
        displayStep(0);
        
        if (data.path_found) {
            const distanceText = totalDistance !== null ? totalDistance.toFixed(2) : '∞';
            showMessage(`Path found! Distance: ${distanceText} (${data.step_count} steps)`, 'success');
        } else {
            showMessage('No path exists between these nodes', 'error');
        }
        
        console.log('Algorithm solved successfully');
        
    } catch (error) {
        console.error('Error solving algorithm:', error);
        showMessage(`Error: ${error.message}`, 'error');
    } finally {
        document.getElementById('solve-btn').disabled = false;
    }
}

/**
 * Play animation automatically
 */
function playAnimation() {
    if (algorithmSteps.length === 0) {
        showMessage('Please solve the algorithm first', 'error');
        return;
    }
    
    isPlaying = true;
    document.getElementById('play-btn').disabled = true;
    document.getElementById('pause-btn').disabled = false;
    
    // Start interval to advance steps
    animationInterval = setInterval(() => {
        if (currentStepIndex < algorithmSteps.length - 1) {
            nextStep();
        } else {
            // Reached end, stop playing
            pauseAnimation();
        }
    }, animationSpeed);
}

/**
 * Pause animation
 */
function pauseAnimation() {
    isPlaying = false;
    document.getElementById('play-btn').disabled = false;
    document.getElementById('pause-btn').disabled = true;
    
    if (animationInterval) {
        clearInterval(animationInterval);
        animationInterval = null;
    }
}

/**
 * Go to next step
 */
function nextStep() {
    if (algorithmSteps.length === 0) {
        showMessage('Please solve the algorithm first', 'error');
        return;
    }
    
    if (currentStepIndex < algorithmSteps.length - 1) {
        currentStepIndex++;
        displayStep(currentStepIndex);
    } else {
        showMessage('Already at final step', 'info');
    }
}

/**
 * Go to previous step
 */
function previousStep() {
    if (algorithmSteps.length === 0) {
        showMessage('Please solve the algorithm first', 'error');
        return;
    }
    
    if (currentStepIndex > 0) {
        currentStepIndex--;
        displayStep(currentStepIndex);
    } else {
        showMessage('Already at first step', 'info');
    }
}

/**
 * Display a specific algorithm step
 * @param {number} stepIndex - Index of step to display
 */
function displayStep(stepIndex) {
    if (stepIndex < 0 || stepIndex >= algorithmSteps.length) return;
    
    const step = algorithmSteps[stepIndex];
    
    // Update visualization
    updateVisualization(step, finalPath, currentStartNode, currentEndNode);
    
    // Update info panel
    updateInfoPanel(step, stepIndex);
    
    // Enable/disable navigation buttons
    document.getElementById('prev-step-btn').disabled = stepIndex === 0;
    document.getElementById('next-step-btn').disabled = stepIndex === algorithmSteps.length - 1;
}

/**
 * Update the information panel with current step data
 * @param {Object} stepData - Current step data
 * @param {number} stepIndex - Current step index
 */
function updateInfoPanel(stepData, stepIndex) {
    // Update step counter
    document.getElementById('current-step').textContent = `${stepIndex + 1} / ${algorithmSteps.length}`;
    
    // Update current node
    document.getElementById('current-node').textContent = stepData.current_node || 'None';
    
    // Update action description
    const action = formatAction(stepData.action);
    document.getElementById('current-action').textContent = action;
    
    // Update distances table
    updateDistancesTable(stepData.distances, stepData.previous);
    
    // Update visited nodes
    updateVisitedNodes(stepData.visited);
    
    // Update final path (only show when complete)
    if (stepData.is_complete && finalPath.length > 0) {
        updateFinalPathDisplay();
    } else {
        document.getElementById('final-path').innerHTML = '<span class="no-data">Not yet calculated</span>';
        document.getElementById('total-distance').textContent = '-';
    }
}

/**
 * Format action string for display
 * @param {string} action - Action identifier
 * @returns {string} Formatted action description
 */
function formatAction(action) {
    if (!action) return 'Initializing';
    
    if (action === 'initialization') return 'Initializing algorithm';
    if (action === 'visiting') return 'Processing current node';
    if (action === 'complete') return 'Algorithm complete!';
    if (action === 'no_path') return 'No path found';
    if (action.startsWith('updated_')) {
        const node = action.replace('updated_', '');
        return `Updated distance to ${node}`;
    }
    
    return action;
}

/**
 * Update the distances table
 * @param {Object} distances - Distance values for all nodes
 * @param {Object} previous - Previous node mapping
 */
function updateDistancesTable(distances, previous) {
    const tbody = document.getElementById('distances-tbody');
    tbody.innerHTML = '';
    
    if (!distances || Object.keys(distances).length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="no-data">No data available</td></tr>';
        return;
    }
    
    // Sort nodes by distance
    const sortedNodes = Object.keys(distances).sort((a, b) => {
        const distA = (distances[a] === null || distances[a] === Infinity) ? Number.MAX_VALUE : distances[a];
        const distB = (distances[b] === null || distances[b] === Infinity) ? Number.MAX_VALUE : distances[b];
        return distA - distB;
    });
    
    sortedNodes.forEach(node => {
        const row = tbody.insertRow();
        
        // Node name
        const cellNode = row.insertCell(0);
        cellNode.textContent = node;
        cellNode.style.fontWeight = 'bold';
        
        // Distance
        const cellDistance = row.insertCell(1);
        const distance = distances[node];
        cellDistance.textContent = (distance === null || distance === Infinity) ? '∞' : distance.toFixed(2);
        
        // Previous node
        const cellPrevious = row.insertCell(2);
        cellPrevious.textContent = previous[node] || '-';
    });
}

/**
 * Update visited nodes display
 * @param {Array} visitedNodes - Array of visited node IDs
 */
function updateVisitedNodes(visitedNodes) {
    const container = document.getElementById('visited-nodes');
    
    if (!visitedNodes || visitedNodes.length === 0) {
        container.innerHTML = '<span class="no-data">None</span>';
        return;
    }
    
    container.innerHTML = visitedNodes
        .map(node => `<span class="node-badge">${node}</span>`)
        .join('');
}

/**
 * Update final path display
 */
function updateFinalPathDisplay() {
    const pathContainer = document.getElementById('final-path');
    
    if (!finalPath || finalPath.length === 0) {
        pathContainer.innerHTML = '<span class="no-data">No path found</span>';
        document.getElementById('total-distance').textContent = '∞';
        return;
    }
    
    // Create path visualization with arrows
    const pathHTML = finalPath
        .map((node, index) => {
            if (index < finalPath.length - 1) {
                return `<strong>${node}</strong><span class="path-arrow">→</span>`;
            }
            return `<strong>${node}</strong>`;
        })
        .join('');
    
    pathContainer.innerHTML = pathHTML;
    
    // Update total distance
    if (totalDistance !== null && totalDistance !== Infinity) {
        document.getElementById('total-distance').textContent = totalDistance.toFixed(2);
    } else {
        document.getElementById('total-distance').textContent = '∞';
    }
}

/**
 * Reset visualization and algorithm state
 */
function resetVisualization() {
    // Pause any playing animation
    pauseAnimation();
    
    // Reset state
    resetAlgorithmState();
    
    // Reset visualization
    window.visualization.resetVisualization();
    
    // Clear info panel
    clearInfoPanel();
    
    showMessage('Visualization reset', 'info');
}

/**
 * Reset algorithm state variables
 */
function resetAlgorithmState() {
    algorithmSteps = [];
    currentStepIndex = 0;
    isPlaying = false;
    currentStartNode = null;
    currentEndNode = null;
    finalPath = [];
    totalDistance = null;
    
    if (animationInterval) {
        clearInterval(animationInterval);
        animationInterval = null;
    }
    
    enableAnimationControls(false);
}

/**
 * Clear information panel
 */
function clearInfoPanel() {
    document.getElementById('current-step').textContent = '0 / 0';
    document.getElementById('current-node').textContent = '-';
    document.getElementById('current-action').textContent = '-';
    
    const tbody = document.getElementById('distances-tbody');
    tbody.innerHTML = '<tr><td colspan="3" class="no-data">No data available</td></tr>';
    
    document.getElementById('visited-nodes').innerHTML = '<span class="no-data">None</span>';
    document.getElementById('final-path').innerHTML = '<span class="no-data">Not yet calculated</span>';
    document.getElementById('total-distance').textContent = '-';
}

/**
 * Enable or disable animation controls
 * @param {boolean} enabled - Whether to enable controls
 */
function enableAnimationControls(enabled) {
    document.getElementById('play-btn').disabled = !enabled;
    document.getElementById('pause-btn').disabled = true;
    document.getElementById('prev-step-btn').disabled = !enabled;
    document.getElementById('next-step-btn').disabled = !enabled;
}

/**
 * Show a message to the user
 * @param {string} message - Message text
 * @param {string} type - Message type ('success', 'error', 'info')
 */
function showMessage(message, type = 'info') {
    // Remove any existing messages
    hideMessages();
    
    let messageElement;
    if (type === 'error') {
        messageElement = document.getElementById('error-message');
    } else if (type === 'success') {
        messageElement = document.getElementById('success-message');
    } else {
        // For info messages, use success element with different styling
        messageElement = document.getElementById('success-message');
    }
    
    messageElement.textContent = message;
    messageElement.style.display = 'block';
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
        hideMessages();
    }, 3000);
}

/**
 * Hide all messages
 */
function hideMessages() {
    document.getElementById('error-message').style.display = 'none';
    document.getElementById('success-message').style.display = 'none';
}

/**
 * Export functions for testing/debugging
 */
window.controller = {
    loadSampleGraph,
    solveAlgorithm,
    playAnimation,
    pauseAnimation,
    nextStep,
    previousStep,
    resetVisualization,
    showMessage
};

/**
 * Generate adjacency matrix input form
 */
function generateMatrix() {
    const numNodes = parseInt(document.getElementById('num-nodes').value);
    
    if (numNodes < 2 || numNodes > 15) {
        showMessage('Please enter between 2 and 15 nodes', 'error');
        return;
    }
    
    const nodeNamesInput = document.getElementById('node-names').value.trim();
    let nodeNames;
    
    if (nodeNamesInput) {
        nodeNames = nodeNamesInput.split(',').map(n => n.trim()).filter(n => n);
        if (nodeNames.length !== numNodes) {
            showMessage(`Please enter exactly ${numNodes} node names`, 'error');
            return;
        }
    } else {
        // Generate default names
        nodeNames = Array.from({length: numNodes}, (_, i) => String.fromCharCode(65 + i));
        document.getElementById('node-names').value = nodeNames.join(', ');
    }
    
    const container = document.getElementById('matrix-container');
    container.innerHTML = '';
    
    const table = document.createElement('table');
    table.className = 'matrix-table';
    
    // Header row
    const thead = table.createTHead();
    const headerRow = thead.insertRow();
    headerRow.insertCell(); // Empty corner cell
    nodeNames.forEach(name => {
        const th = document.createElement('th');
        th.textContent = name;
        headerRow.appendChild(th);
    });
    
    // Data rows
    const tbody = table.createTBody();
    nodeNames.forEach((fromNode, i) => {
        const row = tbody.insertRow();
        const headerCell = document.createElement('th');
        headerCell.textContent = fromNode;
        row.appendChild(headerCell);
        
        nodeNames.forEach((toNode, j) => {
            const cell = row.insertCell();
            const input = document.createElement('input');
            input.type = 'number';
            input.min = '0';
            input.step = '0.1';
            input.value = '0';
            input.dataset.from = i;
            input.dataset.to = j;
            
            // Disable diagonal (self-loops)
            if (i === j) {
                input.disabled = true;
                input.style.backgroundColor = '#e5e7eb';
            }
            
            cell.appendChild(input);
        });
    });
    
    container.appendChild(table);
    document.getElementById('load-custom-graph-btn').disabled = false;
}

/**
 * Load custom graph from matrix
 */
function loadCustomGraph() {
    try {
        const nodeNamesInput = document.getElementById('node-names').value.trim();
        const nodeNames = nodeNamesInput.split(',').map(n => n.trim()).filter(n => n);
        
        const inputs = document.querySelectorAll('.matrix-table input:not(:disabled)');
        const graph = {};
        
        // Initialize graph
        nodeNames.forEach(name => {
            graph[name] = [];
        });
        
        // Build graph from matrix
        inputs.forEach(input => {
            const from = parseInt(input.dataset.from);
            const to = parseInt(input.dataset.to);
            const weight = parseFloat(input.value);
            
            if (weight > 0) {
                const fromNode = nodeNames[from];
                const toNode = nodeNames[to];
                
                // Add edge (undirected graph - add both directions)
                if (!graph[fromNode].some(([n, w]) => n === toNode)) {
                    graph[fromNode].push([toNode, weight]);
                }
                if (!graph[toNode].some(([n, w]) => n === fromNode)) {
                    graph[toNode].push([fromNode, weight]);
                }
            }
        });
        
        // Validate graph has edges
        const edgeCount = Object.values(graph).reduce((sum, neighbors) => sum + neighbors.length, 0) / 2;
        if (edgeCount === 0) {
            showMessage('Please add at least one connection (non-zero weight)', 'error');
            return;
        }
        
        // Render the graph
        renderGraph(graph);
        
        // Set first and last nodes as start/end
        document.getElementById('start-node').value = nodeNames[0];
        document.getElementById('end-node').value = nodeNames[nodeNames.length - 1];
        
        // Reset algorithm state
        resetAlgorithmState();
        
        // Enable solve button
        document.getElementById('solve-btn').disabled = false;
        
        showMessage(`Custom graph loaded (${nodeNames.length} nodes, ${edgeCount} edges)`, 'success');
        
    } catch (error) {
        console.error('Error loading custom graph:', error);
        showMessage(`Error: ${error.message}`, 'error');
    }
}

console.log('Controller module loaded');
