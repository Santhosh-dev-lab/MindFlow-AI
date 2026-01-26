import { useState, useMemo } from 'react';
import { UploadZone } from '../components/UploadZone';
import { MindMapCanvas } from '../components/MindMapCanvas';
import { ChatSidebar } from '../components/ChatSidebar';
import { uploadPDF, sendChat, cleanupSession, UploadResponse } from '../services/api';
import { Node, Edge } from 'reactflow';
import { Upload, Brain, MessageSquare, Share2 } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { BackgroundParticles } from '../components/BackgroundParticles';

export function ProductPage() {
    const [uploadData, setUploadData] = useState<UploadResponse | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [activeNode, setActiveNode] = useState<{ id: string; label: string } | null>(null);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const handleUpload = async (file: File) => {
        setIsUploading(true);
        try {
            if (uploadData?.session_id) {
                try {
                    await cleanupSession(uploadData.session_id);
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
                if (error.response?.data?.detail) {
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

    const initialNodes: Node[] = useMemo(() => (uploadData?.graph?.nodes || []).map((n, i) => ({
        id: n.id,
        type: i === 0 ? 'root' : n.type === 'main' ? 'main' : 'default',
        data: { label: n.label },
        position: { x: 0, y: 0 },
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
            <BackgroundParticles />
            <div className="absolute top-0 -left-4 w-96 h-96 bg-primary/10 rounded-full mix-blend-screen filter blur-3xl opacity-20 pointer-events-none"></div>
            <div className="absolute bottom-0 -right-4 w-96 h-96 bg-secondary/10 rounded-full mix-blend-screen filter blur-3xl opacity-20 pointer-events-none"></div>

            <Navbar filename={uploadData?.filename} />

            <main className="flex-1 relative z-0 w-full h-full overflow-hidden flex items-center justify-center p-6 pt-20">
                {!uploadData ? (
                    <div className="w-full max-w-4xl flex flex-col items-center gap-8 z-10 animate-fade-in">
                        <div className="text-center space-y-4">
                            <h2 className="text-3xl font-bold tracking-tight">Upload Document</h2>
                            <p className="text-gray-400 max-w-lg">
                                Drag and drop your PDF to generate a mind map. The AI will analyze structural pillars and create an interactive graph.
                            </p>
                        </div>

                        <div className="w-full max-w-xl">
                            <UploadZone onUpload={handleUpload} isUploading={isUploading} />
                            <div className="mt-4 flex items-center justify-center gap-4 text-xs text-gray-500">
                                <span className="flex items-center gap-1"><Upload className="w-3 h-3" /> Drag & Drop</span>
                                <span className="w-1 h-1 rounded-full bg-gray-700"></span>
                                <span>PDF up to 30MB</span>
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
