"""
Flask REST API Server for Dijkstra's Algorithm Visualization

This server provides endpoints to execute Dijkstra's algorithm and retrieve
step-by-step execution data for frontend visualization.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from algorithm import DijkstraVisualizer
from test_data import CITY_GRAPH, get_graph_by_name, RECOMMENDED_PATHS
import traceback

# Initialize Flask application
app = Flask(__name__)

# Enable CORS to allow frontend communication from different origins
CORS(app)


@app.route('/api/health', methods=['GET'])
def health_check():
    """
    Health check endpoint to verify server is running.
    
    Returns:
        JSON response with status
    """
    return jsonify({'status': 'ok', 'message': 'Dijkstra Visualizer API is running'})


@app.route('/api/sample-graph', methods=['GET'])
def get_sample_graph():
    """
    Get a predefined sample graph for visualization.
    
    Query Parameters:
        type: Graph type ('simple', 'city', or 'complex'). Defaults to 'city'.
    
    Returns:
        JSON response containing the graph, recommended start/end nodes, and graph info
    """
    try:
        graph_type = request.args.get('type', 'city').lower()
        
        # Get the requested graph
        graph = get_graph_by_name(graph_type)
        recommended = RECOMMENDED_PATHS.get(graph_type, {'start': '', 'end': ''})
        
        # Get all nodes for the graph
        nodes = list(graph.keys())
        
        # Count edges
        edge_count = sum(len(neighbors) for neighbors in graph.values()) // 2  # Divide by 2 for undirected
        
        return jsonify({
            'graph': graph,
            'nodes': nodes,
            'recommended_start': recommended['start'],
            'recommended_end': recommended['end'],
            'graph_type': graph_type,
            'node_count': len(nodes),
            'edge_count': edge_count
        })
    
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500


@app.route('/api/solve', methods=['POST'])
def solve_algorithm():
    """
    Execute Dijkstra's algorithm on a provided graph.
    
    Expected JSON body:
        {
            "graph": {node: [(neighbor, weight), ...], ...},
            "start": "start_node_name",
            "end": "end_node_name"
        }
    
    Returns:
        JSON response containing:
        - steps: List of all algorithm steps
        - final_path: The shortest path found
        - total_distance: Total distance of shortest path
        - path_found: Boolean indicating if path exists
    """
    try:
        # Validate request contains JSON data
        if not request.is_json:
            return jsonify({'error': 'Request must be JSON'}), 400
        
        data = request.get_json()
        
        # Validate required fields
        if 'graph' not in data:
            return jsonify({'error': 'Missing required field: graph'}), 400
        if 'start' not in data:
            return jsonify({'error': 'Missing required field: start'}), 400
        if 'end' not in data:
            return jsonify({'error': 'Missing required field: end'}), 400
        
        graph = data['graph']
        start_node = data['start']
        end_node = data['end']
        
        # Validate graph format
        if not isinstance(graph, dict):
            return jsonify({'error': 'Graph must be a dictionary'}), 400
        
        # Convert graph format if needed (handles both list and dict formats)
        converted_graph = {}
        for node, neighbors in graph.items():
            if not isinstance(neighbors, list):
                return jsonify({'error': f'Neighbors for node {node} must be a list'}), 400
            
            converted_neighbors = []
            for neighbor_data in neighbors:
                # Handle both tuple and list formats
                if isinstance(neighbor_data, (list, tuple)) and len(neighbor_data) == 2:
                    neighbor_node, weight = neighbor_data
                    converted_neighbors.append((str(neighbor_node), float(weight)))
                else:
                    return jsonify({'error': f'Invalid neighbor format for node {node}'}), 400
            
            converted_graph[str(node)] = converted_neighbors
        
        # Create visualizer and solve
        visualizer = DijkstraVisualizer(converted_graph)
        path_found = visualizer.solve(str(start_node), str(end_node))
        
        # Get results
        steps = visualizer.get_all_steps()
        final_path = visualizer.get_shortest_path(str(end_node))
        total_distance = visualizer.get_total_distance(str(end_node))
        
        # Convert infinity to null for JSON serialization
        if total_distance == float('infinity'):
            total_distance = None
        
        # Prepare response
        response = {
            'path_found': path_found,
            'steps': steps,
            'final_path': final_path,
            'total_distance': total_distance,
            'step_count': len(steps),
            'start_node': str(start_node),
            'end_node': str(end_node)
        }
        
        return jsonify(response)
    
    except ValueError as e:
        # Handle validation errors (e.g., node not in graph)
        return jsonify({'error': str(e)}), 400
    
    except Exception as e:
        # Handle unexpected errors
        print(f"Error processing request: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'error': f'Server error: {str(e)}'}), 500


@app.route('/api/validate-graph', methods=['POST'])
def validate_graph():
    """
    Validate a graph structure without solving.
    
    Expected JSON body:
        {
            "graph": {node: [(neighbor, weight), ...], ...}
        }
    
    Returns:
        JSON response with validation results
    """
    try:
        if not request.is_json:
            return jsonify({'error': 'Request must be JSON'}), 400
        
        data = request.get_json()
        
        if 'graph' not in data:
            return jsonify({'error': 'Missing required field: graph'}), 400
        
        graph = data['graph']
        
        # Validate graph structure
        if not isinstance(graph, dict):
            return jsonify({'valid': False, 'error': 'Graph must be a dictionary'}), 200
        
        nodes = list(graph.keys())
        edge_count = 0
        
        for node, neighbors in graph.items():
            if not isinstance(neighbors, list):
                return jsonify({'valid': False, 'error': f'Neighbors for node {node} must be a list'}), 200
            
            for neighbor_data in neighbors:
                if not isinstance(neighbor_data, (list, tuple)) or len(neighbor_data) != 2:
                    return jsonify({'valid': False, 'error': f'Invalid neighbor format for node {node}'}), 200
                
                neighbor_node, weight = neighbor_data
                
                # Check if weight is numeric
                try:
                    float(weight)
                except (ValueError, TypeError):
                    return jsonify({'valid': False, 'error': f'Invalid weight for edge {node}->{neighbor_node}'}), 200
                
                edge_count += 1
        
        return jsonify({
            'valid': True,
            'node_count': len(nodes),
            'edge_count': edge_count,
            'nodes': nodes
        })
    
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500


# Error handlers
@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors."""
    return jsonify({'error': 'Endpoint not found'}), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors."""
    return jsonify({'error': 'Internal server error'}), 500


if __name__ == '__main__':
    print("=" * 60)
    print("Dijkstra's Algorithm Visualization API Server")
    print("=" * 60)
    print("Server starting on http://localhost:5001")
    print("\nAvailable endpoints:")
    print("  GET  /api/health          - Health check")
    print("  GET  /api/sample-graph    - Get sample graph")
    print("  POST /api/solve           - Solve algorithm")
    print("  POST /api/validate-graph  - Validate graph structure")
    print("=" * 60)
    print()
    
    # Run Flask development server
    app.run(host='0.0.0.0', port=5001, debug=True)
