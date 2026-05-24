import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, Lock, User, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useAuth, AppUser } from '@/contexts/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [phone, setPhone] = useState('');
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleUserLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length < 10 && cleaned !== 'admin' && cleaned !== 'demo') {
      setError('Insira um número de celular válido');
      return;
    }

    setIsLoading(true);

    const { data, error: dbError } = await supabase
      .from('profiles')
      .select('*')
      .eq('phone', cleaned)
      .eq('role', 'user')
      .maybeSingle();

    if (dbError || !data) {
      console.error(dbError);
      setError('Número não cadastrado. Procure o administrador.');
    } else {
      login({ id: data.id, name: data.name, phone: data.phone, role: 'user' as const });
      navigate('/user', { replace: true });
    }
    setIsLoading(false);
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!adminUser || !adminPass) {
      setError('Preencha usuário e senha.');
      return;
    }

    setIsLoading(true);

    const { data, error: dbError } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'admin')
      .or(`phone.eq.${adminUser},name.eq.${adminUser}`)
      .eq('password', adminPass)
      .maybeSingle();

    if (dbError || !data) {
      console.error(dbError);
      setError('Usuário ou senha incorretos.');
    } else {
      login({ id: data.id, name: data.name, phone: data.phone, role: 'admin' as const });
      navigate('/admin', { replace: true });
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-primary flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-20 h-20 flex items-center justify-center overflow-hidden">
            <img src="/android-chrome-192x192.png" alt="APP Service Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-2xl font-bold text-primary-foreground">APP Service</h1>
          <p className="text-primary-foreground/80">Gestão e acompanhamento de serviços</p>
        </div>

        <div className="bg-card rounded-2xl p-6 shadow-xl">
          <Tabs defaultValue="user" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="user" className="text-sm">Colaborador</TabsTrigger>
              <TabsTrigger value="admin" className="text-sm">Admin</TabsTrigger>
            </TabsList>

            <TabsContent value="user">
              <form onSubmit={handleUserLogin} className="space-y-4">
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="tel"
                    placeholder="Número do celular"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10"
                    disabled={isLoading}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Entrando...' : 'Entrar'}
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Login com o número cadastrado
                </p>
              </form>
            </TabsContent>

            <TabsContent value="admin">
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Usuário (Nome ou Telefone)"
                    value={adminUser}
                    onChange={(e) => setAdminUser(e.target.value)}
                    className="pl-10"
                    disabled={isLoading}
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="password"
                    placeholder="Senha"
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    className="pl-10"
                    disabled={isLoading}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Autenticando...' : 'Entrar como Admin'}
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Acesso restrito
                </p>
              </form>
            </TabsContent>
          </Tabs>

          {error && (
            <div className="mt-4 flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
