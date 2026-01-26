import Lottie from 'lottie-react';
import signupAnimation from '../../animations/signup.json';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { Loader2, Mail, Lock, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AuthPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                navigate('/app');
            } else {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                });
                if (error) throw error;
                alert('Check your email for the confirmation link!');
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex bg-[#F1F5F2] relative overflow-hidden">

            {/* Left Side - Form (Left Side with Pale Sage BG) */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative z-10 bg-[#F1F5F2]">
                <Link to="/" className="absolute top-8 left-8 text-slate-500 hover:text-slate-900 flex items-center gap-2 transition-colors font-medium">
                    <ArrowLeft className="w-4 h-4" /> Back to Home
                </Link>

                <div className="w-full max-w-md space-y-8">
                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold text-slate-900">{isLogin ? 'Welcome back' : 'Create an account'}</h2>
                        <p className="text-slate-500">
                            {isLogin ? 'Enter your credentials to access your account' : 'Enter your email to get started'}
                        </p>
                    </div>

                    <form onSubmit={handleAuth} className="space-y-5">
                        {error && (
                            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-slate-700">Email</label>
                                <div className="relative group">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-[#0F3543] transition-colors" />
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full bg-white border border-slate-200 rounded-lg py-3 pl-10 pr-4 text-slate-900 placeholder:text-slate-400 focus:border-[#0F3543] focus:ring-1 focus:ring-[#0F3543] outline-none transition-all shadow-sm group-hover:border-slate-300"
                                        placeholder="name@example.com"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-slate-700">Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-[#0F3543] transition-colors" />
                                    <input
                                        type="password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-white border border-slate-200 rounded-lg py-3 pl-10 pr-4 text-slate-900 placeholder:text-slate-400 focus:border-[#0F3543] focus:ring-1 focus:ring-[#0F3543] outline-none transition-all shadow-sm group-hover:border-slate-300"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-[#0F3543] text-white font-bold py-3.5 rounded-lg hover:bg-[#164252] transition-colors flex items-center justify-center gap-2 shadow-lg shadow-[#0F3543]/20 hover:shadow-[#0F3543]/30 transform hover:-translate-y-0.5 active:translate-y-0"
                        >
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isLogin ? 'Sign In' : 'Sign Up')}
                        </button>
                    </form>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-300"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-[#F1F5F2] text-slate-500">Or</span>
                        </div>
                    </div>

                    <div className="text-center text-sm">
                        <span className="text-slate-500">{isLogin ? "Don't have an account?" : "Already have an account?"}</span>
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className="ml-2 text-[#0F3543] hover:underline font-bold"
                        >
                            {isLogin ? 'Sign up' : 'Sign in'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Right Side - Visual (Dark Teal with Light Green Card) */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-[#0F3543] items-center justify-center p-12 overflow-hidden rounded-bl-[60px] rounded-tl-[60px] shadow-2xl z-20 ml-[-20px]">
                {/* Decorative squares inspired by reference */}
                <div className="absolute top-0 right-0 w-full h-full overflow-hidden pointer-events-none">
                    {/* Top Right Cluster */}
                    <div className="absolute -top-10 -right-10 w-64 h-64 bg-[#144354] rounded-[40px] rotate-12 opacity-50"></div>
                    <div className="absolute top-20 right-20 w-16 h-16 bg-white/5 rounded-2xl rotate-45"></div>
                    <div className="absolute top-10 right-40 w-12 h-12 bg-white/5 rounded-xl -rotate-12"></div>
                    <div className="absolute -top-5 right-1/4 w-24 h-24 bg-white/5 rounded-3xl rotate-6"></div>
                    <div className="absolute top-1/3 -right-10 w-40 h-40 bg-white/5 rounded-[40px] -rotate-12"></div>

                    {/* Bottom Left Cluster */}
                    <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-[#144354] rounded-[40px] -rotate-12 opacity-50"></div>
                    <div className="absolute bottom-20 left-20 w-16 h-16 bg-white/5 rounded-2xl rotate-12"></div>
                    <div className="absolute bottom-10 left-40 w-12 h-12 bg-white/5 rounded-xl -rotate-45"></div>
                    <div className="absolute -bottom-5 left-1/4 w-24 h-24 bg-white/5 rounded-3xl -rotate-6"></div>
                    <div className="absolute bottom-1/3 -left-10 w-40 h-40 bg-white/5 rounded-[40px] rotate-12"></div>

                    {/* Blurs */}
                    <div className="absolute bottom-20 left-10 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
                </div>

                <div className="relative z-10 w-full max-w-lg text-center">
                    <div className="bg-[#e0f2f1] backdrop-blur-sm border border-emerald-500/10 rounded-3xl p-8 mb-8 shadow-2xl">
                        <Lottie
                            animationData={signupAnimation}
                            loop={true}
                            className="w-full h-auto drop-shadow-xl"
                        />
                    </div>

                    <h1 className="text-3xl font-bold leading-tight text-white mb-4">
                        Visualizing Knowledge.
                    </h1>
                    <p className="text-slate-300 text-lg">
                        Welcome to MindFlow. Efficiently turn documents into clear, navigable mind maps with ease.
                    </p>
                </div>
            </div>
        </div>
    );
}
