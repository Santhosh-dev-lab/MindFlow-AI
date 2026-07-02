import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

interface ChatSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    activeNode: { id: string; label: string } | null;
    onSendMessage: (message: string) => Promise<string>;
}

const TypewriterMessage: React.FC<{ content: string; isAnimated: boolean }> = ({ content, isAnimated }) => {
    const [displayedContent, setDisplayedContent] = useState("");

    useEffect(() => {
        if (!isAnimated) {
            setDisplayedContent(content);
            return;
        }

        let i = 0;
        setDisplayedContent("");
        const intervalId = setInterval(() => {
            setDisplayedContent(content.substring(0, i));
            i += 2; // Speed up slightly by doing 2 chars at a time
            if (i > content.length + 2) {
                clearInterval(intervalId);
                setDisplayedContent(content);
            }
        }, 15);

        return () => clearInterval(intervalId);
    }, [content, isAnimated]);

    return (
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
                h1: ({ node, ...props }) => <h1 className="text-2xl font-bold mb-4 mt-6 text-white" {...props} />,
                h2: ({ node, ...props }) => <h2 className="text-xl font-bold mb-3 mt-5 text-white border-b border-gray-700 pb-2" {...props} />,
                h3: ({ node, ...props }) => <h3 className="text-lg font-bold mb-2 mt-4 text-white" {...props} />,
                h4: ({ node, ...props }) => <h4 className="text-base font-bold mb-2 mt-3 text-white" {...props} />,
                strong: ({ node, ...props }) => <strong className="font-bold text-white" {...props} />,
                hr: ({ node, ...props }) => <hr className="my-5 border-gray-600" {...props} />,
                a: ({ node, ...props }) => <a className="text-primary hover:text-indigo-400 hover:underline transition-colors" {...props} />,
                blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-primary pl-4 italic text-gray-400 my-4 bg-slate-900/50 py-2 rounded-r-lg" {...props} />,
                p: ({ node, ...props }) => <p className="mb-4 leading-relaxed last:mb-0" {...props} />,
                ul: ({ node, ...props }) => <ul className="list-disc ml-6 mb-5 space-y-1" {...props} />,
                ol: ({ node, ...props }) => <ol className="list-decimal ml-6 mb-5 space-y-1" {...props} />,
                li: ({ node, ...props }) => <li className="mb-1 text-gray-300" {...props} />,
                code: ({ node, inline, ...props }: any) => inline ? <code className="bg-slate-900 border border-gray-700 rounded px-1.5 py-0.5 text-pink-300 font-mono text-xs" {...props} /> : <code className="block bg-slate-900 rounded-md p-4 my-4 overflow-x-auto font-mono text-sm border border-gray-700 text-gray-200" {...props} />,
                pre: ({ node, ...props }) => <pre className="bg-transparent m-0 p-0" {...props} />,
                table: ({ node, ...props }) => <div className="overflow-x-auto mb-5 my-4"><table className="w-full border-collapse border border-gray-700 rounded-lg text-sm" {...props} /></div>,
                thead: ({ node, ...props }) => <thead className="bg-slate-900/80" {...props} />,
                tbody: ({ node, ...props }) => <tbody className="bg-slate-800/50" {...props} />,
                tr: ({ node, ...props }) => <tr className="border-b border-gray-700 last:border-none hover:bg-slate-700/30 transition-colors" {...props} />,
                th: ({ node, ...props }) => <th className="border-r border-gray-700 last:border-none px-4 py-3 text-left font-semibold text-gray-200 whitespace-nowrap" {...props} />,
                td: ({ node, ...props }) => <td className="border-r border-gray-700 last:border-none px-4 py-3 text-gray-300" {...props} />,
            }}
        >
            {displayedContent}
        </ReactMarkdown>
    );
};

export const ChatSidebar: React.FC<ChatSidebarProps> = ({ isOpen, onClose, activeNode, onSendMessage }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (activeNode) {
            setMessages([{ role: 'assistant', content: `Hi! Ask me anything about "${activeNode.label}".` }]);
        }
    }, [activeNode]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMsg = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setIsLoading(true);

        try {
            const response = await onSendMessage(userMsg);
            setMessages(prev => [...prev, { role: 'assistant', content: response }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, something went wrong." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="fixed right-0 top-0 h-full w-[38rem] max-w-[100vw] bg-slate-900 border-l border-gray-700 shadow-2xl z-50 flex flex-col"
                >
                    {/* Header */}
                    <div className="p-4 border-b border-gray-700 flex justify-between items-center bg-slate-800/50 backdrop-blur-md">
                        <div className="flex items-center gap-2">
                            <Bot className="w-5 h-5 text-primary" />
                            <h3 className="font-semibold text-lg">{activeNode?.label || "Chat"}</h3>
                        </div>
                        <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >


                                <div
                                    className={`max-w-[95%] p-5 rounded-2xl text-[15px] leading-relaxed shadow-lg ${msg.role === 'user'
                                        ? 'bg-primary text-white rounded-br-none'
                                        : 'bg-slate-800 text-gray-200 rounded-bl-none border border-gray-700'
                                        }`}
                                >
                                    <div className="w-full break-words">
                                        {msg.role === 'assistant' ? (
                                            <TypewriterMessage content={msg.content} isAnimated={idx === messages.length - 1} />
                                        ) : (
                                            <TypewriterMessage content={msg.content} isAnimated={false} />
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-slate-800 p-3 rounded-2xl rounded-bl-none border border-gray-700">
                                    <div className="flex gap-1">
                                        <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
                                        <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100"></span>
                                        <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200"></span>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <form onSubmit={handleSubmit} className="p-4 border-t border-gray-700 bg-slate-800/30">
                        <div className="relative">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ask a question..."
                                className="w-full bg-slate-950 border border-gray-700 rounded-full py-3 px-4 pr-12 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || isLoading}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary rounded-full text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </div>
                    </form>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
