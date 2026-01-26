import { Link } from 'react-router-dom';
import { ArrowRight, Brain, MessageSquare, Share2 } from 'lucide-react';
import { BackgroundParticles } from '../components/BackgroundParticles';
import { FeatureCard } from '../components/FeatureCard';
import { Navbar } from '../components/Navbar';
import { motion } from 'framer-motion';

export function LandingPage() {
    return (
        <div className="h-screen w-full flex flex-col relative overflow-hidden bg-background text-white">
            <BackgroundParticles />
            <div className="absolute top-0 -left-4 w-96 h-96 bg-primary/10 rounded-full mix-blend-screen filter blur-3xl opacity-20 pointer-events-none"></div>
            <div className="absolute bottom-0 -right-4 w-96 h-96 bg-secondary/10 rounded-full mix-blend-screen filter blur-3xl opacity-20 pointer-events-none"></div>

            <Navbar />

            <main className="flex-1 relative z-0 w-full h-full overflow-hidden flex items-center justify-center p-6 pt-20">
                <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center h-full max-h-[800px]">

                    {/* Left Column: Hero (Span 6) */}
                    <div className="lg:col-span-6 flex flex-col justify-center space-y-8 z-10 pl-4">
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

                        <div className="flex gap-4">
                            <Link to="/app">
                                <button className="bg-white text-black px-8 py-3 rounded-full font-bold text-sm hover:bg-gray-200 transition-colors flex items-center gap-2 shadow-lg shadow-white/10 group">
                                    Get Started
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </button>
                            </Link>
                            <button className="px-8 py-3 rounded-full font-semibold text-sm border border-white/10 hover:bg-white/5 transition-colors text-white">
                                View Demo
                            </button>
                        </div>

                        <div className="grid grid-cols-3 gap-4 pt-8 border-t border-white/5 w-full max-w-md">
                            <div>
                                <h4 className="text-2xl font-bold text-white">40%</h4>
                                <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Better Retention</p>
                            </div>
                            <div>
                                <h4 className="text-2xl font-bold text-white">10x</h4>
                                <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Faster Reading</p>
                            </div>
                            <div>
                                <h4 className="text-2xl font-bold text-white">0s</h4>
                                <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Setup Time</p>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Workflow Animation (Span 6) */}
                    <div className="hidden lg:flex lg:col-span-6 justify-center items-center h-full relative">
                        {/* Workflow Visual Placeholder */}
                        <div className="relative w-full aspect-square max-w-[550px] bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-3xl border border-white/10 backdrop-blur-sm p-8 flex flex-col gap-6 overflow-hidden">

                            {/* Animated Elements */}
                            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-[80px] -z-10"></div>

                            {/* Workflow Heading */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="text-sm font-semibold text-gray-400">Processing Pipeline</div>
                                <div className="flex gap-1">
                                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                    <div className="text-xs text-green-500 font-mono">Active</div>
                                </div>
                            </div>

                            {/* Step 1: Upload */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 }}
                                className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5"
                            >
                                <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                                    <Share2 className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                    <div className="h-2 w-24 bg-indigo-500/30 rounded mb-2"></div>
                                    <div className="h-1.5 w-16 bg-white/10 rounded"></div>
                                </div>
                                <div className="text-xs text-gray-500 font-mono">PDF</div>
                            </motion.div>

                            {/* Connector */}
                            <div className="mx-auto h-8 w-0.5 bg-gradient-to-b from-white/10 to-white/5"></div>

                            {/* Step 2: Processing (Pulse) */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.4 }}
                                className="relative flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20"
                            >
                                <div className="absolute inset-0 bg-indigo-500/5 animate-pulse rounded-xl"></div>
                                <div className="w-10 h-10 rounded-lg bg-indigo-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/30">
                                    <Brain className="w-5 h-5 animate-spin-slow" />
                                </div>
                                <div className="flex-1">
                                    <div className="h-2 w-32 bg-white/20 rounded mb-2"></div>
                                    <div className="h-1.5 w-48 bg-white/10 rounded"></div>
                                </div>
                            </motion.div>

                            {/* Connector */}
                            <div className="mx-auto h-8 w-0.5 bg-gradient-to-b from-white/5 to-white/10"></div>

                            {/* Step 3: Graph */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.6 }}
                                className="flex-1 rounded-xl bg-black/20 border border-white/5 p-4 relative overflow-hidden"
                            >
                                {/* Mini Graph Visual */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full flex items-center justify-center">
                                    <div className="w-2 h-2 bg-white rounded-full absolute shadow-[0_0_15px_rgba(255,255,255,0.5)]"></div>
                                    <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full absolute -top-8 -left-12"></div>
                                    <div className="w-1.5 h-1.5 bg-purple-400 rounded-full absolute -bottom-6 left-14"></div>
                                    <div className="w-1.5 h-1.5 bg-pink-400 rounded-full absolute top-10 right-8"></div>

                                    {/* Lines */}
                                    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
                                        <line x1="50%" y1="50%" x2="30%" y2="35%" stroke="white" strokeWidth="1" />
                                        <line x1="50%" y1="50%" x2="70%" y2="65%" stroke="white" strokeWidth="1" />
                                        <line x1="50%" y1="50%" x2="65%" y2="30%" stroke="white" strokeWidth="1" />
                                    </svg>
                                </div>
                            </motion.div>

                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
