import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface FeatureCardProps {
    icon: LucideIcon;
    title: string;
    description: string;
    delay: number;
    variant?: 'default' | 'compact';
}

export function FeatureCard({ icon: Icon, title, description, delay, variant = 'default' }: FeatureCardProps) {
    if (variant === 'compact') {
        return (
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: delay }}
                className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors group"
            >
                <div className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 p-2 rounded-lg shrink-0 group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-5 h-5 text-indigo-400 group-hover:text-white transition-colors" />
                </div>
                <div>
                    <h3 className="font-semibold text-white group-hover:text-indigo-200 transition-colors">{title}</h3>
                    <p className="text-gray-400 text-xs leading-relaxed mt-1">{description}</p>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: delay }}
            className="glass-panel p-6 rounded-xl hover:bg-white/5 transition-colors cursor-default group border border-white/10 hover:border-indigo-500/30"
        >
            <div className="bg-primary/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <Icon className="w-6 h-6 text-primary group-hover:text-white transition-colors" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-white">{title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
        </motion.div>
    );
}
