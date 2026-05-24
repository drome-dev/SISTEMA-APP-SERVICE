import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import MobileLayout from '@/components/MobileLayout';
import { useData } from '@/contexts/DataContext';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Trash2, Phone, User as UserIcon, ShieldCheck } from 'lucide-react';
import { User } from '@/contexts/DataContext';

const AdminUsers = () => {
  const { users, addUser, updateUser, deleteUser } = useData();
  const [searchParams] = useSearchParams();
  const roleTab = (searchParams.get('role') || 'user') as 'admin' | 'user';

  const [open, setOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'admin' | 'user'>('user');

  const filteredUsers = users.filter(u => u.role === roleTab);

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setName(user.name);
    setPhone(user.phone);
    setRole(user.role);
    setOpen(true);
  };

  const handleOpenNew = () => {
    setEditingUser(null);
    setName('');
    setPhone('');
    setRole(roleTab);
    setOpen(true);
  };

  const handleSave = () => {
    if (!name.trim() || !phone.trim()) return;

    if (editingUser) {
      updateUser({ id: editingUser.id, name: name.trim(), phone: phone.replace(/\D/g, ''), role });
    } else {
      addUser({ name: name.trim(), phone: phone.replace(/\D/g, ''), role });
    }

    setName('');
    setPhone('');
    setEditingUser(null);
    setOpen(false);
  };

  return (
    <MobileLayout>
      <div className="relative">
        <div className="bg-[#0051C4] pb-24 -mt-1" />
        
        <div className="px-6 -mt-16 relative z-10 space-y-6">
          <div className="flex items-center justify-between">
            <div className="animate-in slide-in-from-left-4 duration-500">
              <h2 className="text-white font-black text-2xl tracking-tight leading-none mb-1">
                {roleTab === 'admin' ? 'Administrativo' : 'Colaboradores'}
              </h2>
              <p className="text-white text-xs font-bold uppercase tracking-wider">{filteredUsers.length} cadastrados</p>
            </div>
            
            <Dialog open={open} onOpenChange={(val) => {
              setOpen(val);
              if (!val) setEditingUser(null);
            }}>
              <DialogTrigger asChild>
                <button 
                  onClick={handleOpenNew}
                  className="bg-amber-400 hover:bg-amber-500 text-amber-950 p-2.5 rounded-xl shadow-lg active:scale-95 transition-all animate-in zoom-in duration-500"
                >
                  <Plus size={20} strokeWidth={3} />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-sm mx-4 bg-white rounded-xl p-8 border-none shadow-2xl animate-in scale-in duration-300">
                <h2 className="text-blue-900 font-black text-2xl mb-8 tracking-tight">
                  {editingUser ? 'Editar Perfil' : 'Novo Colaborador'}
                </h2>

                <div className="space-y-4">
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                      <UserIcon size={20} />
                    </div>
                    <input 
                      type="text" 
                      placeholder="Nome completo"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white outline-none transition-all font-medium"
                    />
                  </div>

                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                      <Phone size={20} />
                    </div>
                    <input 
                      type="tel" 
                      placeholder="Celular"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white outline-none transition-all font-medium"
                    />
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Perfil de Acesso</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => setRole('user')}
                        className={`py-3 rounded-2xl font-bold text-xs border-2 transition-all ${role === 'user' ? 'bg-blue-50 border-blue-500 text-blue-600' : 'bg-slate-50 border-slate-100 text-slate-400'}`}
                      >
                        Colaborador
                      </button>
                      <button 
                        onClick={() => setRole('admin')}
                        className={`py-3 rounded-2xl font-bold text-xs border-2 transition-all ${role === 'admin' ? 'bg-amber-50 border-amber-500 text-amber-600' : 'bg-slate-50 border-slate-100 text-slate-400'}`}
                      >
                        Administrador
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-8">
                  <button 
                    onClick={handleSave}
                    disabled={!name.trim() || !phone.trim()}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-blue-200 active:scale-95 transition-all disabled:opacity-50"
                  >
                    Salvar
                  </button>
                  {editingUser && (
                    <button 
                      onClick={() => deleteUser(editingUser.id)}
                      className="w-14 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center hover:bg-red-100 active:scale-95 transition-all"
                    >
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="bg-white rounded-xl overflow-hidden border-2 border-slate-100 shadow-sm pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-[#0051C4]">
                  <TableRow className="border-b-slate-200">
                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-white h-10 px-4 lg:text-xs lg:px-6">Nome</TableHead>
                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-white h-10 px-4 lg:text-xs lg:px-6">Telefone</TableHead>
                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-white h-10 px-4 lg:text-xs lg:px-6">Perfil</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-12 text-slate-400 font-bold text-sm">
                        Nenhum usuário cadastrado
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map(u => (
                      <TableRow
                        key={u.id}
                        className="border-b-slate-100 cursor-pointer hover:bg-blue-50 transition-colors"
                        onClick={() => handleOpenEdit(u)}
                      >
                        <TableCell className="py-3 px-4 lg:px-6">
                          <div className="flex items-center gap-2">
                            {u.role === 'admin' ? <ShieldCheck size={16} className="text-amber-500 shrink-0" /> : <UserIcon size={16} className="text-blue-500 shrink-0" />}
                            <p className="font-bold text-slate-900 text-sm leading-tight lg:text-base truncate max-w-[160px] lg:max-w-[240px]">
                              {u.name}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="py-3 px-4 lg:px-6">
                          <p className="text-sm text-slate-500 font-medium lg:text-base">{u.phone}</p>
                        </TableCell>
                        <TableCell className="py-3 px-4 lg:px-6">
                          <span className={`text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest ${
                            u.role === 'admin' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'
                          }`}>
                            {u.role === 'admin' ? 'Administrador' : 'Operacional'}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
};

export default AdminUsers;
