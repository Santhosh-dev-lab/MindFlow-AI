import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronDown, Github, Menu, Command } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface NavbarProps {
    filename?: string;
}

export function Navbar({ filename }: NavbarProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 flex justify-center p-6 pointer-events-none">
            <div className="w-full max-w-5xl bg-black/40 backdrop-blur-xl border border-white/10 shadow-lg shadow-black/20 rounded-full px-6 py-3 flex items-center justify-between pointer-events-auto transition-all duration-300">

                {/* Left: Logo & Links */}
                <div className="flex items-center gap-6">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-3 pr-6 border-r border-white/10">
                        <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-indigo-500/20">
                            M
                        </div>
                        <span className="font-bold text-lg tracking-tight text-white/90 hidden sm:block">MindFlow</span>
                        <span className="text-[10px] text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-full font-medium border border-indigo-500/20">v1.2</span>
                    </Link>

                    {/* Desktop Links */}
                    <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-400">
                        <div className="relative group">
                            <button className="flex items-center gap-1 hover:text-white transition-colors py-2">
                                Products <ChevronDown className="w-3 h-3 text-gray-500 group-hover:text-white group-hover:rotate-180 transition-all duration-200" />
                            </button>
                            {/* Simple Dropdown Hover */}
                            <div className="absolute top-full left-0 mt-2 w-48 bg-[#0a0a0a] border border-white/10 rounded-xl shadow-xl overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-left z-50">
                                <Link to="/app" className="block px-4 py-3 hover:bg-white/5 text-gray-300 hover:text-white transition-colors">
                                    <div className="font-semibold text-sm">MindMap Generator</div>
                                    <div className="text-xs text-gray-500">Visualize PDFs instantly</div>
                                </Link>
                            </div>
                        </div>
                        <a href="#" className="hover:text-white transition-colors">Docs</a>
                        <a href="#" className="hover:text-white transition-colors">Roadmap</a>
                        <div className="flex items-center gap-1 cursor-pointer hover:text-white transition-colors group">
                            Resources <ChevronDown className="w-3 h-3 text-gray-500 group-hover:text-white group-hover:rotate-180 transition-all duration-200" />
                        </div>
                    </div>
                </div>

                {/* Center: Search (Optional - can be hidden on small screens) */}
                <div className="hidden lg:flex flex-1 max-w-sm mx-8">
                    <div className="w-full bg-white/5 border border-white/10 rounded-full px-4 py-1.5 flex items-center gap-2 group focus-within:bg-white/10 focus-within:border-indigo-500/50 focus-within:ring-1 focus-within:ring-indigo-500/20 transition-all">
                        <Search className="w-3.5 h-3.5 text-gray-500 group-focus-within:text-indigo-400 transition-colors" />
                        <input
                            type="text"
                            placeholder="Quick search..."
                            className="bg-transparent border-none outline-none text-sm text-gray-300 w-full placeholder:text-gray-600 focus:placeholder:text-gray-500"
                        />
                        <div className="flex items-center gap-0.5 bg-white/10 border border-white/5 rounded px-1.5 py-0.5 text-[10px] text-gray-400 font-medium">
                            <Command className="w-2 h-2" />K
                        </div>
                    </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-3">
                    {filename ? (
                        <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-indigo-500/10 text-indigo-300 rounded-full border border-indigo-500/20 text-xs font-semibold">
                            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse"></span>
                            {filename}
                        </div>
                    ) : (
                        <div className="hidden md:block">
                            <Link to="/app">
                                <button className="px-4 py-1.5 bg-white text-black rounded-full text-xs font-bold hover:bg-gray-200 transition-colors">
                                    Launch App
                                </button>
                            </Link>
                        </div>
                    )}

                    <div className="w-px h-6 bg-white/10 mx-1 hidden sm:block"></div>

                    <a href="https://github.com" target="_blank" className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-all">
                        <Github className="w-4 h-4" />
                    </a>

                    <button className="md:hidden p-2 text-gray-400 hover:text-white" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                        <Menu className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Mobile Menu AnimatePresence */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-24 left-4 right-4 bg-[#0a0a0a]/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 p-4 md:hidden z-40"
                    >
                        {/* Mobile Links */}
                        <div className="flex flex-col gap-2 text-gray-400">
                            <Link to="/app" className="px-4 py-3 hover:bg-white/5 hover:text-white rounded-xl transition-all flex items-center justify-between group">
                                Products <ChevronDown className="w-4 h-4 -rotate-90 group-hover:rotate-0 transition-transform" />
                            </Link>
                            <a href="#" className="px-4 py-3 hover:bg-white/5 hover:text-white rounded-xl transition-all">Docs</a>
                            <a href="#" className="px-4 py-3 hover:bg-white/5 hover:text-white rounded-xl transition-all">Roadmap</a>
                            <div className="h-px bg-white/10 my-2"></div>
                            {filename ? (
                                <div className="px-4 py-2 text-xs text-indigo-400 font-medium flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></span>
                                    Viewing: {filename}
                                </div>
                            ) : (
                                <Link to="/app" className="w-full">
                                    <button className="w-full px-4 py-3 bg-white text-black rounded-xl text-sm font-bold hover:bg-gray-200 transition-colors text-center">
                                        Launch App
                                    </button>
                                </Link>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
