"""
Dijkstra's Shortest Path Algorithm Implementation with Step-by-Step Visualization Support

This module provides a comprehensive implementation of Dijkstra's algorithm that captures
every iteration step for visualization purposes.
"""

import heapq
from typing import Dict, List, Tuple, Set, Optional, Any


class DijkstraVisualizer:
    """
    A class that implements Dijkstra's shortest path algorithm with detailed step tracking.
    
    The algorithm finds the shortest path between two nodes in a weighted graph by:
    1. Starting from the source node with distance 0
    2. Always processing the unvisited node with the smallest known distance
    3. Updating distances to neighbors if a shorter path is found
    4. Tracking each step for visualization purposes
    """
    
    def __init__(self, graph: Dict[str, List[Tuple[str, float]]]):
        """
        Initialize the DijkstraVisualizer with a graph.
        
        Args:
            graph: Adjacency list representation where keys are node names and 
                   values are lists of (neighbor, weight) tuples.
                   Example: {'A': [('B', 4), ('C', 2)], 'B': [('C', 1)]}
        """
        self.graph = graph
        self.steps = []  # Store all algorithm steps for visualization
        self.distances = {}  # Current shortest distances from start to each node
        self.previous = {}  # Previous node in shortest path
        self.visited = set()  # Set of visited nodes
        self.start_node = None
        self.end_node = None
        
    def solve(self, start_node: str, end_node: str) -> bool:
        """
        Execute Dijkstra's algorithm from start_node to end_node.
        
        Args:
            start_node: The starting node for pathfinding
            end_node: The destination node
            
        Returns:
            True if a path was found, False otherwise
            
        Raises:
            ValueError: If start_node or end_node is not in the graph
        """
        # Validate input nodes
        if start_node not in self.graph:
            raise ValueError(f"Start node '{start_node}' not found in graph")
        if end_node not in self.graph:
            raise ValueError(f"End node '{end_node}' not found in graph")
        
        self.start_node = start_node
        self.end_node = end_node
        self.steps = []
        self.visited = set()
        
        # Initialize distances: start node is 0, all others are infinity
        self.distances = {node: float('infinity') for node in self.graph}
        self.distances[start_node] = 0
        
        # Initialize previous nodes (for path reconstruction)
        self.previous = {node: None for node in self.graph}
        
        # Priority queue: (distance, node)
        # heapq maintains a min-heap, so smallest distance is always at index 0
        priority_queue = [(0, start_node)]
        
        # Capture initial state before algorithm starts
        self._capture_step(
            current_node=None,
            priority_queue=priority_queue.copy(),
            is_complete=False,
            action="initialization"
        )
        
        # Main algorithm loop: continue until queue is empty or end node is visited
        while priority_queue:
            # Extract node with minimum distance from priority queue
            current_distance, current_node = heapq.heappop(priority_queue)
            
            # Skip if we've already visited this node (duplicate in queue)
            if current_node in self.visited:
                continue
            
            # Mark current node as visited
            self.visited.add(current_node)
            
            # Capture step after visiting current node, before processing neighbors
            self._capture_step(
                current_node=current_node,
                priority_queue=priority_queue.copy(),
                is_complete=False,
                action="visiting"
            )
            
            # If we reached the end node, we can stop
            if current_node == end_node:
                self._capture_step(
                    current_node=current_node,
                    priority_queue=priority_queue.copy(),
                    is_complete=True,
                    action="complete"
                )
                return True
            
            # Examine all neighbors of current node
            if current_node in self.graph:
                for neighbor, weight in self.graph[current_node]:
                    # Skip if neighbor already visited
                    if neighbor in self.visited:
                        continue
                    
                    # Calculate new distance through current node
                    new_distance = current_distance + weight
                    
                    # Update if new path is shorter
                    if new_distance < self.distances[neighbor]:
                        self.distances[neighbor] = new_distance
                        self.previous[neighbor] = current_node
                        
                        # Add to priority queue with updated distance
                        heapq.heappush(priority_queue, (new_distance, neighbor))
                        
                        # Capture step after updating neighbor's distance
                        self._capture_step(
                            current_node=current_node,
                            priority_queue=priority_queue.copy(),
                            is_complete=False,
                            action=f"updated_{neighbor}"
                        )
        
        # Queue is empty but end node not reached - no path exists
        self._capture_step(
            current_node=None,
            priority_queue=[],
            is_complete=True,
            action="no_path"
        )
        return False
    
    def _capture_step(self, current_node: Optional[str], priority_queue: List[Tuple[float, str]], 
                      is_complete: bool, action: str) -> None:
        """
        Capture the current state of the algorithm for visualization.
        
        Args:
            current_node: The node currently being processed
            priority_queue: Current state of the priority queue
            is_complete: Whether the algorithm has completed
            action: Description of the action being performed
        """
        # Convert infinity to None for JSON serialization
        serializable_distances = {
            node: None if dist == float('infinity') else dist 
            for node, dist in self.distances.items()
        }
        
        step = {
            'step_number': len(self.steps) + 1,
            'current_node': current_node,
            'distances': serializable_distances,
            'visited': list(self.visited),
            'previous': self.previous.copy(),
            'priority_queue': [(dist, node) for dist, node in priority_queue],
            'is_complete': is_complete,
            'action': action
        }
        self.steps.append(step)
    
    def get_all_steps(self) -> List[Dict[str, Any]]:
        """
        Get all captured algorithm steps.
        
        Returns:
            List of step dictionaries containing algorithm state at each iteration
        """
        return self.steps
    
    def get_shortest_path(self, end_node: str) -> List[str]:
        """
        Reconstruct the shortest path from start to end node.
        
        Args:
            end_node: The destination node
            
        Returns:
            List of nodes representing the shortest path, or empty list if no path exists
        """
        # Check if end node is reachable
        if self.distances.get(end_node) == float('infinity'):
            return []
        
        # Reconstruct path by following previous nodes backwards
        path = []
        current = end_node
        
        while current is not None:
            path.append(current)
            current = self.previous.get(current)
        
        # Reverse to get path from start to end
        path.reverse()
        return path
    
    def get_total_distance(self, end_node: str) -> float:
        """
        Get the total distance of the shortest path to end_node.
        
        Args:
            end_node: The destination node
            
        Returns:
            The shortest distance, or infinity if no path exists
        """
        return self.distances.get(end_node, float('infinity'))


if __name__ == "__main__":
    # Example usage and testing
    test_graph = {
        'A': [('B', 4), ('C', 2)],
        'B': [('A', 4), ('C', 1), ('D', 5)],
        'C': [('A', 2), ('B', 1), ('D', 8), ('E', 10)],
        'D': [('B', 5), ('C', 8), ('E', 2)],
        'E': [('C', 10), ('D', 2)]
    }
    
    visualizer = DijkstraVisualizer(test_graph)
    found = visualizer.solve('A', 'E')
    
    print(f"Path found: {found}")
    print(f"Shortest path: {visualizer.get_shortest_path('E')}")
    print(f"Total distance: {visualizer.get_total_distance('E')}")
    print(f"Total steps captured: {len(visualizer.get_all_steps())}")
