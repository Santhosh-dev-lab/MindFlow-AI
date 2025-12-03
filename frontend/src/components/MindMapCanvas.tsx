import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { MousePointer2, Move, Plus, Minus, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactFlow, {
    Background,
    Controls,
    MiniMap,
    useNodesState,
    useEdgesState,
    Node,
    Edge,
    Position,
    ConnectionLineType,
    MarkerType,
    Connection,
    addEdge,
    NodeMouseHandler,
    Handle,
    NodeProps
} from 'reactflow';
import 'reactflow/dist/style.css';
import dagre from 'dagre';

// --- Custom Node Component ---
const ExpandableNode = ({ data, id }: NodeProps) => {
    return (
        <div style={data.style} className="relative group">
            <Handle type="target" position={Position.Left} className="!bg-slate-400" />

            <div className="flex flex-col items-center gap-2">
                <span className="pointer-events-none">{data.label}</span>

                {/* Chat Indicator (Hover) */}
                <div className="absolute -top-3 -right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-blue-500 rounded-full p-1 shadow-lg">
                    <MessageSquare size={12} fill="white" className="text-white" />
                </div>
            </div>

            {/* Expand/Collapse Button */}
            {data.hasChildren && (
                <button
                    onClick={(e) => {
                        e.stopPropagation(); // Prevent triggering node click (chat)
                        data.onExpand(id);
                    }}
                    className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-slate-700 border border-slate-500 rounded-full flex items-center justify-center hover:bg-slate-600 transition-colors z-50 cursor-pointer"
                >
                    {data.isExpanded ? (
                        <Minus size={12} className="text-white" />
                    ) : (
                        <Plus size={12} className="text-white" />
                    )}
                </button>
            )}

            <Handle type="source" position={Position.Right} className="!bg-slate-400" />
        </div>
    );
};

const nodeTypes = {
    expandable: ExpandableNode,
};

// --- Layout Logic ---
const nodeWidth = 280;
const nodeHeight = 100;

const getLayoutedElements = (nodes: Node[], edges: Edge[], direction = 'LR') => {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));

    // Compact spacing for better screen utilization
    dagreGraph.setGraph({ rankdir: direction, ranksep: 100, nodesep: 40 });

    nodes.forEach((node) => {
        dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
    });

    edges.forEach((edge) => {
        dagreGraph.setEdge(edge.source, edge.target);
    });

    dagre.layout(dagreGraph);

    const layoutedNodes = nodes.map((node) => {
        const nodeWithPosition = dagreGraph.node(node.id);

        // Safety check if dagre failed to layout a node (e.g. orphan)
        if (!nodeWithPosition) return node;

        return {
            ...node,
            targetPosition: Position.Left,
            sourcePosition: Position.Right,
            position: {
                x: nodeWithPosition.x - nodeWidth / 2,
                y: nodeWithPosition.y - nodeHeight / 2,
            },
        };
    });

    return { nodes: layoutedNodes, edges };
};

interface MindMapCanvasProps {
    initialNodes: Node[];
    initialEdges: Edge[];
    onNodeClick: (node: Node) => void;
}

export const MindMapCanvas: React.FC<MindMapCanvasProps> = ({ initialNodes, initialEdges, onNodeClick }) => {
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [expandedNodeIds, setExpandedNodeIds] = useState<Set<string>>(new Set());
    const [rfInstance, setRfInstance] = useState<any>(null);

    // Initialize: Expand Root by default
    useEffect(() => {
        if (expandedNodeIds.size === 0 && initialNodes.length > 0) {
            const root = initialNodes.find(n => n.type === 'root' || n.id === initialNodes[0]?.id);
            if (root) {
                setExpandedNodeIds(new Set([root.id]));
            }
        }
    }, [initialNodes]);

    const toggleNode = useCallback((nodeId: string) => {
        setExpandedNodeIds(prev => {
            const next = new Set(prev);
            if (next.has(nodeId)) {
                next.delete(nodeId);
            } else {
                next.add(nodeId);
            }
            return next;
        });
    }, []);

    // Calculate Visible Graph based on expansion state
    useEffect(() => {
        if (initialNodes.length === 0) return;

        // 1. Build Adjacency List
        const childrenMap = new Map<string, string[]>();
        initialEdges.forEach(e => {
            const current = childrenMap.get(e.source) || [];
            current.push(e.target);
            childrenMap.set(e.source, current);
        });

        // 2. Traverse to find visible nodes
        const visibleNodeIds = new Set<string>();
        const root = initialNodes.find(n => n.type === 'root' || n.id === initialNodes[0]?.id);

        if (root) {
            const queue = [root.id];
            visibleNodeIds.add(root.id);

            while (queue.length > 0) {
                const parentId = queue.shift()!;
                // If parent is expanded, show its children
                if (expandedNodeIds.has(parentId)) {
                    const children = childrenMap.get(parentId) || [];
                    children.forEach(childId => {
                        visibleNodeIds.add(childId);
                        queue.push(childId); // Continue traversal
                    });
                }
            }
        }

        // 3. Filter Nodes & Edges
        const visibleNodes = initialNodes.filter(n => visibleNodeIds.has(n.id));
        const visibleEdges = initialEdges.filter(e => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target));

        // 4. Apply Styles & Custom Data
        const styledNodes = visibleNodes.map(node => {
            const hasChildren = (childrenMap.get(node.id) || []).length > 0;
            const isExpanded = expandedNodeIds.has(node.id);

            // Base Style
            let style: React.CSSProperties = {
                background: 'linear-gradient(145deg, #1e293b, #0f172a)',
                color: '#f8fafc',
                border: '1px solid #334155',
                borderRadius: '16px',
                padding: '20px',
                fontSize: '16px',
                width: 280,
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 500
            };

            // Type-specific overrides
            if (node.data.label.startsWith("Error:")) {
                style = {
                    ...style,
                    background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
                    border: '2px solid #fca5a5',
                    fontSize: '18px',
                    fontWeight: 700,
                    width: 400,
                    height: 'auto',
                    minHeight: 100,
                    color: '#fee2e2'
                };
            } else if (node.type === 'root') {
                style = {
                    ...style,
                    background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
                    border: '2px solid #a5b4fc',
                    fontSize: '20px',
                    fontWeight: 700,
                    width: 320,
                    height: 120,
                };
            } else if (node.type === 'main') {
                style = {
                    ...style,
                    background: 'linear-gradient(135deg, #334155 0%, #1e293b 100%)',
                    border: '1px solid #38bdf8',
                    fontSize: '18px',
                    fontWeight: 600,
                };
            }

            return {
                ...node,
                type: 'expandable', // Use our custom component
                data: {
                    ...node.data,
                    label: node.data.label,
                    style, // Pass style to component
                    hasChildren,
                    isExpanded,
                    onExpand: toggleNode
                },
                position: node.position || { x: 0, y: 0 }
            };
        });

        // 5. Calculate Layout
        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(styledNodes, visibleEdges);

        setNodes(layoutedNodes);
        setEdges(layoutedEdges.map(edge => ({
            ...edge,
            type: ConnectionLineType.Bezier, // Smoother, organic curves
            markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' },
            style: { stroke: '#94a3b8', strokeWidth: 2 },
            animated: false // Remove distraction
        })));

        // 6. Auto-Center (Fit View) with delay to ensure rendering
        if (rfInstance) {
            setTimeout(() => {
                rfInstance.fitView({ padding: 0.1, duration: 800 });
            }, 50);
        }

    }, [initialNodes, initialEdges, expandedNodeIds, toggleNode, setNodes, setEdges, rfInstance]);

    const onConnect = useCallback((params: Connection) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

    return (
        <div className="w-full h-full bg-slate-900 rounded-xl overflow-hidden border border-gray-700 shadow-2xl relative">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onNodeClick={(_e, node) => onNodeClick(node)}
                onInit={setRfInstance}
                nodeTypes={nodeTypes}
                fitView
                fitViewOptions={{ padding: 0.3, minZoom: 0.5, maxZoom: 2 }}
                minZoom={0.1}
                maxZoom={4}
                panOnScroll
                selectionOnDrag
                panOnDrag={[1, 2]}
                attributionPosition="bottom-right"
            >
                <Background color="#334155" gap={20} size={1} />
                <Controls className="bg-slate-800 border-gray-700 fill-gray-200" />
                <MiniMap
                    nodeColor={(n) => {
                        if (n.data?.style?.background?.includes('#6366f1')) return '#6366f1';
                        return '#64748b';
                    }}
                    className="bg-slate-800 border-gray-700"
                    maskColor="rgba(30, 41, 59, 0.7)"
                />
            </ReactFlow>

            {/* Navigation Hint Overlay - Moved to Top Left */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1, duration: 0.5 }}
                className="absolute top-6 left-6 bg-slate-800/90 backdrop-blur-md text-slate-200 px-4 py-2 rounded-lg border border-slate-700 shadow-xl pointer-events-none z-10 flex flex-col gap-2"
            >
                <div className="flex items-center gap-2">
                    <MousePointer2 className="w-3 h-3 text-primary" />
                    <span className="text-xs font-medium">Click Body to Chat</span>
                </div>
                <div className="flex items-center gap-2">
                    <Plus className="w-3 h-3 text-primary" />
                    <span className="text-xs font-medium">Click +/- to Expand</span>
                </div>
            </motion.div>
        </div>
    );
};
