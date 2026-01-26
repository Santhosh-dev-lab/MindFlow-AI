import { useState, useMemo } from 'react';
import { UploadZone } from './components/UploadZone';
import { MindMapCanvas } from './components/MindMapCanvas';
import { ChatSidebar } from './components/ChatSidebar';
import { BackgroundParticles } from './components/BackgroundParticles';
import { uploadPDF, sendChat, cleanupSession, UploadResponse } from './services/api';
import { Node, Edge } from 'reactflow';
import { Upload, Brain, MessageSquare, Share2 } from 'lucide-react';
import { FeatureCard } from './components/FeatureCard';

function App() {
    const [uploadData, setUploadData] = useState<UploadResponse | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [activeNode, setActiveNode] = useState<{ id: string; label: string } | null>(null);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const handleUpload = async (file: File) => {
        setIsUploading(true);
        try {
            // Cleanup previous session if exists
            if (uploadData?.session_id) {
                try {
                    await cleanupSession(uploadData.session_id);
                    console.log("Cleaned up previous session:", uploadData.session_id);
                } catch (e) {
                    console.warn("Failed to cleanup previous session", e);
                }
            }

            const data = await uploadPDF(file);
            setUploadData(data);
        } catch (error) {
            console.error("Upload failed", error);
            let errorMessage = "Upload failed. Please try again.";
            if (error instanceof Error) {
                // @ts-ignore
                if (error.response && error.response.data && error.response.data.detail) {
                    // @ts-ignore
                    errorMessage = `Upload failed: ${error.response.data.detail}`;
                } else {
                    errorMessage = error.message;
                }
            }
            alert(errorMessage);
        } finally {
            setIsUploading(false);
        }
    };

    const handleNodeClick = (node: Node) => {
        setActiveNode({ id: node.id, label: node.data.label });
        setIsChatOpen(true);
    };

    const handleSendMessage = async (message: string) => {
        if (!uploadData || !activeNode) return "Error: No active session.";
        return await sendChat(uploadData.session_id, activeNode.label, message);
    };

    // Transform API graph data to React Flow format
    const initialNodes: Node[] = useMemo(() => (uploadData?.graph?.nodes || []).map((n, i) => ({
        id: n.id,
        type: i === 0 ? 'root' : n.type === 'main' ? 'main' : 'default', // Map API types to React Flow types
        data: { label: n.label },
        position: { x: 0, y: 0 }, // Position will be handled by dagre
        style: n.type === 'root' ? { background: '#6366f1', color: 'white', border: 'none' } : undefined
    })), [uploadData]);

    const initialEdges: Edge[] = useMemo(() => (uploadData?.graph?.edges || []).map((e, i) => ({
        id: `e${i}`,
        source: e.source,
        target: e.target,
        label: e.label,
        animated: true,
        type: 'smoothstep',
    })), [uploadData]);

    return (
        <div className="h-screen w-full flex flex-col relative overflow-hidden bg-background text-white">
            {/* Background Gradients & Particles */}
            <BackgroundParticles />
            <div className="absolute top-0 -left-4 w-96 h-96 bg-primary/10 rounded-full mix-blend-screen filter blur-3xl opacity-20 pointer-events-none"></div>
            <div className="absolute bottom-0 -right-4 w-96 h-96 bg-secondary/10 rounded-full mix-blend-screen filter blur-3xl opacity-20 pointer-events-none"></div>

            {/* Minimal Navbar */}
            <nav className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-8 py-6 pointer-events-none">
                <div className="flex items-center gap-2 pointer-events-auto">
                    <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <Brain className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-bold text-xl tracking-tight text-white/90">MindFlow</span>
                </div>

                <div className="pointer-events-auto flex gap-4">
                    <a href="https://github.com" target="_blank" className="p-2 rounded-full hover:bg-white/10 text-white/60 hover:text-white transition-colors">
                        <Share2 className="w-5 h-5" />
                    </a>
                    <button className="bg-white text-black px-5 py-2 rounded-full text-sm font-semibold hover:bg-gray-200 transition-colors shadow-lg">
                        {uploadData ? 'New Chat' : 'Get Started'}
                    </button>
                </div>
            </nav>

            {/* Main Content */}
            <main className="flex-1 relative z-0 w-full h-full overflow-hidden flex items-center justify-center p-6 pt-20">
                {!uploadData ? (
                    <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center h-full max-h-[800px]">

                        {/* Left Column: Hero & Upload (Span 7) */}
                        <div className="lg:col-span-7 flex flex-col justify-center space-y-8 z-10 pl-4">
                            <div className="space-y-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium w-fit animate-fade-in">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                                    </span>
                                    AI Interaction V1.0
                                </div>
                                <h1 className="text-5xl lg:text-7xl font-bold tracking-tight leading-[1.1]">
                                    Visualize <br />
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                                        Knowledge.
                                    </span>
                                </h1>
                                <p className="text-gray-400 text-lg max-w-lg leading-relaxed">
                                    Stop scrolling through endless PDFs. Turn documents into
                                    interactive mind maps and chat with them instantly.
                                </p>
                            </div>

                            {/* Upload Area */}
                            <div className="w-full max-w-xl">
                                <UploadZone onUpload={handleUpload} isUploading={isUploading} />
                                <div className="mt-4 flex items-center gap-4 text-xs text-gray-500">
                                    <span className="flex items-center gap-1"><Upload className="w-3 h-3" /> Drag & Drop</span>
                                    <span className="w-1 h-1 rounded-full bg-gray-700"></span>
                                    <span>PDF up to 30MB</span>
                                    <span className="w-1 h-1 rounded-full bg-gray-700"></span>
                                    <span>Secure Processing</span>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Features (Span 5) */}
                        <div className="hidden lg:flex lg:col-span-5 flex-col justify-center gap-4 border-l border-white/5 pl-12 h-full max-h-[600px]">
                            <div className="mb-4">
                                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Why MindFlow?</h3>
                            </div>

                            <FeatureCard
                                icon={Brain}
                                title="Cognitive Mapping"
                                description="AI extracts structural pillars from your book, creating a navigable knowledge graph instead of linear text."
                                delay={0.2}
                                variant="compact"
                            />
                            <FeatureCard
                                icon={MessageSquare}
                                title="Contextual Chat"
                                description="Ask questions and get answers grounded in the specific node you are selecting."
                                delay={0.3}
                                variant="compact"
                            />
                            <FeatureCard
                                icon={Share2}
                                title="Zero-Loss Retention"
                                description="Visual learning increases retention by 40%. See the big picture and the details simultaneously."
                                delay={0.4}
                                variant="compact"
                            />

                            {/* Decorative visual */}
                            <div className="mt-8 p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                    <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                </div>
                                <div className="space-y-2 opacity-50">
                                    <div className="h-2 bg-gray-600 rounded w-3/4"></div>
                                    <div className="h-2 bg-gray-600 rounded w-1/2"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="w-full h-full">
                        <MindMapCanvas
                            initialNodes={initialNodes}
                            initialEdges={initialEdges}
                            onNodeClick={handleNodeClick}
                        />
                    </div>
                )}
            </main>

            <ChatSidebar
                isOpen={isChatOpen}
                onClose={() => setIsChatOpen(false)}
                activeNode={activeNode}
                onSendMessage={handleSendMessage}
            />
        </div>
    );
}

export default App;
