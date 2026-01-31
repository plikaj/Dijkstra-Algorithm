
let svg, g, simulation;
let nodes = [];
let links = [];
let nodeElements, linkElements, linkLabelElements;
let currentGraph = null;
let width = 800;
let height = 600;


function initializeSVG() {
    svg = d3.select('#graph-svg');
    
    // Get actual dimensions
    const container = document.querySelector('#graph-svg');
    if (container) {
        width = container.clientWidth || 800;
        height = container.clientHeight || 600;
    }
    
    // Clear any existing content
    svg.selectAll('*').remove();
    
    // Create main group for zoom/pan
    g = svg.append('g');
    
    // Add zoom behavior
    const zoom = d3.zoom()
        .scaleExtent([0.3, 3])  // Min and max zoom levels
        .on('zoom', (event) => {
            g.attr('transform', event.transform);
        });
    
    svg.call(zoom);
    
    // Add arrow markers for directed edges (optional, currently using undirected)
    svg.append('defs').append('marker')
        .attr('id', 'arrowhead')
        .attr('viewBox', '-0 -5 10 10')
        .attr('refX', 25)
        .attr('refY', 0)
        .attr('orient', 'auto')
        .attr('markerWidth', 8)
        .attr('markerHeight', 8)
        .append('svg:path')
        .attr('d', 'M 0,-5 L 10,0 L 0,5')
        .attr('fill', '#999');
}

/**
 * Render a graph from adjacency list format
 * @param {Object} graphData - Graph in format {node: [(neighbor, weight), ...]}
 */
function renderGraph(graphData) {
    if (!graphData || Object.keys(graphData).length === 0) {
        console.error('Invalid graph data');
        return;
    }
    
    currentGraph = graphData;
    
    // Initialize SVG if not already done
    if (!svg) {
        initializeSVG();
    }
    
    // Clear existing elements
    g.selectAll('*').remove();
    
    // Convert graph data to D3 format
    const graphNodes = Object.keys(graphData);
    nodes = graphNodes.map(node => ({
        id: node,
        label: node
    }));
    
    // Create links from adjacency list
    links = [];
    const addedEdges = new Set();  // Track edges to avoid duplicates in undirected graphs
    
    graphNodes.forEach(source => {
        graphData[source].forEach(([target, weight]) => {
            // Create unique edge ID to avoid duplicates
            const edgeId = [source, target].sort().join('-');
            
            if (!addedEdges.has(edgeId)) {
                links.push({
                    source: source,
                    target: target,
                    weight: weight
                });
                addedEdges.add(edgeId);
            }
        });
    });
    
    console.log(`Rendering graph with ${nodes.length} nodes and ${links.length} links`);
    
    // Create force simulation for automatic layout
    simulation = d3.forceSimulation(nodes)
        .force('link', d3.forceLink(links)
            .id(d => d.id)
            .distance(150))  // Distance between connected nodes
        .force('charge', d3.forceManyBody()
            .strength(-800))  // Repulsion between nodes
        .force('center', d3.forceCenter(width / 2, height / 2))
        .force('collision', d3.forceCollide().radius(40));  // Prevent node overlap
    
    // Create link elements (edges)
    linkElements = g.append('g')
        .selectAll('line')
        .data(links)
        .enter()
        .append('line')
        .attr('class', 'link')
        .attr('stroke-width', 2);
    
    // Create link labels (edge weights)
    linkLabelElements = g.append('g')
        .selectAll('text')
        .data(links)
        .enter()
        .append('text')
        .attr('class', 'link-label')
        .text(d => d.weight);
    
    // Create node elements (vertices)
    const nodeGroups = g.append('g')
        .selectAll('g')
        .data(nodes)
        .enter()
        .append('g')
        .attr('class', 'node default')
        .call(d3.drag()
            .on('start', dragStarted)
            .on('drag', dragged)
            .on('end', dragEnded));
    
    // Add circles for nodes
    nodeGroups.append('circle')
        .attr('r', 25)
        .attr('fill', '#9ca3af');
    
    // Add labels for nodes
    nodeGroups.append('text')
        .text(d => d.label)
        .attr('fill', '#fff')
        .attr('font-size', '12px')
        .attr('font-weight', 'bold');
    
    nodeElements = nodeGroups;
    
    // Update positions on each simulation tick
    simulation.on('tick', () => {
        // Update link positions
        linkElements
            .attr('x1', d => d.source.x)
            .attr('y1', d => d.source.y)
            .attr('x2', d => d.target.x)
            .attr('y2', d => d.target.y);
        
        // Update link label positions (midpoint of edge)
        linkLabelElements
            .attr('x', d => (d.source.x + d.target.x) / 2)
            .attr('y', d => (d.source.y + d.target.y) / 2);
        
        // Update node positions
        nodeElements.attr('transform', d => `translate(${d.x},${d.y})`);
    });
    
    // Let simulation run for a bit then slow it down
    setTimeout(() => {
        simulation.alphaDecay(0.05);
    }, 1000);
}

/**
 * Update visualization based on current algorithm step
 * @param {Object} stepData - Step data containing current_node, visited, distances, etc.
 * @param {Array} finalPath - Array of node IDs in the final shortest path (optional)
 * @param {String} startNode - Start node ID
 * @param {String} endNode - End node ID
 */
function updateVisualization(stepData, finalPath = [], startNode = null, endNode = null) {
    if (!nodeElements) return;
    
    const currentNode = stepData.current_node;
    const visitedNodes = stepData.visited || [];
    const isComplete = stepData.is_complete;
    
    // Update node colors based on their state
    nodeElements
        .transition()
        .duration(500)
        .attr('class', d => {
            const nodeId = d.id;
            let classes = ['node'];
            
            // Prioritize path highlighting if algorithm is complete
            if (isComplete && finalPath.includes(nodeId)) {
                classes.push('path');
            }
            // Start and end nodes always get their special colors
            else if (nodeId === startNode) {
                classes.push('start');
            }
            else if (nodeId === endNode) {
                classes.push('end');
            }
            // Current node being processed
            else if (nodeId === currentNode) {
                classes.push('current');
            }
            // Visited nodes
            else if (visitedNodes.includes(nodeId)) {
                classes.push('visited');
            }
            // Default unvisited nodes
            else {
                classes.push('default');
            }
            
            return classes.join(' ');
        });
    
    // Update link colors to highlight path edges
    if (isComplete && finalPath.length > 1) {
        linkElements
            .transition()
            .duration(500)
            .attr('class', d => {
                // Check if this edge is part of the final path
                const sourceId = typeof d.source === 'object' ? d.source.id : d.source;
                const targetId = typeof d.target === 'object' ? d.target.id : d.target;
                
                for (let i = 0; i < finalPath.length - 1; i++) {
                    const pathNode1 = finalPath[i];
                    const pathNode2 = finalPath[i + 1];
                    
                    if ((sourceId === pathNode1 && targetId === pathNode2) ||
                        (sourceId === pathNode2 && targetId === pathNode1)) {
                        return 'link path';
                    }
                }
                
                return 'link';
            });
    } else {
        // Reset all links to default
        linkElements.attr('class', 'link');
    }
}

/**
 * Highlight the final shortest path on the graph
 * @param {Array} pathArray - Array of node IDs forming the path
 */
function highlightPath(pathArray) {
    if (!nodeElements || !linkElements || pathArray.length === 0) return;
    
    // Highlight nodes in path
    nodeElements
        .transition()
        .duration(500)
        .attr('class', d => {
            if (pathArray.includes(d.id)) {
                return 'node path';
            }
            return nodeElements.filter(n => n.id === d.id).attr('class');
        });
    
    // Highlight edges in path
    linkElements
        .transition()
        .duration(500)
        .attr('class', d => {
            const sourceId = typeof d.source === 'object' ? d.source.id : d.source;
            const targetId = typeof d.target === 'object' ? d.target.id : d.target;
            
            for (let i = 0; i < pathArray.length - 1; i++) {
                if ((sourceId === pathArray[i] && targetId === pathArray[i + 1]) ||
                    (sourceId === pathArray[i + 1] && targetId === pathArray[i])) {
                    return 'link path';
                }
            }
            return 'link';
        });
}

/**
 * Reset visualization to initial state
 */
function resetVisualization() {
    if (!nodeElements) return;
    
    // Reset all nodes to default state
    nodeElements
        .transition()
        .duration(300)
        .attr('class', 'node default');
    
    // Reset all links to default
    if (linkElements) {
        linkElements
            .transition()
            .duration(300)
            .attr('class', 'link');
    }
}

/**
 * Clear the entire graph
 */
function clearGraph() {
    if (g) {
        g.selectAll('*').remove();
    }
    
    if (simulation) {
        simulation.stop();
    }
    
    nodes = [];
    links = [];
    nodeElements = null;
    linkElements = null;
    linkLabelElements = null;
    currentGraph = null;
    
    // Show instructions again
    const instructions = document.getElementById('graph-instructions');
    if (instructions) {
        instructions.style.display = 'block';
    }
}

/**
 * Drag event handlers for interactive node movement
 */
function dragStarted(event, d) {
    if (!event.active) simulation.alphaTarget(0.3).restart();
    d.fx = d.x;
    d.fy = d.y;
}

function dragged(event, d) {
    d.fx = event.x;
    d.fy = event.y;
}

function dragEnded(event, d) {
    if (!event.active) simulation.alphaTarget(0);
    // Keep node fixed at dragged position
    // To allow free movement after drag, uncomment the following:
    // d.fx = null;
    // d.fy = null;
}

/**
 * Get the current graph data
 * @returns {Object} Current graph
 */
function getCurrentGraph() {
    return currentGraph;
}

/**
 * Export functions for use in controller
 */
// Functions are already globally accessible, but we can explicitly attach to window if needed
window.visualization = {
    initializeSVG,
    renderGraph,
    updateVisualization,
    highlightPath,
    resetVisualization,
    clearGraph,
    getCurrentGraph
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeSVG();
});
