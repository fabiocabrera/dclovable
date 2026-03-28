import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { DEMO_EMAIL, DEMO_PASSWORD } from '@/data/seed';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { login, isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    try {
      login({ email, password });
      toast({ title: 'Login realizado', description: 'Bem-vindo ao Domus Capital.' });
      navigate(location.state?.from ?? '/dashboard', { replace: true });
    } catch (error) {
      toast({
        title: 'Erro no login',
        description: error instanceof Error ? error.message : 'Não foi possível autenticar.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="text-center mb-10">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
            <span className="text-primary-foreground font-bold text-xl font-heading">A</span>
          </div>
          <h1 className="text-2xl font-heading font-semibold text-foreground">Domus Capital</h1>
          <p className="text-muted-foreground text-sm mt-1">Inteligência em investimentos imobiliários</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-card border border-border rounded-lg px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/50"
              placeholder="seu@email.com"
              required
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">Senha</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-card border border-border rounded-lg px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary pr-10"
                placeholder="••••••••"
                required
              />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active h-11 text-sm font-semibold">
            Entrar
          </Button>
        </form>

        <div className="mt-6 text-center space-y-2">
          <div className="rounded-xl border border-border bg-card/60 px-4 py-3 text-left">
            <p className="text-xs uppercase tracking-[0.2em] text-primary mb-2">Acesso demo</p>
            <p className="text-sm text-muted-foreground">E-mail: <span className="text-foreground">{DEMO_EMAIL}</span></p>
            <p className="text-sm text-muted-foreground">Senha: <span className="text-foreground">{DEMO_PASSWORD}</span></p>
          </div>
          <Link to="/recuperar-senha" className="text-sm text-primary hover:text-primary-hover transition-colors">Esqueci minha senha</Link>
          <p className="text-sm text-muted-foreground">
            Não tem conta?{' '}
            <Link to="/cadastro" className="text-primary hover:text-primary-hover transition-colors">Criar conta</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
