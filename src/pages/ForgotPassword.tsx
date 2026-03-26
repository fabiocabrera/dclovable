import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="text-center mb-10">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
            <span className="text-primary-foreground font-bold text-xl font-heading">A</span>
          </div>
          <h1 className="text-2xl font-heading font-semibold text-foreground">Recuperar Senha</h1>
          <p className="text-muted-foreground text-sm mt-1">Enviaremos instruções para seu e-mail</p>
        </div>

        {sent ? (
          <div className="text-center space-y-4 animate-fade-in">
            <CheckCircle2 className="h-12 w-12 text-positive mx-auto" />
            <h2 className="text-lg font-semibold text-foreground">Instruções enviadas</h2>
            <p className="text-sm text-muted-foreground">Verifique sua caixa de entrada e siga as instruções para redefinir sua senha.</p>
            <Link to="/login" className="text-sm text-primary hover:text-primary-hover inline-flex items-center gap-1">
              <ArrowLeft className="h-4 w-4" /> Voltar para login
            </Link>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">E-mail</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-card border border-border rounded-lg px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/50" placeholder="seu@email.com" required />
              </div>
              <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active h-11 text-sm font-semibold">
                Enviar instruções
              </Button>
            </form>
            <p className="mt-6 text-center">
              <Link to="/login" className="text-sm text-primary hover:text-primary-hover inline-flex items-center gap-1">
                <ArrowLeft className="h-4 w-4" /> Voltar para login
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
