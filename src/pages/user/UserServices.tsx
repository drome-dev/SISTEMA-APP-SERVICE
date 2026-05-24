import React, { useState, useMemo } from 'react';
import { format, isSameDay, intervalToDuration } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  CheckCircle,
  Clock,
  WifiOff,
  Calendar as CalendarIcon,
  CheckSquare,
  Timer,
  FileText,
  ChevronRight,
  MapPin,
  Layout,
  CheckCircle2,
  AlertTriangle,
  Image
} from 'lucide-react';
import MobileLayout from '@/components/MobileLayout';
import { useData, ServiceRecord, Location } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useNavigate } from 'react-router-dom';
import StatCard from '@/components/StatCard';

const UserServices = () => {
  const navigate = useNavigate();
  const { services, locations, checklists, issueReports } = useData();
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedService, setSelectedService] = useState<ServiceRecord | null>(null);
  const [selectedPhotoUrl, setSelectedPhotoUrl] = useState<string | null>(null);

  const dayServices = useMemo(() => {
    return services
      .filter(s => s.userId === user?.id && isSameDay(new Date(s.startTime), selectedDate))
      .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  }, [services, user?.id, selectedDate]);

  const ongoingServices = dayServices.filter(s => s.status === 'in_progress');
  const completedServices = dayServices.filter(s => s.status === 'completed');

  const metrics = useMemo(() => {
    const completed = completedServices;
    const total = completed.length;

    if (total === 0) return { total, avgTime: '0 min' };

    const totalMinutes = completed.reduce((acc, s) => {
      if (s.endTime) {
        return acc + (new Date(s.endTime).getTime() - new Date(s.startTime).getTime()) / 60000;
      }
      return acc;
    }, 0);

    const avg = Math.round(totalMinutes / total);
    return {
      total,
      avgTime: `${avg} min`
    };
  }, [completedServices]);

  const formatDuration = (start: string, end?: string) => {
    if (!end) return '-';
    const duration = intervalToDuration({
      start: new Date(start),
      end: new Date(end)
    });

    if (duration.hours) {
      return `${duration.hours}h ${duration.minutes}min`;
    }
    return `${duration.minutes}min`;
  };

  const ChecklistResults = ({ service }: { service: ServiceRecord }) => {
    const checklist = checklists.find(c => c.id === service.checklistId);

    if (!checklist || !service.checklistResponses || Object.keys(service.checklistResponses).length === 0) {
      return (
        <div className="mt-4 p-4 bg-muted/30 rounded-2xl text-center">
          <p className="text-[10px] text-muted-foreground uppercase font-black">Nenhum checklist enviado</p>
        </div>
      );
    }

    return (
      <div className="mt-4 space-y-4">
        <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] px-1">Checklist Enviado</h4>
        <div className="space-y-4">
          {checklist.spaces.map(space => (
            <div key={space.id} className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                <Layout className="w-3.5 h-3.5 text-primary" />
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">{space.name}</p>
              </div>
              <div className="bg-muted/30 rounded-2xl p-4 space-y-3">
                {space.items.map(item => {
                  const response = service.checklistResponses[item.id];
                  return (
                    <div key={item.id} className="flex items-start gap-3">
                      <div className="mt-0.5">
                        {item.type === 'text' ? (
                          <FileText className="w-3.5 h-3.5 text-primary/60" />
                        ) : response === true ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                        ) : (
                          <div className="w-3.5 h-3.5 rounded-full border-2 border-muted-foreground/30" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-foreground font-bold leading-tight mb-1">{item.text}</p>
                        {item.type === 'text' && response && (
                          <p className="text-[11px] text-muted-foreground italic bg-background/50 p-2.5 rounded-xl border border-border/30">
                            "{response}"
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <MobileLayout>
      <div className="p-4 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black text-foreground">Meus Serviços</h2>
            <p className="text-xs text-muted-foreground">Histórico e performance</p>
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="rounded-2xl gap-2 border-primary/20 bg-primary/5 hover:bg-primary/10 transition-all">
                <CalendarIcon className="w-4 h-4 text-primary" />
                <span className="font-bold text-xs">{format(selectedDate, "dd 'de' MMM", { locale: ptBR })}</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 rounded-xl overflow-hidden" align="end">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Ativos */}
        {ongoingServices.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] px-1 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-warning rounded-full animate-pulse" />
              Em Andamento
            </h3>
            <div className="space-y-2">
              {ongoingServices.map(srv => {
                const loc = locations.find(l => l.id === srv.locationId);
                return (
                  <div
                    key={srv.id}
                    className="bg-warning/5 border border-warning/20 rounded-2xl p-4 flex items-center justify-between group active:scale-[0.98] transition-all cursor-pointer"
                    onClick={() => navigate('/user/new-service')}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-warning/10 rounded-xl flex items-center justify-center">
                        <Clock className="w-5 h-5 text-warning" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-foreground">{loc?.name || 'Local'}</p>
                        <p className="text-[10px] font-mono text-muted-foreground">Iniciado às {format(new Date(srv.startTime), 'HH:mm')}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-warning/40 group-hover:text-warning" />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Métricas do Dia */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <StatCard
            icon={CheckSquare}
            label="Realizados"
            value={metrics.total}
            color="success"
          />
          <StatCard
            icon={Timer}
            label="Média Tempo"
            value={metrics.avgTime}
            color="primary"
          />
        </div>

        {/* Realizados */}
        <div className="space-y-3 pb-8">
          <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] px-1">Realizados</h3>
          {completedServices.length === 0 ? (
            <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed border-border">
              <p className="text-xs text-muted-foreground font-medium">Nenhum serviço concluído neste dia</p>
            </div>
          ) : (
            <div className="space-y-2">
              {completedServices.map(srv => {
                const loc = locations.find(l => l.id === srv.locationId);
                return (
                  <div
                    key={srv.id}
                    className="bg-card border border-border rounded-2xl p-4 flex items-center justify-between group active:scale-[0.98] transition-all hover:border-primary/20"
                    onClick={() => setSelectedService(srv)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-success/10 rounded-xl flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-success" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-foreground">{loc?.name || 'Local'}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-[10px] font-mono text-muted-foreground">
                            {format(new Date(srv.startTime), 'HH:mm')} - {srv.endTime ? format(new Date(srv.endTime), 'HH:mm') : '-'}
                          </p>
                          {!srv.synced && <WifiOff className="w-3 h-3 text-warning" />}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-primary transition-colors" />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal de Detalhes do Serviço */}
      <Dialog open={!!selectedService} onOpenChange={() => setSelectedService(null)}>
        <DialogContent className="max-w-sm mx-4 rounded-xl p-6 border-none shadow-2xl overflow-hidden">
          {selectedService && (() => {
            const loc = locations.find(l => l.id === selectedService.locationId);
            return (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-inner ${selectedService.status === 'completed' ? 'bg-success/10' : 'bg-warning/10'}`}>
                    {selectedService.status === 'completed' ? '✅' : '⏳'}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-black text-lg leading-tight text-foreground">{loc?.name || 'Local'}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <MapPin className="w-3 h-3 text-muted-foreground" />
                      <p className="text-[10px] text-muted-foreground line-clamp-1">{loc?.address || 'Endereço não informado'}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10">
                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-1">Horário</p>
                    <p className="text-sm font-black text-foreground">
                      {format(new Date(selectedService.startTime), 'HH:mm')}
                      {selectedService.endTime && ` - ${format(new Date(selectedService.endTime), 'HH:mm')}`}
                    </p>
                  </div>
                  <div className="bg-accent/5 p-4 rounded-2xl border border-accent/10">
                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-1">Duração</p>
                    <p className="text-sm font-black text-foreground">
                      {selectedService.status === 'completed'
                        ? formatDuration(selectedService.startTime, selectedService.endTime)
                        : 'Em curso...'}
                    </p>
                  </div>
                </div>

                <ChecklistResults service={selectedService} />

                {(() => {
                  const srvIssueReports = issueReports.filter(r => r.serviceId === selectedService.id);
                  if (srvIssueReports.length === 0) return null;
                  return (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 px-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-warning" />
                        <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Ocorrências</h4>
                      </div>
                      <div className="space-y-2">
                        {srvIssueReports.map(report => {
                          const space = checklists
                            .find(c => c.id === selectedService.checklistId)
                            ?.spaces.find(s => s.id === report.spaceId);
                          return (
                            <div key={report.id} className="bg-warning/5 border border-warning/10 rounded-xl p-4 space-y-2">
                              <div>
                                <p className="text-[11px] font-bold text-foreground">{space?.name || 'Setor removido'}</p>
                                <p className="text-[11px] text-muted-foreground mt-1 italic">"{report.comment}"</p>
                              </div>
                              {report.photoUrl && (
                                <img
                                  src={report.photoUrl}
                                  alt="Ocorrência"
                                  className="w-full h-36 object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                                  onClick={() => setSelectedPhotoUrl(report.photoUrl)}
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                <Button
                  onClick={() => setSelectedService(null)}
                  className="w-full rounded-2xl font-bold py-6 text-sm bg-foreground text-background hover:bg-foreground/90 transition-all active:scale-[0.98]"
                >
                  Fechar Detalhes
                </Button>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedPhotoUrl} onOpenChange={() => setSelectedPhotoUrl(null)}>
        <DialogContent className="max-w-sm mx-4 rounded-xl p-2 border-none shadow-2xl overflow-hidden bg-black/90">
          {selectedPhotoUrl && (
            <img src={selectedPhotoUrl} alt="Ocorrência" className="w-full h-auto object-contain rounded-2xl" />
          )}
        </DialogContent>
      </Dialog>
    </MobileLayout>
  );
};

export default UserServices;
