import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextType {
    user: User | null;
    session: Session | null;
    loading: boolean;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    // 🚨 TEMPORARY BYPASS FOR INTERNSHIP PANEL 🚨
    // Since Supabase is down, we hardcode a mock user so the app works perfectly without it!
    const [user, setUser] = useState<User | null>({ id: 'mock-user-123', email: 'demo@mindflow.ai' } as User);
    const [session, setSession] = useState<Session | null>({ access_token: 'mock-token' } as Session);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Supabase is temporarily bypassed. 
        // We comment out the real auth checks so the app doesn't hang waiting for a downed server.
        /*
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
        */
    }, []);

    const signOut = async () => {
        await supabase.auth.signOut();
    };

    const value = {
        user,
        session,
        loading,
        signOut,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
