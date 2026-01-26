import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ChevronDown, Github, Menu, Command, Brain, Layout, LogOut, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
    filename?: string;
}

export function Navbar({ filename }: NavbarProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const { user, signOut } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await signOut();
        navigate('/');
    };

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 flex justify-center p-6 pointer-events-none">
            <div className="w-full max-w-5xl bg-black/40 backdrop-blur-xl border border-white/10 shadow-lg shadow-black/20 rounded-full px-6 py-3 flex items-center justify-between pointer-events-auto transition-all duration-300">

                {/* Left: Logo & Links */}
                <div className="flex items-center gap-8">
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

                        {/* Products Dropdown */}
                        <div
                            className="relative group h-full flex items-center"
                            onMouseEnter={() => setActiveDropdown('products')}
                            onMouseLeave={() => setActiveDropdown(null)}
                        >
                            <button className="flex items-center gap-1 hover:text-white transition-colors py-2 focus:outline-none">
                                Products <ChevronDown className={`w-3 h-3 text-gray-500 group-hover:text-white transition-all duration-200 ${activeDropdown === 'products' ? 'rotate-180' : ''}`} />
                            </button>

                            {/* Rich Dropdown */}
                            <AnimatePresence>
                                {activeDropdown === 'products' && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        className="absolute top-full left-0 mt-4 w-80 bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 p-2"
                                    >
                                        <div className="flex flex-col gap-1">
                                            <Link to="/app" className="flex items-start gap-3 p-3 hover:bg-white/5 rounded-xl transition-colors group/item">
                                                <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover/item:bg-indigo-500 group-hover/item:text-white transition-colors">
                                                    <Brain className="w-5 h-5" />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="text-sm font-semibold text-gray-200 group-hover/item:text-white">MindMap Generator</div>
                                                    <div className="text-xs text-gray-500 mt-0.5">Turn PDFs into interactive knowledge graphs</div>
                                                </div>
                                            </Link>

                                            <div className="h-px bg-white/5 my-1 mx-2"></div>

                                            <Link to="#" className="flex items-start gap-3 p-3 hover:bg-white/5 rounded-xl transition-colors group/item opacity-50 cursor-not-allowed">
                                                <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
                                                    <Layout className="w-5 h-5" />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="text-sm font-semibold text-gray-200">Knowledge Dashboard</div>
                                                    <div className="text-xs text-gray-500 mt-0.5">Manage all your maps in one place</div>
                                                </div>
                                            </Link>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <a href="#" className="hover:text-white transition-colors">Docs</a>
                    </div>
                </div>

                {/* Center: Search (Optional - can be hidden on small screens) */}
                <div className="hidden lg:flex flex-1 max-w-sm mx-12">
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
                    ) : user ? (
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold ring-2 ring-white/10">
                                {user.email?.charAt(0).toUpperCase()}
                            </div>
                            <button
                                onClick={handleSignOut}
                                className="hidden md:flex p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-all"
                                title="Sign Out"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <div className="hidden md:flex items-center gap-3">
                            <Link to="/auth" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
                                Sign In
                            </Link>
                            <Link to="/auth">
                                <button className="px-5 py-2 bg-white text-black rounded-full text-xs font-bold hover:bg-gray-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_25px_rgba(255,255,255,0.5)]">
                                    Get Started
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
                        className="absolute top-24 left-4 right-4 bg-[#0a0a0a]/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 p-4 md:hidden z-40 pointer-events-auto"
                    >
                        {/* Mobile Links */}
                        <div className="flex flex-col gap-2 text-gray-400">
                            <Link to="/app" className="px-4 py-3 hover:bg-white/5 hover:text-white rounded-xl transition-all flex items-center gap-3 group">
                                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                                    <Brain className="w-4 h-4" />
                                </div>
                                <div className="flex-1">
                                    <div className="font-semibold text-gray-200">MindMap Generator</div>
                                    <div className="text-xs text-gray-500">Visualize PDFs</div>
                                </div>
                            </Link>
                            <div className="h-px bg-white/10 my-2"></div>

                            {user ? (
                                <div className="space-y-2">
                                    <div className="px-4 py-2 flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold">
                                            {user.email?.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="text-sm text-gray-200 truncate">{user.email}</div>
                                    </div>
                                    <button
                                        onClick={handleSignOut}
                                        className="w-full text-left px-4 py-3 text-red-400 hover:bg-white/5 rounded-xl transition-all flex items-center gap-2"
                                    >
                                        <LogOut className="w-4 h-4" /> Sign Out
                                    </button>
                                </div>
                            ) : (
                                <Link to="/auth" className="w-full">
                                    <button className="w-full px-4 py-3 bg-white text-black rounded-xl text-sm font-bold hover:bg-gray-200 transition-colors text-center">
                                        Sign In / Get Started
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
