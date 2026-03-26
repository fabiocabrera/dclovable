import { SidebarTrigger } from '@/components/ui/sidebar';
import { mockUser } from '@/data/mockData';
import { Link } from 'react-router-dom';

export function AppHeader() {
  return (
    <header className="h-14 border-b border-border flex items-center justify-between px-4 bg-background-secondary/50 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
      </div>
      <Link to="/conta" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
        <span className="text-sm text-muted-foreground hidden sm:block">{mockUser.name}</span>
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
          <span className="text-xs font-bold text-primary-foreground">{mockUser.avatarInitials}</span>
        </div>
      </Link>
    </header>
  );
}
