import React, { useState, useRef } from 'react';
import MobileLayout from '@/components/MobileLayout';
import { useData, Checklist, ChecklistSpace, ChecklistItem } from '@/contexts/DataContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Trash2, X, ClipboardList, CheckSquare, Type, Edit2, Layout, CheckCircle2, Settings } from 'lucide-react';

const AdminChecklists = () => {
  const { checklists, addChecklist, updateChecklist, deleteChecklist, spaceTemplates, addSpaceTemplate, updateSpaceTemplate, deleteSpaceTemplate } = useData();
  const [open, setOpen] = useState(false);
  const [editingChecklist, setEditingChecklist] = useState<Checklist | null>(null);
  const [name, setName] = useState('');
  const [spaces, setSpaces] = useState<ChecklistSpace[]>([]);
  const [newSpaceName, setNewSpaceName] = useState('');
  const [itemText, setItemText] = useState<Record<string, string>>({});
  const [editingSpaceId, setEditingSpaceId] = useState<string | null>(null);
  const [tempSpaceName, setTempSpaceName] = useState('');
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [templateListView, setTemplateListView] = useState(true);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [templateName, setTemplateName] = useState('');
  const [templateItems, setTemplateItems] = useState<ChecklistItem[]>([]);
  const [newTemplateItemText, setNewTemplateItemText] = useState('');
  const [newTemplateItemType, setNewTemplateItemType] = useState<'checkbox' | 'text'>('checkbox');
  const [showTemplateDropdown, setShowTemplateDropdown] = useState(false);
  const pendingAddToSpaces = useRef(false);

  const saveTemplate = async (space: ChecklistSpace) => {
    await addSpaceTemplate({ name: space.name, items: space.items });
  };

  const removeTemplate = async (id: string) => {
    await deleteSpaceTemplate(id);
  };

  const addTemplateToSpaces = (template: ChecklistSpace) => {
    setSpaces(prev => [...prev, { ...template, id: Date.now().toString() + Math.random() }]);
  };

  const openTemplateEditor = (template?: ChecklistSpace) => {
    if (template) {
      setEditingTemplateId(template.id);
      setTemplateName(template.name);
      setTemplateItems([...template.items]);
      setTemplateListView(false);
    } else {
      setEditingTemplateId(null);
      setTemplateListView(true);
    }
    setTemplateDialogOpen(true);
  };

  const openTemplateForm = (template?: ChecklistSpace, addToSpaces?: boolean) => {
    pendingAddToSpaces.current = !!addToSpaces;
    if (template) {
      setEditingTemplateId(template.id);
      setTemplateName(template.name);
      setTemplateItems([...template.items]);
    } else {
      setEditingTemplateId(null);
      setTemplateName('');
      setTemplateItems([]);
    }
    setTemplateListView(false);
  };

  const handleSaveTemplate = async () => {
    if (!templateName.trim()) return;
    if (editingTemplateId) {
      await updateSpaceTemplate({ id: editingTemplateId, name: templateName.trim(), items: templateItems });
    } else {
      await addSpaceTemplate({ name: templateName.trim(), items: templateItems });
    }
    if (pendingAddToSpaces.current) {
      setSpaces(prev => [...prev, {
        id: Date.now().toString() + Math.random(),
        name: templateName.trim(),
        items: [...templateItems],
      }]);
      pendingAddToSpaces.current = false;
    }
    setTemplateDialogOpen(false);
  };

  const handleAddTemplateItem = () => {
    if (!newTemplateItemText.trim()) return;
    setTemplateItems(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      text: newTemplateItemText.trim(),
      type: newTemplateItemType,
    }]);
    setNewTemplateItemText('');
  };

  const handleOpenEdit = (checklist: Checklist) => {
    setEditingChecklist(checklist);
    setName(checklist.name);
    setSpaces([...checklist.spaces]);
    setOpen(true);
  };

  const handleOpenNew = () => {
    setEditingChecklist(null);
    setName('');
    setSpaces([]);
    setOpen(true);
  };

  const handleAddSpace = () => {
    if (!newSpaceName.trim()) return;
    const newSpace: ChecklistSpace = {
      id: Date.now().toString(),
      name: newSpaceName.trim(),
      items: []
    };
    setSpaces(prev => [...prev, newSpace]);
    setNewSpaceName('');
  };

  const handleAddItem = (spaceId: string, type: 'checkbox' | 'text' = 'checkbox') => {
    const text = itemText[spaceId];
    if (!text?.trim()) return;

    setSpaces(prev => prev.map(s => {
      if (s.id === spaceId) {
        return {
          ...s,
          items: [...s.items, { id: Math.random().toString(36).substr(2, 9), text: text.trim(), type }]
        };
      }
      return s;
    }));

    setItemText(prev => ({ ...prev, [spaceId]: '' }));
  };

  const handleRemoveItem = (spaceId: string, itemId: string) => {
    setSpaces(prev => prev.map(s => {
      if (s.id === spaceId) {
        return { ...s, items: s.items.filter(it => it.id !== itemId) };
      }
      return s;
    }));
  };

  const handleRemoveSpace = (spaceId: string) => {
    setSpaces(prev => prev.filter(s => s.id !== spaceId));
  };

  const handleSaveSpaceName = (spaceId: string) => {
    if (!tempSpaceName.trim()) return;
    setSpaces(prev => prev.map(s => s.id === spaceId ? { ...s, name: tempSpaceName.trim() } : s));
    setEditingSpaceId(null);
  };

  const handleSave = () => {
    if (!name.trim() || spaces.length === 0) return;

    const checklistData = {
      id: editingChecklist?.id || Date.now().toString(),
      name: name.trim(),
      spaces
    };

    if (editingChecklist) {
      updateChecklist(checklistData);
    } else {
      addChecklist(checklistData);
    }

    setOpen(false);
    setName('');
    setSpaces([]);
    setEditingChecklist(null);
  };

  return (
    <MobileLayout>
      <div className="relative">
        <div className="bg-[#0051C4] pb-24 -mt-1" />
        
        <div className="px-6 -mt-16 relative z-10 space-y-6">
          <div className="flex items-center justify-between">
            <div className="animate-in slide-in-from-left-4 duration-500">
              <h2 className="text-white font-black text-2xl tracking-tight leading-none mb-1">Checklists</h2>
              <p className="text-white text-xs font-bold uppercase tracking-wider">{checklists.length} modelos</p>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => openTemplateEditor()}
                className="bg-slate-200 hover:bg-slate-300 text-slate-600 p-2.5 rounded-xl shadow-sm active:scale-95 transition-all"
              >
                <Settings size={20} />
              </button>

              <Dialog open={open} onOpenChange={(val) => {
                setOpen(val);
                if (!val) {
                  setEditingChecklist(null);
                  setName('');
                  setSpaces([]);
                }
              }}>
                <DialogTrigger asChild>
                <button 
                  onClick={handleOpenNew}
                  className="bg-amber-400 hover:bg-amber-500 text-amber-950 p-2.5 rounded-xl shadow-lg active:scale-95 transition-all animate-in zoom-in duration-500"
                >
                  <Plus size={20} strokeWidth={3} />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-md mx-4 bg-white rounded-xl p-8 border-none shadow-2xl animate-in scale-in duration-300 max-h-[90vh] overflow-y-auto scrollbar-hide">
                <h2 className="text-blue-900 font-black text-2xl mb-6 tracking-tight">
                  {editingChecklist ? 'Editar Modelo' : 'Novo Checklist'}
                </h2>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Informações Básicas</p>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                        <ClipboardList size={20} />
                      </div>
                      <input 
                        type="text" 
                        placeholder="Nome do Checklist (Ex: Limpeza Pesada)"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white outline-none transition-all font-medium"
                      />
                    </div>
                  </div>

                    <div className="space-y-4">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Estrutura e Itens</p>

                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input 
                            type="text" 
                            placeholder="Adicionar Setor/Espaço"
                            value={newSpaceName}
                            onChange={e => setNewSpaceName(e.target.value)}
                            onFocus={() => setShowTemplateDropdown(true)}
                            onBlur={() => setTimeout(() => setShowTemplateDropdown(false), 200)}
                            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddSpace())}
                            className="w-full bg-blue-50 border-2 border-blue-100 rounded-2xl py-3 px-4 text-sm text-blue-900 placeholder:text-blue-300 focus:border-blue-400 outline-none transition-all font-bold"
                          />
                          {showTemplateDropdown && spaceTemplates.length > 0 && (
                            <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
                              {spaceTemplates
                                .filter(t => t.name.toLowerCase().includes(newSpaceName.toLowerCase()))
                                .map(t => (
                                  <button
                                    key={t.id}
                                    onClick={() => {
                                      addTemplateToSpaces(t);
                                      setNewSpaceName('');
                                    }}
                                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-blue-50 text-left border-b border-slate-50 last:border-0 transition-colors"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <Layout size={14} className="text-blue-500 shrink-0" />
                                      <span className="text-sm font-bold text-slate-900 truncate">{t.name}</span>
                                    </div>
                                    <span className="text-[10px] text-slate-400 font-medium shrink-0 ml-2">{t.items.length} itens</span>
                                  </button>
                                ))}
                              <button
                                onClick={() => {
                                  setShowTemplateDropdown(false);
                                  openTemplateForm(undefined, true);
                                }}
                                className="w-full flex items-center gap-2 px-4 py-3 hover:bg-blue-50 text-blue-600 border-t border-slate-100 transition-colors"
                              >
                                <Plus size={14} strokeWidth={3} />
                                <span className="text-xs font-bold">Criar novo modelo</span>
                              </button>
                            </div>
                          )}
                        </div>
                        <button 
                          onClick={handleAddSpace}
                          className="bg-blue-600 text-white p-3 rounded-2xl hover:bg-blue-700 transition-all active:scale-95"
                        >
                          <Plus size={20} strokeWidth={3} />
                        </button>
                      </div>

                    <div className="space-y-4">
                      {spaces.map(space => (
                        <div key={space.id} className="bg-slate-50 border-2 border-slate-100 rounded-xl p-5 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                          <div className="flex items-center justify-between">
                            {editingSpaceId === space.id ? (
                              <div className="flex items-center gap-2 flex-1">
                                <input 
                                  value={tempSpaceName}
                                  autoFocus
                                  onChange={e => setTempSpaceName(e.target.value)}
                                  onKeyDown={e => e.key === 'Enter' && handleSaveSpaceName(space.id)}
                                  className="flex-1 bg-white border-2 border-blue-200 rounded-xl py-1 px-3 text-sm font-bold text-blue-900 outline-none"
                                />
                                <button onClick={() => handleSaveSpaceName(space.id)} className="text-green-500"><CheckCircle2 size={20} /></button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 group/title cursor-pointer" onClick={() => { setEditingSpaceId(space.id); setTempSpaceName(space.name); }}>
                                <Layout className="text-blue-600" size={18} />
                                <h4 className="font-black text-blue-900 text-sm">{space.name}</h4>
                                <Edit2 size={12} className="text-slate-300 opacity-0 group-hover/title:opacity-100" />
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <button onClick={async () => saveTemplate(space)} className="text-slate-300 hover:text-blue-500 transition-colors" title="Salvar como modelo">
                                <ClipboardList size={14} />
                              </button>
                              <button onClick={() => handleRemoveSpace(space.id)} className="text-red-400 hover:text-red-600"><Trash2 size={18} /></button>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div className="relative">
                              <input 
                                placeholder="Descreva o check..."
                                value={itemText[space.id] || ''}
                                onChange={e => setItemText(prev => ({ ...prev, [space.id]: e.target.value }))}
                                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddItem(space.id))}
                                className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs focus:border-blue-300 outline-none"
                              />
                              <div className="flex gap-1 mt-2">
                                <button onClick={() => handleAddItem(space.id, 'checkbox')} className="flex-1 bg-white border border-slate-200 hover:border-blue-200 text-slate-600 hover:text-blue-600 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all">
                                  + Seleção
                                </button>
                                <button onClick={() => handleAddItem(space.id, 'text')} className="flex-1 bg-white border border-slate-200 hover:border-blue-200 text-slate-600 hover:text-blue-600 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all">
                                  + Texto
                                </button>
                              </div>
                            </div>

                            <div className="space-y-1">
                              {space.items.map(it => (
                                <div key={it.id} className="bg-white border border-slate-100 rounded-xl py-2 px-3 flex items-center justify-between group/item">
                                  <div className="flex items-center gap-2 overflow-hidden">
                                    {it.type === 'text' ? <Type size={12} className="text-slate-300" /> : <CheckSquare size={12} className="text-blue-400" />}
                                    <p className="text-xs text-slate-600 font-medium truncate">{it.text}</p>
                                  </div>
                                  <button onClick={() => handleRemoveItem(space.id, it.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover/item:opacity-100"><X size={14} /></button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-slate-100">
                  <button 
                    onClick={handleSave}
                    disabled={!name.trim() || spaces.length === 0}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl shadow-lg active:scale-95 transition-all disabled:opacity-50"
                  >
                    Salvar Checklist
                  </button>
                </div>
              </DialogContent>
            </Dialog>
            </div>
          </div>

          <div className="space-y-4 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {checklists.map(cl => (
              <div 
                key={cl.id} 
                className="bg-white border-2 border-slate-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:border-blue-100 transition-all"
              >
                <div className="p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <ClipboardList size={28} className="text-blue-600 shrink-0" />
                    <div>
                      <h3 className="text-slate-900 font-black text-xl tracking-tight leading-tight mb-1">{cl.name}</h3>
                      <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
                        {cl.spaces.length} setores • {cl.spaces.reduce((acc, s) => acc + s.items.length, 0)} itens
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleOpenEdit(cl)}
                      className="p-3 bg-slate-50 text-slate-400 hover:bg-blue-50 hover:text-blue-600 rounded-2xl transition-all active:scale-90"
                    >
                      <Edit2 size={20} />
                    </button>
                    <button 
                      onClick={() => deleteChecklist(cl.id)}
                      className="p-3 bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-2xl transition-all active:scale-90"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Dialog open={templateDialogOpen} onOpenChange={(val) => {
        setTemplateDialogOpen(val);
        if (!val) {
          setEditingTemplateId(null);
          setTemplateListView(true);
        }
      }}>
        <DialogContent className="max-w-md mx-4 bg-white rounded-xl p-8 border-none shadow-2xl animate-in scale-in duration-300 max-h-[90vh] overflow-y-auto scrollbar-hide">
          {templateListView ? (
            <>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-blue-900 font-black text-2xl tracking-tight">Modelos de Setores</h2>
                <p className="text-[10px] font-bold text-slate-400">{spaceTemplates.length} modelos</p>
              </div>

              {spaceTemplates.length === 0 ? (
                <div className="text-center py-12">
                  <Layout size={40} className="text-slate-200 mx-auto mb-3" />
                  <p className="text-slate-400 text-sm font-bold">Nenhum modelo ainda</p>
                  <p className="text-slate-300 text-[10px] font-medium mt-1">Crie modelos para adicionar setores pré-configurados aos checklists</p>
                </div>
              ) : (
                <div className="space-y-2 mb-6">
                  {spaceTemplates.map(t => (
                    <div key={t.id} className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 hover:bg-blue-50 hover:border-blue-100 transition-all group">
                      <div className="flex items-center gap-3 min-w-0 flex-1" onClick={() => openTemplateForm(t)}>
                        <Layout size={16} className="text-blue-500 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">{t.name}</p>
                          <p className="text-[9px] text-slate-400 font-medium">{t.items.length} itens</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openTemplateForm(t)} className="text-slate-300 hover:text-blue-500 p-1">
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => removeTemplate(t.id)} className="text-slate-300 hover:text-red-500 p-1">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={() => openTemplateForm()}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <Plus size={20} strokeWidth={3} />
                Novo Modelo
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-6">
                <button onClick={() => setTemplateListView(true)} className="text-slate-400 hover:text-slate-600 p-1 -ml-1">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><polyline points="12 19 5 12 12 5"/></svg>
                </button>
                <h2 className="text-blue-900 font-black text-2xl tracking-tight">
                  {editingTemplateId ? 'Editar Modelo' : 'Novo Modelo'}
                </h2>
              </div>

              <div className="space-y-5">
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <Layout size={18} />
                  </div>
                  <input
                    type="text"
                    placeholder="Nome do setor (Ex: Cozinha)"
                    value={templateName}
                    onChange={e => setTemplateName(e.target.value)}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-3 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white outline-none transition-all font-bold"
                  />
                </div>

                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Itens do Check</p>
                  <div className="flex gap-2 mb-2">
                    <div className="flex bg-slate-100 rounded-xl p-0.5">
                      <button
                        onClick={() => setNewTemplateItemType('checkbox')}
                        className={`px-3 py-1.5 text-[9px] font-black rounded-lg transition-all ${newTemplateItemType === 'checkbox' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
                      >
                        Seleção
                      </button>
                      <button
                        onClick={() => setNewTemplateItemType('text')}
                        className={`px-3 py-1.5 text-[9px] font-black rounded-lg transition-all ${newTemplateItemType === 'text' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
                      >
                        Texto
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Digite o item e pressione Enter"
                      value={newTemplateItemText}
                      onChange={e => setNewTemplateItemText(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTemplateItem())}
                      className="flex-1 bg-white border-2 border-slate-200 rounded-xl py-2 px-3 text-xs focus:border-blue-300 outline-none"
                    />
                    <button onClick={handleAddTemplateItem} className="bg-blue-600 text-white px-3 rounded-xl hover:bg-blue-700 transition-all active:scale-95">
                      <Plus size={16} strokeWidth={3} />
                    </button>
                  </div>
                </div>

                <div className="space-y-1 max-h-[200px] overflow-y-auto">
                  {templateItems.length === 0 ? (
                    <p className="text-center py-6 text-slate-400 text-[10px] font-bold uppercase tracking-widest">Nenhum item adicionado</p>
                  ) : (
                    templateItems.map(item => (
                      <div key={item.id} className="bg-slate-50 border border-slate-100 rounded-xl py-2 px-3 flex items-center justify-between group/item">
                        <div className="flex items-center gap-2 overflow-hidden">
                          {item.type === 'text' ? <Type size={12} className="text-slate-300" /> : <CheckSquare size={12} className="text-blue-400" />}
                          <p className="text-xs text-slate-600 font-medium truncate">{item.text}</p>
                        </div>
                        <button onClick={() => setTemplateItems(prev => prev.filter(i => i.id !== item.id))} className="text-slate-300 hover:text-red-500 opacity-0 group-hover/item:opacity-100">
                          <X size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="flex gap-2 mt-8">
                <button onClick={() => setTemplateListView(true)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-black py-3 rounded-2xl transition-all active:scale-95 text-sm">
                  Voltar
                </button>
                <button
                  onClick={handleSaveTemplate}
                  disabled={!templateName.trim() || templateItems.length === 0}
                  className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white font-black py-3 rounded-2xl shadow-lg active:scale-95 transition-all disabled:opacity-50 text-sm"
                >
                  Salvar Modelo
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </MobileLayout>
  );
};

export default AdminChecklists;
