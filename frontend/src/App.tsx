import { useState, useMemo } from 'react';
import { UploadZone } from './components/UploadZone';
import { MindMapCanvas } from './components/MindMapCanvas';
import { ChatSidebar } from './components/ChatSidebar';
import { uploadPDF, sendChat, cleanupSession, UploadResponse } from './services/api';
import { Node, Edge } from 'reactflow';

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
            {/* Background Gradients */}
            <div className="absolute top-0 -left-4 w-96 h-96 bg-primary/20 rounded-full mix-blend-screen filter blur-3xl opacity-30 animate-blob pointer-events-none"></div>
            <div className="absolute top-0 -right-4 w-96 h-96 bg-secondary/20 rounded-full mix-blend-screen filter blur-3xl opacity-30 animate-blob animation-delay-2000 pointer-events-none"></div>

            {/* Header */}
            <header className="z-10 p-6 flex justify-between items-center glass-panel m-4 rounded-2xl">
                <h1 className="text-2xl font-bold text-gradient">MindFlow AI</h1>
                {uploadData && (
                    <div className="text-sm text-gray-400">
                        Viewing: <span className="text-white font-medium">{uploadData.filename}</span>
                    </div>
                )}
            </header>

            {/* Main Content */}
            <main className="flex-1 relative z-0 p-4 pt-0 h-full overflow-hidden">
                {!uploadData ? (
                    <div className="h-full flex flex-col items-center justify-center">
                        <div className="text-center mb-12">
                            <h2 className="text-4xl font-bold mb-4">Visualize Your Knowledge</h2>
                            <p className="text-gray-400 max-w-md mx-auto">Upload any PDF to instantly generate an interactive mind map and chat with your documents.</p>
                        </div>
                        <UploadZone onUpload={handleUpload} isUploading={isUploading} />
                    </div>
                ) : (
                    <MindMapCanvas
                        initialNodes={initialNodes}
                        initialEdges={initialEdges}
                        onNodeClick={handleNodeClick}
                    />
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
