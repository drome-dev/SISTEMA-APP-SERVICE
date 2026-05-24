import React, { useState } from 'react';
import MobileLayout from '@/components/MobileLayout';
import { useData, ServiceRecord } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { QrCode, Play, CheckCircle, ArrowRight, CheckCircle2, ChevronRight, ClipboardCheck, ClipboardList, Save, X, ImageIcon, TextIcon, Camera, Keyboard, Layout, Plus, Trash2, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import QRScanner from '@/components/QRScanner';

type Step = 'idle' | 'select_checklist' | 'in_progress' | 'scan_end';

const UserNewService = () => {
  const { locations, checklists, addService, services, updateService, issueReports, addIssueReport, deleteIssueReport } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>('idle');
  const [qrInput, setQrInput] = useState('');
  const [currentService, setCurrentService] = useState<ServiceRecord | null>(null);
  const [scannedCode, setScannedCode] = useState('');
  const [checklistResponses, setChecklistResponses] = useState<Record<string, boolean | string>>({});
  const [isFinishing, setIsFinishing] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [selectedChecklistId, setSelectedChecklistId] = useState('');
  const [pendingLocationId, setPendingLocationId] = useState<string | null>(null);
  const [showManualInput, setShowManualInput] = useState(false);
  const [issueFormVisible, setIssueFormVisible] = useState(false);
  const [issueSpaceId, setIssueSpaceId] = useState('');
  const [issueComment, setIssueComment] = useState('');
  const [issuePhotoFile, setIssuePhotoFile] = useState<File | null>(null);
  const [issuePhotoPreview, setIssuePhotoPreview] = useState<string | null>(null);
  const [isAddingIssue, setIsAddingIssue] = useState(false);

  // Find active service
  const activeService = services.find(s => s.userId === user?.id && s.status === 'in_progress');

  React.useEffect(() => {
    if (activeService && step === 'idle') {
      setCurrentService(activeService);
      if (activeService.checklistResponses) {
        setChecklistResponses(activeService.checklistResponses);
      }
      setStep('in_progress');
    }
  }, [activeService, step]);

  // Auto-save responses to DB
  React.useEffect(() => {
    if (currentService && step === 'in_progress') {
      const timer = setTimeout(() => {
        updateService({
          ...currentService,
          checklistResponses
        });
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [checklistResponses, currentService, step, updateService]);

  const handleScanResult = (result: string) => {
    if (step === 'idle') {
      handleStartScan(result);
    } else if (step === 'scan_end') {
      handleEndScan(result);
    }
    setIsScanning(false);
  };

  const handleStartScan = (manualCode?: string) => {
    if (activeService) {
      toast.error('Você já possui um serviço em andamento. Finalize-o antes de iniciar outro.');
      return;
    }
    const finalCode = (manualCode || qrInput).trim();
    const loc = locations.find(l => l.qrCodeStart === finalCode);
    if (!loc) {
      toast.error('QR Code de entrada não reconhecido');
      return;
    }
    setPendingLocationId(loc.id);
    setStep('select_checklist');
    setQrInput('');
  };

  const confirmStartService = () => {
    if (!pendingLocationId || !selectedChecklistId) {
      toast.error('Selecione um checklist para continuar');
      return;
    }
    const loc = locations.find(l => l.id === pendingLocationId);
    const cl = checklists.find(c => c.id === selectedChecklistId);
    if (!loc || !cl) return;

    // Initialize checklist responses
    const responses: Record<string, boolean | string> = {};
    cl.spaces.forEach(space => {
      space.items.forEach(it => {
        responses[it.id] = it.type === 'text' ? '' : false;
      });
    });
    setChecklistResponses(responses);

    const srv: ServiceRecord = {
      id: Date.now().toString(), // Temporário, será substituído pelo UUID do Supabase
      userId: user!.id,
      locationId: loc.id,
      checklistId: selectedChecklistId,
      startTime: new Date().toISOString(),
      endTime: null,
      checklistResponses: responses,
      status: 'in_progress',
      synced: navigator.onLine,
    };

    // addService agora retorna o registro real com o ID do Supabase
    addService(srv).then(realSrv => {
      if (realSrv) {
        setCurrentService(realSrv);
        toast.success(`Serviço iniciado: ${loc.name}`);
      } else {
        // Fallback caso falhe, mas o srv original já foi adicionado ao estado local pelo addService?
        // Na verdade addService chama fetchAll, que atualiza services.
        // O ideal é que o addService gerencie isso.
        setCurrentService(srv);
      }
    });

    setStep('in_progress');
    setPendingLocationId(null);
    setSelectedChecklistId('');
  };

  const handleEndScan = (manualCode?: string) => {
    if (!currentService) return;
    const loc = locations.find(l => l.id === currentService.locationId);
    const finalCode = (manualCode || qrInput).trim();
    if (finalCode !== loc?.qrCodeEnd) {
      toast.error('QR Code de saída não corresponde ao local');
      return;
    }
    setQrInput('');
    finishService();
  };

  const finishService = () => {
    if (!currentService) return;
    const updated: ServiceRecord = {
      ...currentService,
      endTime: new Date().toISOString(),
      checklistResponses: checklistResponses,
      status: 'completed',
      synced: navigator.onLine,
    };
    updateService(updated);
    setCurrentService(null);
    setStep('idle');
    toast.success('Serviço finalizado com sucesso!');
    navigate('/user');
  };

  const currentServiceIssueReports = issueReports.filter(r => r.serviceId === currentService?.id);

  React.useEffect(() => {
    return () => {
      if (issuePhotoPreview) URL.revokeObjectURL(issuePhotoPreview);
    };
  }, [issuePhotoPreview]);

  const handleIssuePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (issuePhotoPreview) URL.revokeObjectURL(issuePhotoPreview);
      setIssuePhotoFile(file);
      setIssuePhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleAddIssueReport = async () => {
    if (!currentService || !issueSpaceId || !issueComment.trim()) return;
    setIsAddingIssue(true);
    const photoFile = issuePhotoFile || undefined;
    const result = await addIssueReport({
      serviceId: currentService.id,
      spaceId: issueSpaceId,
      comment: issueComment.trim(),
      photoUrl: null,
    }, photoFile);
    if (!result) {
      toast.error('Erro ao registrar ocorrência. Tente novamente.');
      setIsAddingIssue(false);
      return;
    }
    setIssueFormVisible(false);
    setIssueSpaceId('');
    setIssueComment('');
    setIssuePhotoFile(null);
    setIssuePhotoPreview(null);
    setIsAddingIssue(false);
  };

  const currentLocation = currentService ? locations.find(l => l.id === currentService.locationId) : (pendingLocationId ? locations.find(l => l.id === pendingLocationId) : null);
  const currentChecklist = (currentService?.checklistId || selectedChecklistId) ? checklists.find(c => c.id === (currentService?.checklistId || selectedChecklistId)) : null;

  return (
    <MobileLayout>
      <div className="p-4 space-y-6">
        {step === 'idle' && (
          <>
            <div className="text-center pt-8">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <QrCode className="w-10 h-10 text-primary" />
              </div>
              <h2 className="text-lg font-bold text-foreground">Iniciar Serviço</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Escaneie o QR Code de entrada do local
              </p>
            </div>

            <div className="space-y-4">
              <Button onClick={() => setIsScanning(true)} className="w-full gap-2 h-14 text-lg font-bold shadow-lg" size="lg">
                <Camera className="w-6 h-6" /> Escanear QR Code
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-muted-foreground/20"></span>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Ou digite manualmente</span>
                </div>
              </div>

              {showManualInput ? (
                <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                  <Input
                    placeholder="START-loc..."
                    value={qrInput}
                    onChange={e => setQrInput(e.target.value)}
                    className="text-center font-mono"
                  />
                  <div className="flex gap-2">
                    <Button onClick={() => handleStartScan()} className="flex-1 gap-2" variant="secondary" disabled={!qrInput.trim()}>
                      <Play className="w-4 h-4" /> Iniciar
                    </Button>
                    <Button onClick={() => setShowManualInput(false)} variant="ghost" size="icon">
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <Button onClick={() => setShowManualInput(true)} variant="ghost" className="w-full text-muted-foreground gap-2">
                  <Keyboard className="w-4 h-4" /> Digitar código
                </Button>
              )}
            </div>
          </>
        )}

        {isScanning && (
          <QRScanner
            onScanSuccess={handleScanResult}
            onClose={() => setIsScanning(false)}
          />
        )}

        {step === 'select_checklist' && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <ClipboardList className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-lg font-bold text-foreground">Selecione o Checklist</h2>
              <p className="text-sm text-muted-foreground">Qual procedimento será realizado hoje?</p>
            </div>

            <div className="space-y-3">
              {checklists.map(cl => (
                <button
                  key={cl.id}
                  onClick={() => setSelectedChecklistId(cl.id)}
                  className={`w-full p-4 rounded-2xl border transition-all flex items-center justify-between group ${selectedChecklistId === cl.id
                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                    : 'border-border bg-card active:scale-[0.98]'
                    }`}
                >
                  <div className="text-left">
                    <p className={`font-bold transition-colors ${selectedChecklistId === cl.id ? 'text-primary' : 'text-foreground'}`}>
                      {cl.name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">{cl.spaces.length} Espaços</p>
                  </div>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${selectedChecklistId === cl.id ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/30'
                    }`}>
                    {selectedChecklistId === cl.id && <CheckCircle2 className="w-4 h-4" />}
                  </div>
                </button>
              ))}
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1 rounded-2xl h-12" onClick={() => setStep('idle')}>
                Voltar
              </Button>
              <Button
                onClick={confirmStartService}
                className="flex-[2] rounded-2xl h-12 font-bold shadow-lg shadow-primary/20"
                disabled={!selectedChecklistId}
              >
                Iniciar Atendimento
              </Button>
            </div>
          </div>
        )}

        {step === 'in_progress' && currentLocation && currentChecklist && (
          <>
            <div className="bg-success/10 border border-success/20 rounded-2xl p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-success/20 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-success" />
                </div>
                <div>
                  <h2 className="font-bold text-foreground leading-tight">{currentLocation.name}</h2>
                  <p className="text-[10px] text-muted-foreground uppercase font-medium tracking-wider">Serviço em Andamento</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-mono font-bold text-success">
                  {new Date(currentService!.startTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {currentChecklist.spaces.map(space => (
                <div key={space.id} className="space-y-3">
                  <div className="flex items-center gap-2 px-1">
                    <Layout className="w-4 h-4 text-primary" />
                    <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">{space.name}</h3>
                  </div>
                  <div className="space-y-2">
                    {space.items.map(it => (
                      <div key={it.id} className="flex flex-col gap-2">
                        <div className="flex items-start space-x-3 bg-secondary/30 p-4 rounded-xl border border-border/50">
                          {it.type === 'text' ? (
                            <div className="w-full space-y-2">
                              <div className="flex items-center gap-2">
                                <TextIcon className="w-4 h-4 text-muted-foreground" />
                                <label className="text-sm font-medium leading-none">
                                  {it.text}
                                </label>
                              </div>
                              <Textarea
                                placeholder="Digite sua observação..."
                                value={(checklistResponses[it.id] as string) || ''}
                                onChange={(e) => setChecklistResponses(prev => ({ ...prev, [it.id]: e.target.value }))}
                                className="min-h-[80px] bg-background"
                              />
                            </div>
                          ) : (
                            <>
                              <Checkbox
                                id={`item-${it.id}`}
                                checked={!!checklistResponses[it.id]}
                                onCheckedChange={(checked) =>
                                  setChecklistResponses(prev => ({ ...prev, [it.id]: !!checked }))
                                }
                                className="mt-1"
                              />
                              <div className="space-y-1 leading-none">
                                <label htmlFor={`item-${it.id}`} className="text-sm font-medium leading-none cursor-pointer">
                                  {it.text}
                                </label>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Issue Reports Section */}
            <div className="space-y-4 pt-4 border-t border-border/50">
              <div className="flex items-center gap-2 px-1">
                <AlertTriangle className="w-4 h-4 text-warning" />
                <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Ocorrências</h3>
              </div>

              {currentServiceIssueReports.length > 0 && (
                <div className="space-y-3">
                  {currentServiceIssueReports.map(report => {
                    const space = currentChecklist.spaces.find(s => s.id === report.spaceId);
                    return (
                      <div key={report.id} className="bg-card border border-border rounded-xl p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-foreground">{space?.name || 'Setor removido'}</p>
                            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{report.comment}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 shrink-0"
                            onClick={() => deleteIssueReport(report.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-destructive" />
                          </Button>
                        </div>
                        {report.photoUrl && (
                          <img
                            src={report.photoUrl}
                            alt="Ocorrência"
                            className="w-full h-40 object-cover rounded-lg"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {issueFormVisible ? (
                <div className="bg-secondary/30 rounded-xl p-4 space-y-3 border border-border/50">
                  <select
                    value={issueSpaceId}
                    onChange={e => setIssueSpaceId(e.target.value)}
                    className="w-full bg-background border border-input rounded-lg px-3 py-2.5 text-sm"
                  >
                    <option value="">Selecione o setor</option>
                    {currentChecklist.spaces.map(space => (
                      <option key={space.id} value={space.id}>{space.name}</option>
                    ))}
                  </select>
                  <Textarea
                    placeholder="Descreva a ocorrência..."
                    value={issueComment}
                    onChange={e => setIssueComment(e.target.value)}
                    className="min-h-[80px] bg-background"
                  />
                  {issuePhotoPreview ? (
                    <div className="relative">
                      <img src={issuePhotoPreview} alt="Preview" className="w-full h-40 object-cover rounded-lg" />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 h-8 w-8 rounded-full"
                        onClick={() => { setIssuePhotoFile(null); setIssuePhotoPreview(null); }}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-border rounded-xl cursor-pointer hover:bg-background/50 transition-colors">
                      <Camera className="w-5 h-5 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Adicionar Foto</span>
                      <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleIssuePhotoSelect} />
                    </label>
                  )}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => { setIssueFormVisible(false); setIssuePhotoFile(null); setIssuePhotoPreview(null); }}
                    >
                      Cancelar
                    </Button>
                    <Button
                      className="flex-1"
                      onClick={handleAddIssueReport}
                      disabled={!issueSpaceId || !issueComment.trim() || isAddingIssue}
                    >
                      {isAddingIssue ? 'Adicionando...' : 'Adicionar'}
                    </Button>
                  </div>
                </div>
              ) : (
                <Button variant="outline" className="w-full gap-2" onClick={() => setIssueFormVisible(true)}>
                  <Plus className="w-4 h-4" /> Registrar Ocorrência
                </Button>
              )}
            </div>

            <Button
              onClick={() => {
                setStep('scan_end');
                setIsScanning(true);
              }}
              className="w-full gap-2 h-14 text-lg font-bold shadow-lg mt-8"
              variant="default"
            >
              <X className="w-5 h-5" /> Encerrar Atendimento
            </Button>
          </>
        )}

        {step === 'scan_end' && currentLocation && (
          <>
            <div className="text-center pt-8">
              <div className="w-20 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 relative">
                <QrCode className="w-10 h-10 text-primary" />
                <ArrowRight className="w-4 h-4 text-primary absolute -right-2 top-1/2 -translate-y-1/2 bg-background rounded-full border border-primary" />
              </div>
              <h2 className="text-lg font-bold text-foreground">Validar Saída</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Escaneie o QR Code de saída do local: <span className="font-bold text-foreground">{currentLocation.name}</span>
              </p>
            </div>

            <div className="space-y-4">
              <Button onClick={() => setIsScanning(true)} className="w-full gap-2 h-14 text-lg font-bold shadow-lg" size="lg">
                <Camera className="w-6 h-6" /> Escanear QR Code
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-muted-foreground/20"></span>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Ou digite manualmente</span>
                </div>
              </div>

              {showManualInput ? (
                <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                  <Input
                    placeholder="END-loc..."
                    value={qrInput}
                    onChange={e => setQrInput(e.target.value)}
                    className="text-center font-mono"
                  />
                  <div className="flex gap-2">
                    <Button onClick={() => handleEndScan()} className="flex-1 gap-2" variant="secondary" disabled={!qrInput.trim()}>
                      <ArrowRight className="w-4 h-4" /> Validar
                    </Button>
                    <Button onClick={() => setShowManualInput(false)} variant="ghost" size="icon">
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <Button onClick={() => setShowManualInput(true)} variant="ghost" className="w-full text-muted-foreground gap-2">
                  <Keyboard className="w-4 h-4" /> Digitar saída
                </Button>
              )}

              <Button variant="ghost" className="w-full text-xs text-muted-foreground" onClick={() => setStep('in_progress')}>
                Voltar ao Checklist
              </Button>
            </div>
          </>
        )}
      </div>
    </MobileLayout>
  );
};

export default UserNewService;
