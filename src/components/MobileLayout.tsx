import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, MapPin, ClipboardList, LogOut, FileText, QrCode, ChevronDown, UserCircle, ShieldCheck } from 'lucide-react';

const MobileLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isUsersPage = location.pathname === '/admin/users';
  const usersRole = new URLSearchParams(location.search).get('role') || 'user';

  const [usersExpanded, setUsersExpanded] = useState(isUsersPage);

  const adminTabs = [
    { path: '/admin', icon: LayoutDashboard, label: 'Painel' },
    { path: '/admin/users', icon: Users, label: 'Usuários', submenu: true },
    { path: '/admin/locations', icon: MapPin, label: 'Locais' },
    { path: '/admin/checklists', icon: ClipboardList, label: 'Checklists' },
  ];

  const userTabs = [
    { path: '/user', icon: FileText, label: 'Serviços' },
    { path: '/user/new-service', icon: QrCode, label: 'Iniciar' },
  ];

  const tabs = isAdmin ? adminTabs : userTabs;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const userSubItems = [
    { path: '/admin/users?role=user', icon: UserCircle, label: 'Colaboradores' },
    { path: '/admin/users?role=admin', icon: ShieldCheck, label: 'Administrativo' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans max-w-md mx-auto relative overflow-x-hidden lg:max-w-none lg:mx-0 lg:flex-row">
      {/* Brand Header - Consistent with Stitch Design */}
      <header className="bg-[#0051C4] pt-10 pb-6 px-6 flex justify-between items-center sticky top-0 z-50 lg:hidden">
        <div className="flex items-center gap-2">
          {/* Logo Placeholder */}
          <div className="w-8 h-8 bg-amber-400 rounded-full flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-1 border-[3px] border-white rounded-full border-t-transparent animate-spin-slow" />
          </div>
          <h1 className="text-white font-black text-xl tracking-tight uppercase">APP SERVICE</h1>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-white font-bold text-xs leading-none">{user?.name}</p>
            <p className="text-white/70 text-[10px] mt-0.5 leading-none">
              {isAdmin ? 'Administrador' : 'Colaborador'}
            </p>
          </div>
          <button 
            onClick={handleLogout}
            className="bg-white/10 p-2 rounded-xl text-white hover:bg-white/20 transition-all active:scale-95 shadow-sm"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 lg:z-50 bg-[#0051C4]">
        <div className="flex items-center gap-2 px-6 pt-8 pb-6">
          <div className="w-8 h-8 bg-amber-400 rounded-full flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-1 border-[3px] border-white rounded-full border-t-transparent animate-spin-slow" />
          </div>
          <h1 className="text-white font-black text-xl tracking-tight uppercase">APP SERVICE</h1>
        </div>

        <div className="px-6 pb-6 border-b border-white/10">
          <p className="text-white font-bold text-sm">{user?.name}</p>
          <p className="text-white/70 text-xs">
            {isAdmin ? 'Administrador' : 'Colaborador'}
          </p>
        </div>

        <nav className="flex-1 px-4 pt-4 space-y-1 overflow-y-auto">
          {tabs.map((tab) => {
            const isActive = location.pathname === tab.path;
            const hasSubmenu = tab.submenu;
            const isExpanded = hasSubmenu && usersExpanded;

            return (
              <div key={tab.path}>
                <button
                  onClick={() => {
                    if (hasSubmenu) {
                      setUsersExpanded(!usersExpanded);
                    } else {
                      navigate(tab.path);
                    }
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-bold transition-all active:scale-95 ${
                    isActive && !hasSubmenu
                      ? 'bg-white/20 text-white shadow-sm'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <tab.icon size={20} strokeWidth={isActive || (hasSubmenu && isUsersPage) ? 2.5 : 2} />
                  <span className="flex-1 text-left">{tab.label}</span>
                  {hasSubmenu && (
                    <ChevronDown
                      size={16}
                      className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                    />
                  )}
                </button>

                {hasSubmenu && isExpanded && (
                  <div className="ml-3 mt-1 space-y-0.5 border-l-2 border-white/10 pl-2">
                    {userSubItems.map((sub) => {
                      const subActive = location.pathname === '/admin/users' && usersRole === sub.path.split('=')[1];
                      return (
                        <button
                          key={sub.path}
                          onClick={() => navigate(sub.path)}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all active:scale-95 ${
                            subActive
                              ? 'bg-white/20 text-white shadow-sm'
                              : 'text-white/60 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          <sub.icon size={16} strokeWidth={subActive ? 2.5 : 2} />
                          <span>{sub.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="px-4 pb-6 pt-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-bold text-white/70 hover:text-white hover:bg-white/10 transition-all active:scale-95"
          >
            <LogOut size={20} />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 pb-24 relative z-0 lg:pb-0 lg:flex-1 lg:ml-60">
        {children}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-slate-100 px-8 py-4 flex justify-between items-center rounded-t-3xl shadow-[0_-10px_30px_-15px_rgba(0,0,0,0.1)] z-50 lg:hidden">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.path;
          return (
            <button
              key={tab.path}
              onClick={() => {
                if (tab.submenu) {
                  navigate('/admin/users?role=user');
                } else {
                  navigate(tab.path);
                }
              }}
              className={`flex flex-col items-center gap-1 transition-all active:scale-90 ${
                isActive ? 'text-blue-600' : 'text-slate-400 hover:text-blue-600'
              }`}
            >
              <div className="relative">
                <tab.icon size={isActive ? 24 : 22} strokeWidth={isActive ? 2.5 : 2} />
                {isActive && (
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-600 rounded-full border-2 border-white" />
                )}
              </div>
              <span className={`text-[10px] font-bold ${isActive ? 'opacity-100' : 'opacity-80'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default MobileLayout;
