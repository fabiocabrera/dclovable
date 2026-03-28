import { Button } from '@/components/ui/button';
import { LogOut, Crown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

export default function Profile() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, logout } = useAuth();

  if (!user) {
    return null;
  }

  const handleLogout = () => {
    logout();
    toast({ title: 'Sessão encerrada' });
    navigate('/login');
  };

  return (
    <div className="max-w-lg mx-auto animate-fade-in">
      <h1 className="text-2xl md:text-3xl font-heading font-semibold text-foreground mb-8">Minha Conta</h1>

      <div className="rounded-xl border border-border bg-card p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center">
            <span className="text-lg font-bold text-primary-foreground">{user.avatarInitials}</span>
          </div>
          <div>
            <p className="text-lg font-semibold text-foreground">{user.name}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-border/50">
            <span className="text-sm text-muted-foreground">Nome</span>
            <span className="text-sm text-foreground">{user.name}</span>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-border/50">
            <span className="text-sm text-muted-foreground">E-mail</span>
            <span className="text-sm text-foreground">{user.email}</span>
          </div>
          <div className="flex items-center justify-between py-3">
            <span className="text-sm text-muted-foreground">Plano atual</span>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              <Crown className="h-4 w-4" /> {user.plan}
            </span>
          </div>
        </div>
      </div>

      <Button onClick={handleLogout} variant="outline" className="w-full border-border text-muted-foreground hover:text-foreground hover:bg-secondary gap-2">
        <LogOut className="h-4 w-4" /> Sair da conta
      </Button>
    </div>
  );
}
