"""
Sample graph test cases for Dijkstra's algorithm visualization.

This module contains three different graph configurations for testing:
1. SIMPLE_GRAPH: Basic 5-node graph for introductory demonstrations
2. CITY_GRAPH: 10-node graph representing city connections
3. COMPLEX_GRAPH: 12-node graph with multiple paths for algorithm validation
"""

# Simple 5-node graph for basic demonstrations
SIMPLE_GRAPH = {
    'A': [('B', 4), ('C', 2)],
    'B': [('A', 4), ('C', 1), ('D', 5)],
    'C': [('A', 2), ('B', 1), ('D', 8), ('E', 10)],
    'D': [('B', 5), ('C', 8), ('E', 2), ('A', 7)],
    'E': [('C', 10), ('D', 2)]
}

# 10-node city graph with realistic weighted connections
# Nodes represent cities, weights represent travel distances/times
CITY_GRAPH = {
    'Seattle': [('Portland', 173), ('Spokane', 279)],
    'Portland': [('Seattle', 173), ('Eugene', 110), ('Sacramento', 586)],
    'Spokane': [('Seattle', 279), ('Boise', 390)],
    'Eugene': [('Portland', 110), ('Sacramento', 428)],
    'Sacramento': [('Portland', 586), ('Eugene', 428), ('SanFrancisco', 86), ('Reno', 133)],
    'SanFrancisco': [('Sacramento', 86), ('LosAngeles', 383), ('Reno', 218)],
    'Reno': [('Sacramento', 133), ('SanFrancisco', 218), ('LasVegas', 447), ('Boise', 515)],
    'Boise': [('Spokane', 390), ('Reno', 515), ('SaltLake', 340)],
    'LosAngeles': [('SanFrancisco', 383), ('LasVegas', 270), ('Phoenix', 373)],
    'LasVegas': [('LosAngeles', 270), ('Reno', 447), ('Phoenix', 297)],
    'Phoenix': [('LosAngeles', 373), ('LasVegas', 297)],
    'SaltLake': [('Boise', 340)]
}

# Complex 12-node graph with multiple possible paths
# Tests algorithm correctness with various edge weights
COMPLEX_GRAPH = {
    'N1': [('N2', 7), ('N3', 9), ('N6', 14)],
    'N2': [('N1', 7), ('N3', 10), ('N4', 15)],
    'N3': [('N1', 9), ('N2', 10), ('N4', 11), ('N6', 2)],
    'N4': [('N2', 15), ('N3', 11), ('N5', 6)],
    'N5': [('N4', 6), ('N6', 9), ('N7', 8), ('N9', 5)],
    'N6': [('N1', 14), ('N3', 2), ('N5', 9), ('N8', 10)],
    'N7': [('N5', 8), ('N8', 4), ('N10', 12)],
    'N8': [('N6', 10), ('N7', 4), ('N9', 7), ('N11', 6)],
    'N9': [('N5', 5), ('N8', 7), ('N10', 3), ('N12', 11)],
    'N10': [('N7', 12), ('N9', 3), ('N11', 8), ('N12', 9)],
    'N11': [('N8', 6), ('N10', 8), ('N12', 5)],
    'N12': [('N9', 11), ('N10', 9), ('N11', 5)]
}


def get_graph_by_name(graph_name: str):
    """
    Retrieve a graph by its name.
    
    Args:
        graph_name: Name of the graph ('simple', 'city', or 'complex')
        
    Returns:
        The requested graph dictionary
        
    Raises:
        ValueError: If graph_name is not recognized
    """
    graphs = {
        'simple': SIMPLE_GRAPH,
        'city': CITY_GRAPH,
        'complex': COMPLEX_GRAPH
    }
    
    if graph_name.lower() not in graphs:
        raise ValueError(f"Unknown graph name: {graph_name}. Available: {list(graphs.keys())}")
    
    return graphs[graph_name.lower()]


def get_all_graph_names():
    """
    Get list of all available graph names.
    
    Returns:
        List of graph names
    """
    return ['simple', 'city', 'complex']


# Recommended start/end nodes for each graph
RECOMMENDED_PATHS = {
    'simple': {'start': 'A', 'end': 'E'},
    'city': {'start': 'Seattle', 'end': 'Phoenix'},
    'complex': {'start': 'N1', 'end': 'N12'}
}
