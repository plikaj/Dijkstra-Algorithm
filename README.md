# Dijkstra's Shortest Path Algorithm Visualizer

An interactive web-based visualization tool for understanding Dijkstra's shortest path algorithm. Built for a university master's degree advanced algorithms course, this project features a Python Flask backend that implements the algorithm with step-by-step execution tracking, and an interactive frontend using D3.js for real-time graph visualization.

![Dijkstra Algorithm Visualizer](https://img.shields.io/badge/Algorithm-Dijkstra-blue) ![Python](https://img.shields.io/badge/Python-3.8+-green) ![Flask](https://img.shields.io/badge/Flask-3.0.0-lightgrey) ![D3.js](https://img.shields.io/badge/D3.js-v7-orange)

## Features

### Backend (Python Flask)
- **Complete Algorithm Implementation**: Full Dijkstra's algorithm using heap-based priority queue
- **Step-by-Step Tracking**: Captures every iteration for educational visualization
- **RESTful API**: Clean endpoints for graph solving and sample data retrieval
- **Multiple Test Cases**: Pre-configured graphs of varying complexity
- **Error Handling**: Comprehensive validation and error responses

### Frontend (HTML/CSS/JavaScript + D3.js)
- **Interactive Graph Visualization**: Drag, zoom, and pan functionality
- **Step-by-Step Animation**: Play, pause, and navigate through algorithm execution
- **Real-time Updates**: Live display of distances, visited nodes, and current state
- **Responsive Design**: Works on desktop and tablet devices
- **Color-coded States**: Visual distinction for visited, current, path, and special nodes
- **Adjustable Speed**: Control animation playback speed


## Prerequisites

- **Python**: Version 3.8 or higher
- **pip**: Python package installer
- **Modern Web Browser**: Chrome, Firefox, Safari, or Edge (with JavaScript enabled)
- **Internet Connection**: Required for loading D3.js library via CDN

## Installation

### 1. Clone or Download the Project

```bash
cd ~/Desktop

```

### 2. Set Up Python Backend

Navigate to the backend directory and install dependencies:

```bash
cd DijkstraAlgorithm/backend
pip install -r requirements.txt
```

**Dependencies installed:**
- Flask 3.0.0 - Web framework
- flask-cors 4.0.0 - Cross-Origin Resource Sharing support

### 3. Verify Installation

Check that all dependencies are installed:

```bash
python -c "import flask; import flask_cors; print('All dependencies installed successfully!')"
```

## Running the Application

### Step 1: Start the Backend Server

From the `backend` directory:

```bash
python server.py
```


**Keep this terminal window open** - the server must remain running.

### Step 2: Open the Frontend

1. Open a new terminal window
2. Navigate to the frontend directory:

```bash
cd DijkstraAlgorithm/frontend
```

3. Open `index.html` in your web browser:

**Option A - Using Python's HTTP Server (Recommended):**
```bash
python -m http.server 8080
```
Then open your browser to: `http://localhost:8080`



## Usage Guide

### Quick Start

1. **Load a Sample Graph**
   - Click one of the "Load Graph" buttons (Simple, City, or Complex)
   - The graph will be rendered with force-directed layout
   - Recommended start/end nodes will be auto-filled

2. **Select Nodes**
   - Start and end nodes are pre-filled from the sample graph
   - You can edit these to try different paths

3. **Solve the Algorithm**
   - Click "Find Shortest Path" button
   - The algorithm will execute and capture all steps

4. **View Step-by-Step**
   - Use Play/Pause buttons for automatic animation
   - Use Previous/Next buttons for manual stepping
   - Adjust speed slider for faster/slower animation

5. **Analyze Results**
   - View the distances table showing shortest paths to all nodes
   - See visited nodes in order
   - Final shortest path is highlighted in red
   - Total distance is displayed

### Understanding the Visualization

#### Node Colors
- **Gray**: Unvisited nodes
- **Yellow (pulsing)**: Current node being processed
- **Green**: Visited nodes
- **Red**: Nodes in the final shortest path
- **Blue**: Start node
- **Purple**: End node

#### Edge Colors
- **Gray**: Regular edges
- **Red (thick)**: Edges in the final shortest path

### Interactive Features

- **Drag Nodes**: Click and drag any node to reposition it
- **Zoom**: Use mouse wheel to zoom in/out
- **Pan**: Click and drag on empty space to pan the view
- **Speed Control**: Adjust the slider to change animation speed (0.5s to 2.0s per step)
- **Custom Graphs**: Create your own graphs with the Custom Graph Builder panel

## Custom Graph Builder

The application now includes a **Custom Graph Builder** panel on the right side that allows you to create your own graphs:

### How to Use Custom Graph Builder

1. **Set Number of Nodes**: Enter the desired number of nodes (2-15)
2. **Name Your Nodes**: Provide comma-separated names (e.g., "A, B, C, D") or leave blank for default names
3. **Click "Generate Matrix"**: An adjacency matrix form will appear
4. **Enter Weights**: Fill in the matrix with edge weights
   - 0 = no connection
   - Positive numbers = weighted edges
   - Diagonal cells (self-loops) are disabled
   - The graph is undirected, so enter weights on one side only
5. **Click "Load Custom Graph"**: Your graph will be rendered and ready for visualization

### Quick Example Buttons

- **Triangle (3 nodes)**: Pre-configured 3-node triangle graph
- **Square (4 nodes)**: Pre-configured 4-node square graph

These examples help you understand the matrix input format before creating your own.

## Sample Graphs

### 1. Simple Graph (5 nodes)
- **Nodes**: A, B, C, D, E
- **Edges**: 7 connections
- **Purpose**: Basic introduction to the algorithm
- **Recommended Path**: A → E

### 2. City Graph (10 nodes)
- **Nodes**: Seattle, Portland, Eugene, Sacramento, San Francisco, Reno, Boise, Los Angeles, Las Vegas, Phoenix, Salt Lake City
- **Edges**: 15 connections with realistic distances
- **Purpose**: Medium complexity with real-world context
- **Recommended Path**: Seattle → Phoenix

### 3. Complex Graph (12 nodes)
- **Nodes**: N1 through N12
- **Edges**: Multiple paths with varying weights
- **Purpose**: Testing algorithm correctness with complex scenarios
- **Recommended Path**: N1 → N12

## API Documentation

### Backend Endpoints

#### GET `/api/health`
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "message": "Dijkstra Visualizer API is running"
}
```

#### GET `/api/sample-graph`
Retrieve a predefined sample graph.

**Query Parameters:**
- `type` (optional): Graph type - "simple", "city", or "complex" (default: "city")

**Response:**
```json
{
  "graph": {
    "NodeA": [["NodeB", 4], ["NodeC", 2]],
    "NodeB": [["NodeA", 4], ["NodeD", 5]]
  },
  "nodes": ["NodeA", "NodeB", "NodeC", "NodeD"],
  "recommended_start": "NodeA",
  "recommended_end": "NodeD",
  "graph_type": "simple",
  "node_count": 4,
  "edge_count": 3
}
```

#### POST `/api/solve`
Execute Dijkstra's algorithm on a graph.

**Request Body:**
```json
{
  "graph": {
    "A": [["B", 4], ["C", 2]],
    "B": [["A", 4], ["C", 1]]
  },
  "start": "A",
  "end": "C"
}
```

**Response:**
```json
{
  "path_found": true,
  "steps": [
    {
      "step_number": 1,
      "current_node": "A",
      "distances": {"A": 0, "B": 4, "C": 2},
      "visited": ["A"],
      "previous": {"A": null, "B": "A", "C": "A"},
      "priority_queue": [[2, "C"], [4, "B"]],
      "is_complete": false,
      "action": "visiting"
    }
  ],
  "final_path": ["A", "C"],
  "total_distance": 2.0,
  "step_count": 5,
  "start_node": "A",
  "end_node": "C"
}
```

#### POST `/api/validate-graph`
Validate graph structure without solving.

**Request Body:**
```json
{
  "graph": {
    "A": [["B", 4]],
    "B": [["A", 4]]
  }
}
```

**Response:**
```json
{
  "valid": true,
  "node_count": 2,
  "edge_count": 2,
  "nodes": ["A", "B"]
}
```

## Algorithm Explanation

### Dijkstra's Algorithm Overview

Dijkstra's algorithm finds the shortest path between nodes in a weighted graph. It works by:

1. **Initialization**: Set distance to start node as 0, all others as infinity
2. **Selection**: Select unvisited node with smallest known distance
3. **Relaxation**: For each neighbor, calculate distance through current node
4. **Update**: If new distance is shorter, update it and record the path
5. **Repeat**: Mark current node as visited and repeat until target is reached

### Key Data Structures

- **Priority Queue (Min-Heap)**: Efficiently retrieves node with smallest distance - O(log n) operations
- **Distances Dictionary**: Tracks shortest known distance to each node
- **Previous Dictionary**: Records previous node in shortest path for reconstruction
- **Visited Set**: Prevents reprocessing of completed nodes

### Time Complexity

- **With Binary Heap**: O((V + E) log V)
  - V = number of vertices (nodes)
  - E = number of edges
- **Space Complexity**: O(V)

### Why It Works

Dijkstra's algorithm uses a **greedy approach**: it always processes the node with the smallest known distance first. This ensures that when a node is visited, the shortest path to it has been found. The algorithm maintains the invariant that all visited nodes have their final shortest distances computed.

## Educational Use

This visualizer is designed for teaching and learning purposes:

### For Instructors
- Demonstrate algorithm execution step-by-step
- Show how greedy selection leads to optimal solution
- Illustrate priority queue operations
- Compare different graph structures and their solutions

### For Students
- Visual understanding of abstract algorithm
- Trace algorithm execution at your own pace
- Experiment with different graphs and paths
- Verify hand-calculations against implementation

### Suggested Exercises

1. **Basic Understanding**: Load simple graph, trace execution manually on paper, then verify with visualizer
2. **Edge Cases**: Try disconnected graphs, single-node paths, cycles
3. **Performance Analysis**: Compare step counts across different graph types
4. **Algorithm Modification**: Extend the code to implement A* or Bellman-Ford

## Troubleshooting

### Backend Issues

**Problem**: `ModuleNotFoundError: No module named 'flask'`
**Solution**: Install dependencies - `pip install -r requirements.txt`

**Problem**: `Address already in use: Port 5000`
**Solution**: 
```bash
# Find and kill process using port 5000
lsof -ti:5000 | xargs kill -9

# Or change port in server.py:
app.run(host='0.0.0.0', port=5001, debug=True)
# Update API_BASE in controller.js to http://localhost:5001
```

**Problem**: `CORS errors in browser console`
**Solution**: Ensure flask-cors is installed and server.py has `CORS(app)` line

### Frontend Issues

**Problem**: "Failed to fetch" or network errors
**Solution**: 
1. Verify backend server is running
2. Check API_BASE URL in controller.js matches server
3. Ensure firewall allows localhost connections

**Problem**: Graph not rendering
**Solution**:
1. Check browser console for D3.js loading errors
2. Verify internet connection (D3.js loads from CDN)
3. Try loading a sample graph first

**Problem**: Nodes overlapping or flying off screen
**Solution**:
1. Reload the graph
2. Adjust force simulation parameters in visualization.js
3. Manually drag nodes to better positions

## Customization

### Adding Your Own Graphs

Edit `backend/test_data.py`:

```python
MY_CUSTOM_GRAPH = {
    'Node1': [('Node2', 10), ('Node3', 5)],
    'Node2': [('Node1', 10), ('Node3', 2)],
    'Node3': [('Node1', 5), ('Node2', 2)]
}
```

Update `get_graph_by_name()` function to include your graph.

### Customizing Colors

Edit CSS variables in `frontend/styles.css`:

```css
:root {
    --node-visited: #10b981;  /* Change visited node color */
    --node-current: #fbbf24;  /* Change current node color */
    --node-path: #ef4444;     /* Change path node color */
}
```

### Adjusting Graph Layout

Edit force simulation parameters in `frontend/visualization.js`:

```javascript
.force('link', d3.forceLink(links)
    .distance(150))  // Change distance between nodes
.force('charge', d3.forceManyBody()
    .strength(-800))  // Change repulsion strength
```

## Code Structure

### Backend Architecture

- **algorithm.py**: Pure algorithm implementation, independent of Flask
- **server.py**: API layer, handles HTTP requests and responses
- **test_data.py**: Data layer, provides sample graphs

### Frontend Architecture

- **index.html**: Structure and layout
- **styles.css**: Presentation and styling
- **visualization.js**: D3.js rendering (View layer)
- **controller.js**: Business logic and API communication (Controller layer)

### Design Patterns Used

- **MVC Pattern**: Separation of concerns between model (backend), view (visualization.js), and controller (controller.js)
- **RESTful API**: Standard HTTP methods and JSON responses
- **Observer Pattern**: D3.js force simulation updates trigger visual updates
- **State Management**: Centralized state in controller.js

## Performance Considerations

- **Graph Size**: Tested with up to 100 nodes, performance may degrade with larger graphs
- **Animation**: Smooth for graphs up to 20-30 nodes; consider increasing animation speed for larger graphs
- **Browser**: Modern browsers recommended (Chrome 90+, Firefox 88+, Safari 14+)

## Future Enhancements

Potential improvements for advanced students:

1. **Algorithm Variants**: Implement A*, Bellman-Ford, or Floyd-Warshall
2. **Bidirectional Search**: Visualize searching from both start and end
3. **Custom Graph Editor**: Allow users to create graphs in the UI
4. **Performance Metrics**: Display execution time, comparisons, and heap operations
5. **Path Comparison**: Compare multiple algorithms side-by-side
6. **Export/Import**: Save and load custom graphs
7. **Mobile Support**: Optimize for touch interactions

## Contributing

This is an educational project. To extend or modify:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request with detailed description

## License

This project is created for educational purposes as part of a university advanced algorithms course.

## Credits

- **Algorithm**: Edsger W. Dijkstra (1956)
- **Visualization**: D3.js library by Mike Bostock
- **Backend**: Flask framework by Armin Ronacher
- **Project**: Created for Master's Degree Advanced Algorithms Course, 2026

## References

- Dijkstra, E. W. (1959). "A note on two problems in connexion with graphs". Numerische Mathematik. 1: 269–271.
- Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2009). Introduction to Algorithms (3rd ed.). MIT Press.
- [D3.js Documentation](https://d3js.org/)
- [Flask Documentation](https://flask.palletsprojects.com/)

## Contact & Support

For questions or issues:
1. Check the Troubleshooting section above
2. Review browser console for error messages
3. Verify backend server logs
4. Ensure all prerequisites are met

---

**Happy Learning! 🎓**

Master the fundamentals of graph algorithms through interactive visualization.
