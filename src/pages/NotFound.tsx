import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center animate-fade-in">
        <div className="text-7xl font-heading font-bold text-gradient-gold mb-4">404</div>
        <h1 className="text-xl font-heading font-semibold text-foreground mb-2">Página não encontrada</h1>
        <p className="text-muted-foreground text-sm mb-8">O endereço que você procura não existe ou foi movido.</p>
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary-hover transition-colors">
          <ArrowLeft className="h-4 w-4" /> Voltar ao Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
