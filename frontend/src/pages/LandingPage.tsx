import Lottie from 'lottie-react';
import booksStackAnimation from '../../animations/Books-stack.json';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BackgroundParticles } from '../components/BackgroundParticles';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export function LandingPage() {
    return (
        <div className="min-h-screen w-full flex flex-col relative bg-background text-white overflow-x-hidden">
            <BackgroundParticles />
            <div className="absolute top-0 -left-4 w-96 h-96 bg-primary/10 rounded-full mix-blend-screen filter blur-3xl opacity-20 pointer-events-none"></div>
            <div className="absolute bottom-0 -right-4 w-96 h-96 bg-secondary/10 rounded-full mix-blend-screen filter blur-3xl opacity-20 pointer-events-none"></div>

            <Navbar />

            <main className="flex-1 relative z-0 w-full flex items-center justify-center p-6 pt-24 lg:pt-20">
                <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

                    {/* Left Column: Hero (Span 6) */}
                    <div className="lg:col-span-6 flex flex-col justify-center space-y-8 z-10 pl-4 py-8 lg:py-0">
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
                        <div className="w-full max-w-[450px] relative z-10">
                            <Lottie
                                animationData={booksStackAnimation}
                                loop={true}
                                className="w-full h-full drop-shadow-2xl translate-y-[-20px]"
                            />
                            {/* Base Glow - Intense Core */}
                            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-[40%] h-4 bg-indigo-400/80 rounded-[100%] blur-md -z-10"></div>
                            {/* Base Glow - Ambience */}
                            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[70%] h-12 bg-indigo-600/60 rounded-[100%] blur-2xl -z-20"></div>
                        </div>

                        {/* Soft Glow behind animation */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] -z-10"></div>
                    </div>
                </div>
            </main>

            <Footer />
        </div >
    );
}
