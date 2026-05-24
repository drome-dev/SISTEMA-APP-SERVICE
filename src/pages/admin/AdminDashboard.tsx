import React, { useState } from 'react';
import { DateRange } from "react-day-picker";
import MobileLayout from '@/components/MobileLayout';
import { useData, User, Location, ServiceRecord } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Users, MapPin, CheckCircle, Clock, AlertTriangle, Calendar as CalendarIcon, ChevronRight, FileText, Layout, Download, AlertCircle } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { format, isSameDay, startOfDay, startOfWeek, startOfMonth, isAfter, isBefore, endOfDay, subDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const ChecklistResults = ({ service, checklists, issueReports, onPhotoClick }: { service: ServiceRecord, checklists: any[], issueReports: any[], onPhotoClick: (url: string) => void }) => {
  const checklist = checklists.find(c => c.id === service.checklistId);
  const [expandedSpaces, setExpandedSpaces] = useState<Record<string, boolean>>({});

  if (!checklist || Object.keys(service.checklistResponses).length === 0) return null;

  const toggleSpace = (spaceId: string) => {
    setExpandedSpaces(prev => ({ ...prev, [spaceId]: !prev[spaceId] }));
  };

  return (
    <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
      <div className="flex items-center gap-1.5 px-1">
        <Layout className="w-3 h-3 text-blue-400" />
        <p className="text-[9px] font-bold text-blue-500 uppercase tracking-wider flex-1 truncate">{checklist.name}</p>
        <span className="text-[7px] font-black text-blue-400 uppercase tracking-widest">Checklist</span>
      </div>

      <div className="space-y-1">
        {checklist.spaces.map(space => {
          const spaceItems = space.items;
          if (spaceItems.length === 0) return null;
          const isExpanded = !!expandedSpaces[space.id];

          return (
            <div key={space.id} className="overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleSpace(space.id);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-2 text-left transition-colors ${isExpanded ? 'bg-blue-50' : 'hover:bg-slate-100/30'}`}
              >
                <h5 className="text-[9px] font-bold text-slate-600 uppercase tracking-wider flex-1 truncate">{space.name}</h5>
                <ChevronRight className={`w-3 h-3 shrink-0 transition-all duration-200 ${isExpanded ? 'text-blue-500 rotate-90' : 'text-slate-300'}`} />
              </button>

              {isExpanded && (
                <div className="px-2.5 pb-2 pt-1 space-y-1 border-t border-slate-100">
                  {spaceItems.map(item => {
                    const response = service.checklistResponses[item.id];
                    return (
                      <div key={item.id} className="flex items-start gap-2 py-0.5">
                        <div className="mt-0.5 shrink-0">
                          {item.type === 'text' ? (
                            <FileText className="w-2.5 h-2.5 text-blue-300" />
                          ) : response === true ? (
                            <CheckCircle className="w-2.5 h-2.5 text-green-400" />
                          ) : (
                            <div className="w-2 h-2 mt-0.5 rounded-full border border-slate-200" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-[9px] leading-snug ${response === true ? 'text-slate-800 font-medium' : 'text-slate-400'}`}>
                            {item.text}
                          </p>
                          {item.type === 'text' && response && (
                            <p className="text-[8px] text-slate-500 italic mt-0.5 leading-relaxed bg-white px-2 py-1 rounded border border-slate-100">
                              "{response}"
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {(() => {
        const srvIssueReports = issueReports.filter((r: any) => r.serviceId === service.id);
        if (srvIssueReports.length === 0) return null;
        return (
          <div className="pt-2 space-y-2 border-t border-slate-100">
            <div className="flex items-center gap-1.5 px-1">
              <AlertTriangle className="w-3 h-3 text-amber-400" />
              <p className="text-[9px] font-bold text-amber-500 uppercase tracking-wider">Ocorrências</p>
            </div>
            <div className="space-y-1.5">
              {srvIssueReports.map(report => {
                const space = checklists
                  .find((c: any) => c.id === service.checklistId)
                  ?.spaces.find((s: any) => s.id === report.spaceId);
                return (
                  <div key={report.id} className="bg-amber-50 border border-amber-100 rounded-lg px-2.5 py-2 space-y-1.5">
                    <p className="text-[8px] font-bold text-slate-500 uppercase tracking-wider">{space?.name || 'Setor removido'}</p>
                    <p className="text-[9px] text-slate-600 leading-snug">"{report.comment}"</p>
                    {report.photoUrl && (
                      <img
                        src={report.photoUrl}
                        alt="Ocorrência"
                        className="w-full h-24 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => onPhotoClick(report.photoUrl)}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}
    </div>
  );
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const { users, locations, services, checklists, issueReports } = useData();
  const [selectedPhotoUrl, setSelectedPhotoUrl] = useState<string | null>(null);
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(),
    to: new Date(),
  });
  const [selectedColaborator, setSelectedColaborator] = useState<User | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [rangeTab, setRangeTab] = useState<'day' | 'week' | 'month'>('day');
  const [expandedLocationId, setExpandedLocationId] = useState<string | null>(null);
  const [locationOrder, setLocationOrder] = useState<string[]>(() => {
    const saved = user?.id ? localStorage.getItem(`locationOrder_${user.id}`) : null;
    return saved ? JSON.parse(saved) : [];
  });
  const dragItem = React.useRef<number | null>(null);
  const dragOverItem = React.useRef<number | null>(null);
  const clickTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const referenceDate = date?.from || new Date();

  // Sync location order with locations list
  React.useEffect(() => {
    setLocationOrder(prev => {
      const currentIds = new Set(locations.map(l => l.id));
      const filtered = prev.filter(id => currentIds.has(id));
      const newIds = locations.filter(l => !prev.includes(l.id)).map(l => l.id);
      return [...filtered, ...newIds];
    });
  }, [locations]);

  // Persist order to localStorage
  React.useEffect(() => {
    if (user?.id && locationOrder.length > 0) {
      localStorage.setItem(`locationOrder_${user.id}`, JSON.stringify(locationOrder));
    }
  }, [locationOrder, user?.id]);

  // Filter services by selected date range
  const dayServices = services.filter(s => {
    const sDate = new Date(s.startTime);
    if (date?.from && date?.to) {
      return (isAfter(sDate, startOfDay(date.from)) || isSameDay(sDate, startOfDay(date.from))) &&
        (isBefore(sDate, endOfDay(date.to)) || isSameDay(sDate, endOfDay(date.to)));
    }
    if (date?.from) {
      return isSameDay(sDate, date.from);
    }
    return false;
  });

  const calculateAvgTime = (userServices: ServiceRecord[]) => {
    const completed = userServices.filter(s => s.status === 'completed' && s.endTime);
    if (completed.length === 0) return '0 min';

    const totalMinutes = completed.reduce((acc, s) => {
      const start = new Date(s.startTime).getTime();
      const end = new Date(s.endTime!).getTime();
      return acc + (end - start);
    }, 0) / (1000 * 60);

    const avg = Math.round(totalMinutes / completed.length);
    if (avg >= 60) {
      const hours = Math.floor(avg / 60);
      const mins = avg % 60;
      return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    }
    return `${avg} min`;
  };

  const getUserMetrics = (user: User) => {
    const userSrvs = dayServices.filter(s => s.userId === user.id);
    const uniqueLocations = new Set(userSrvs.map(s => s.locationId)).size;
    const completed = userSrvs.filter(s => s.status === 'completed').length;
    const progress = userSrvs.filter(s => s.status === 'in_progress').length;

    return {
      locationsCount: uniqueLocations,
      completed,
      progress,
      avgTime: calculateAvgTime(userSrvs)
    };
  };

  const calculateCompletion = (srv: ServiceRecord) => {
    const chk = checklists.find(c => c.id === srv.checklistId);
    if (!chk) return '0%';

    let totalItems = 0;
    let completedItems = 0;

    chk.spaces.forEach((space: any) => {
      space.items.forEach((item: any) => {
        if (item.type !== 'text') {
          totalItems++;
          if (srv.checklistResponses[item.id] !== undefined) {
            completedItems++;
          }
        }
      });
    });

    if (totalItems === 0) return '100%';
    return `${Math.round((completedItems / totalItems) * 100)}%`;
  };

  const calculateDuration = (srv: ServiceRecord) => {
    const start = new Date(srv.startTime).getTime();
    const end = srv.endTime ? new Date(srv.endTime).getTime() : new Date().getTime();
    const diffMinutes = Math.floor((end - start) / (1000 * 60));

    if (diffMinutes < 60) return `${diffMinutes}m`;
    const hours = Math.floor(diffMinutes / 60);
    const mins = diffMinutes % 60;
    return `${hours}h ${mins}m`;
  };

  const generateReport = (type: 'user' | 'location', data: any, period: 'day' | 'week' | 'month', selectedDate: Date, isDetailed: boolean = false) => {
    const doc = new jsPDF();
    const title = type === 'user' ? `Relatório de Produtividade - ${data.name}` : `Relatório de Atividades - ${data.name}`;
    const periodLabel = period === 'day' ? format(selectedDate, 'dd/MM/yyyy') :
      period === 'week' ? `Semana de ${format(startOfWeek(selectedDate, { weekStartsOn: 0 }), 'dd/MM')} a ${format(selectedDate, 'dd/MM/yyyy')}` :
        `Mês de ${format(selectedDate, 'MMMM/yyyy', { locale: ptBR })}`;

    doc.setFontSize(18);
    doc.text(title, 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Período: ${periodLabel}`, 14, 30);
    doc.text(`Tipo: ${isDetailed ? 'Detalhado' : 'Simples'}`, 14, 35);
    doc.text(`Gerado em: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 14, 40);

    const filteredServices = services.filter(s => {
      const isEntity = type === 'user' ? s.userId === data.id : s.locationId === data.id;
      if (!isEntity) return false;
      const sDate = new Date(s.startTime);
      if (period === 'day') return isSameDay(sDate, selectedDate);
      if (period === 'week') {
        const start = startOfWeek(selectedDate, { weekStartsOn: 0 });
        const end = endOfDay(selectedDate);
        return (isAfter(sDate, start) || isSameDay(sDate, start)) && (isBefore(sDate, end) || isSameDay(sDate, end));
      }
      if (period === 'month') {
        const start = startOfMonth(selectedDate);
        const end = endOfDay(selectedDate);
        return (isAfter(sDate, start) || isSameDay(sDate, start)) && (isBefore(sDate, end) || isSameDay(sDate, end));
      }
      return false;
    }).sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

    const tableData: any[] = [];

    filteredServices.forEach(srv => {
      const loc = locations.find(l => l.id === srv.locationId);
      const usr = users.find(u => u.id === srv.userId);
      const chk = checklists.find(c => c.id === srv.checklistId);

      tableData.push([
        format(new Date(srv.startTime), 'dd/MM/yyyy'),
        type === 'user' ? (loc?.name || '-') : (usr?.name || '-'),
        chk?.name || '-',
        calculateCompletion(srv),
        format(new Date(srv.startTime), 'HH:mm'),
        srv.endTime ? format(new Date(srv.endTime), 'HH:mm') : '-',
        calculateDuration(srv),
        srv.status === 'completed' ? 'Concluído' : 'Em curso'
      ]);

      if (isDetailed && chk && srv.checklistResponses && Object.keys(srv.checklistResponses).length > 0) {
        chk.spaces.forEach((space: any) => {
          const spaceItems = space.items;
          const hasResponsesInSpace = spaceItems.some((item: any) => srv.checklistResponses[item.id] !== undefined);
          if (!hasResponsesInSpace) return;

          tableData.push(['', `[ESPAÇO: ${space.name.toUpperCase()}]`, '', '', '', '', '', '']);

          spaceItems.forEach((item: any) => {
            const response = srv.checklistResponses[item.id];
            if (response === undefined) return;

            let responseText = '';
            if (item.type === 'text') {
              responseText = response?.toString() || '-';
            } else {
              responseText = response === true ? 'SIM' : 'NÃO';
            }

            tableData.push(['', `  • ${item.text}`, '', `Resp: ${responseText}`, '', '', '', '']);
          });
        });
        tableData.push(['', '', '', '', '', '', '', '']);
      }
    });

    autoTable(doc, {
      startY: 48,
      head: [['Data', type === 'user' ? 'Local' : 'Colaborador', 'Checklist', '%', 'Início', 'Fim', 'Tempo', 'Status']],
      body: tableData,
      headStyles: { fillColor: [0, 81, 196] },
       alternateRowStyles: { fillColor: [249, 250, 251] },
      styles: { fontSize: 8, cellPadding: 2, halign: 'center' },
      columnStyles: {
        0: { cellWidth: 20 },
        1: { cellWidth: 'auto', halign: 'left' },
        2: { cellWidth: 30 },
      }
    });

    doc.save(`relatorio_${type}_${data.name.toLowerCase().replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <MobileLayout>
      <div className="relative">
        <div className="bg-[#0051C4] pb-24 -mt-1 lg:pb-16" />

        <div className="px-6 -mt-16 relative z-10 space-y-8 lg:-mt-12 lg:px-10 lg:max-w-7xl lg:mx-auto lg:w-full">
          <div className="flex items-center justify-end mb-8">

            <Popover>
              <PopoverTrigger asChild>
                <button className="bg-white px-4 py-2 rounded-full flex items-center gap-2 shadow-lg active:scale-95 transition-transform">
                  <span className="text-blue-900 font-extrabold text-xs whitespace-nowrap uppercase">
                    {date?.from ? format(date.from, "dd 'de' MMM", { locale: ptBR }) : "Hoje"}
                  </span>
                  <CalendarIcon className="text-blue-900" size={16} />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="range"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                  numberOfMonths={1}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="pt-2 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500 lg:pt-6 lg:pb-6">
            {(() => {
              const inProgressCount = locations.filter(loc => dayServices.some(s => s.locationId === loc.id && s.status === 'in_progress')).length;
              const completedCount = locations.filter(loc => dayServices.some(s => s.locationId === loc.id && s.status === 'completed')).length;
              const noActivityCount = locations.length - inProgressCount - completedCount;
              return (
                <div className="flex items-center justify-center gap-3 mb-5">
                  <div className="bg-slate-100 rounded-2xl px-5 py-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-slate-400" />
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{noActivityCount} A Realizar</span>
                  </div>
                  <div className="bg-slate-100 rounded-2xl px-5 py-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest">{inProgressCount} Andamento</span>
                  </div>
                  <div className="bg-slate-100 rounded-2xl px-5 py-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-400" />
                    <span className="text-[10px] font-black text-green-600 uppercase tracking-widest">{completedCount} Concluídos</span>
                  </div>
                </div>
              );
            })()}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {locations.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="text-slate-400 font-bold text-sm">Nenhum local cadastrado</p>
                </div>
              ) : (
                locationOrder
                  .map(id => locations.find(l => l.id === id))
                  .filter((loc): loc is Location => !!loc)
                  .map((loc, index) => {
                    const srv = dayServices
                      .filter(s => s.locationId === loc.id)
                      .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())[0];
                    const usr = srv ? users.find(u => u.id === srv.userId) : null;
                    const hasAlerts = srv ? issueReports.some((r: any) => r.serviceId === srv.id) : false;
                    return (
                      <div
                        key={loc.id}
                        draggable
                        onDragStart={() => { dragItem.current = index; }}
                        onDragEnter={() => { dragOverItem.current = index; }}
                        onDragEnd={() => {
                          if (dragItem.current === null || dragOverItem.current === null) return;
                          const newOrder = [...locationOrder];
                          const draggedId = newOrder[dragItem.current];
                          newOrder.splice(dragItem.current, 1);
                          newOrder.splice(dragOverItem.current, 0, draggedId);
                          setLocationOrder(newOrder);
                          dragItem.current = null;
                          dragOverItem.current = null;
                        }}
                        onDragOver={(e) => e.preventDefault()}
                        className={`rounded-xl border-2 shadow-sm p-4 flex flex-col gap-1.5 cursor-grab active:cursor-grabbing transition-all hover:shadow-md ${
                          !srv
                            ? 'bg-slate-50 border-slate-200 border-dashed hover:border-slate-400'
                            : srv.status === 'completed'
                              ? 'bg-green-50 border-green-200 hover:border-green-300'
                              : 'bg-amber-50 border-amber-200 hover:border-amber-300'
                        }`}
                        onClick={() => {
                          if (clickTimer.current) {
                            clearTimeout(clickTimer.current);
                            clickTimer.current = null;
                            setSelectedLocation(loc);
                          } else {
                            clickTimer.current = setTimeout(() => {
                              clickTimer.current = null;
                              setExpandedLocationId(prev => prev === loc.id ? null : loc.id);
                            }, 250);
                          }
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-2">
                            {!srv
                              ? <MapPin size={16} className="text-slate-400 shrink-0" />
                              : srv.status === 'completed'
                                ? <CheckCircle size={16} className="text-green-600 shrink-0" />
                                : <Clock size={16} className="text-amber-600 shrink-0" />
                            }
                            <p className="font-bold text-slate-900 text-sm leading-tight truncate">{loc.name}</p>
                            <p className="text-xs text-slate-500 truncate">{usr?.name || 'Sem atividade'}</p>
                          </div>
                          {hasAlerts && (
                            <AlertCircle size={16} className="text-amber-500 shrink-0" />
                          )}
                        </div>
                        {srv && (
                          <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-200 pt-2">
                            <div className="flex items-center gap-1.5">
                              <span>{format(new Date(srv.startTime), 'HH:mm')}</span>
                              <span className="text-slate-300">→</span>
                              <span className={srv.endTime ? '' : 'text-amber-600 font-bold'}>
                                {srv.endTime ? format(new Date(srv.endTime), 'HH:mm') : 'Agora'}
                              </span>
                            </div>
                            <span className="text-slate-400 font-medium">{calculateDuration(srv)}</span>
                            <span className={`font-black px-2 py-0.5 rounded-full text-[8px] uppercase tracking-wider ${
                              calculateCompletion(srv) === '100%' ? 'bg-green-200 text-green-700' :
                              calculateCompletion(srv) === '0%' ? 'bg-slate-200 text-slate-500' :
                              'bg-blue-200 text-blue-700'
                            }`}>
                              {calculateCompletion(srv)}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })
              )}
            </div>

            {(() => {
              const fifteenDaysAgo = subDays(referenceDate, 15);
              const isGeneral = !expandedLocationId;
              const targetLoc = isGeneral ? null : locations.find(l => l.id === expandedLocationId);

              const relevantServices = isGeneral
                ? services.filter(s => isAfter(new Date(s.startTime), fifteenDaysAgo))
                : services.filter(s =>
                    s.locationId === targetLoc?.id &&
                    isAfter(new Date(s.startTime), fifteenDaysAgo)
                  );
              const completedSrvs = relevantServices.filter(s => s.status === 'completed' && s.endTime);

              // Most frequent user
              const userCounts: Record<string, number> = {};
              relevantServices.forEach(s => {
                userCounts[s.userId] = (userCounts[s.userId] || 0) + 1;
              });
              const topUserId = Object.entries(userCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
              const topUser = topUserId ? users.find(u => u.id === topUserId) : null;

              // Average time
              const avgTime = calculateAvgTime(completedSrvs);

              // Average checklist completion
              const avgCompletion = completedSrvs.length > 0
                ? Math.round(completedSrvs.reduce((acc, s) => acc + parseInt(calculateCompletion(s)), 0) / completedSrvs.length)
                : 0;

              const historyServices = relevantServices
                .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
                .slice(0, 30);

              return (
                <div className="w-full bg-white rounded-xl border-2 border-slate-100 shadow-sm p-5 mt-2">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-black text-slate-900 text-base tracking-tight">
                      {isGeneral ? 'Métricas Gerais' : targetLoc?.name}
                    </h3>
                    {!isGeneral && (
                      <button
                        onClick={() => setExpandedLocationId(null)}
                        className="text-slate-400 hover:text-slate-600 text-xs font-bold uppercase tracking-wider"
                      >
                        Gerais
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-3 mb-5">
                    <div className="bg-blue-50 rounded-2xl p-4 text-center">
                      <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest mb-1">Mais Realizou</p>
                      <p className="font-black text-slate-900 text-sm truncate">{topUser?.name || '-'}</p>
                      <p className="text-[10px] text-slate-500">{topUserId ? `${userCounts[topUserId]} serviços` : ''}</p>
                    </div>
                    <div className="bg-teal-50 rounded-2xl p-4 text-center">
                      <p className="text-[9px] font-black text-teal-500 uppercase tracking-widest mb-1">Tempo Médio</p>
                      <p className="font-black text-slate-900 text-sm">{avgTime}</p>
                      <p className="text-[10px] text-slate-500">{completedSrvs.length} concluídos</p>
                    </div>
                    <div className="bg-amber-50 rounded-2xl p-4 text-center">
                      <p className="text-[9px] font-black text-amber-500 uppercase tracking-widest mb-1">Checklist Médio</p>
                      <p className="font-black text-slate-900 text-sm">{avgCompletion}%</p>
                      <p className="text-[10px] text-slate-500">últimos 15 dias</p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-slate-100">
                          <th className="text-[9px] font-black text-slate-400 uppercase tracking-widest pb-2 pr-3">{isGeneral ? 'Local' : 'Data'}</th>
                          <th className="text-[9px] font-black text-slate-400 uppercase tracking-widest pb-2 pr-3">Colaborador</th>
                          <th className="text-[9px] font-black text-slate-400 uppercase tracking-widest pb-2 pr-3 text-center">Início</th>
                          <th className="text-[9px] font-black text-slate-400 uppercase tracking-widest pb-2 pr-3 text-center">Fim</th>
                          <th className="text-[9px] font-black text-slate-400 uppercase tracking-widest pb-2 pr-3 text-center">Tempo</th>
                          <th className="text-[9px] font-black text-slate-400 uppercase tracking-widest pb-2 text-center">%</th>
                        </tr>
                      </thead>
                      <tbody>
                        {historyServices.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="text-center py-8 text-slate-400 text-xs font-bold">
                              Nenhum serviço nos últimos 15 dias
                            </td>
                          </tr>
                        ) : (
                          historyServices.map(srv => {
                            const usr = users.find(u => u.id === srv.userId);
                            const loc = locations.find(l => l.id === srv.locationId);
                            return (
                              <tr key={srv.id} className="border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors" onClick={() => {
                                const l = locations.find(loc => loc.id === srv.locationId);
                                if (l) {
                                  setSelectedServiceId(srv.id);
                                  setSelectedLocation(l);
                                }
                              }}>
                                <td className="py-2.5 pr-3">
                                  <p className="text-xs font-medium text-slate-700 truncate max-w-[100px]">{isGeneral ? (loc?.name || '-') : format(new Date(srv.startTime), 'dd/MM')}</p>
                                </td>
                                <td className="py-2.5 pr-3">
                                  <p className="text-xs font-medium text-slate-700 truncate max-w-[100px]">{usr?.name || '-'}</p>
                                </td>
                                <td className="py-2.5 pr-3 text-center">
                                  <p className="text-xs text-slate-500">{format(new Date(srv.startTime), 'HH:mm')}</p>
                                </td>
                                <td className="py-2.5 pr-3 text-center">
                                  <p className="text-xs text-slate-500">
                                    {srv.endTime ? format(new Date(srv.endTime), 'HH:mm') : <span className="text-amber-500 font-bold text-[9px] uppercase tracking-wider">Em curso</span>}
                                  </p>
                                </td>
                                <td className="py-2.5 pr-3 text-center">
                                  <p className="text-xs text-slate-500">{calculateDuration(srv)}</p>
                                </td>
                                <td className="py-2.5 text-center">
                                  <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-full ${
                                    calculateCompletion(srv) === '100%' ? 'bg-green-100 text-green-600' :
                                    calculateCompletion(srv) === '0%' ? 'bg-slate-100 text-slate-400' :
                                    'bg-blue-100 text-blue-600'
                                  }`}>
                                    {calculateCompletion(srv)}
                                  </span>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      <Dialog open={!!selectedColaborator} onOpenChange={(open) => {
        if (!open) {
          setSelectedColaborator(null);
          setSelectedServiceId(null);
          setRangeTab('day');
        }
      }}>
        <DialogContent className="max-w-sm mx-4 lg:max-w-2xl rounded-xl p-6 lg:p-8 border-none shadow-2xl animate-in fade-in zoom-in duration-300 max-h-[85vh] overflow-y-auto">
          {selectedColaborator && (
            <div className="space-y-5 lg:space-y-6">
              <div className="flex flex-col items-center mb-4 text-center lg:flex-row lg:gap-6 lg:text-left">
                <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-slate-50 mb-3 lg:mb-0 bg-blue-50 flex items-center justify-center shrink-0">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedColaborator.name}`} alt={selectedColaborator.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="text-slate-900 font-black text-xl tracking-tight leading-none mb-1 lg:text-2xl">{selectedColaborator.name}</h3>
                  <Badge variant="secondary" className="bg-blue-50 text-blue-500 font-bold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">
                    {selectedColaborator.role === 'admin' ? 'Administrador' : 'Colaborador'}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4">
                <div className="bg-blue-50 p-4 rounded-xl relative overflow-hidden group">
                  <div className="absolute -right-1 -top-1 bg-blue-100 p-3 rounded-full text-blue-600"><Users size={16} /></div>
                  <p className="text-2xl font-black text-slate-900 leading-none mb-1">{getUserMetrics(selectedColaborator).completed}</p>
                  <p className="text-[8px] font-bold text-blue-900 uppercase tracking-widest lg:text-[10px]">Atendimentos</p>
                </div>
                <div className="bg-teal-500 p-4 rounded-xl relative overflow-hidden group">
                  <div className="absolute -right-1 -top-1 bg-white/20 p-3 rounded-full text-white"><Clock size={16} /></div>
                  <p className="text-2xl font-black text-white leading-none mb-1">{getUserMetrics(selectedColaborator).avgTime}</p>
                  <p className="text-[8px] font-bold text-white uppercase tracking-widest lg:text-[10px]">Tempo Médio</p>
                </div>
                <div className="bg-amber-50 p-4 rounded-xl relative overflow-hidden group hidden lg:block">
                  <div className="absolute -right-1 -top-1 bg-amber-100 p-3 rounded-full text-amber-600"><MapPin size={16} /></div>
                  <p className="text-2xl font-black text-slate-900 leading-none mb-1">{getUserMetrics(selectedColaborator).locationsCount}</p>
                  <p className="text-[8px] font-bold text-amber-700 uppercase tracking-widest lg:text-[10px]">Locais Visitados</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] lg:text-xs">Linha do Tempo</h4>
                  <div className="flex bg-slate-100 rounded-xl p-0.5">
                    {(['day', 'week', 'month'] as const).map(p => (
                      <button key={p} onClick={() => setRangeTab(p)} className={`px-3 py-1 text-[9px] font-black rounded-lg transition-all lg:text-xs ${rangeTab === p ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}>
                        {p === 'day' ? 'DIA' : p === 'week' ? 'SEM' : 'MÊS'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 max-h-[200px] overflow-y-auto space-y-3 lg:max-h-[300px]">
                  {services.filter(s => s.userId === selectedColaborator.id).length === 0 ? (
                    <p className="text-center py-4 text-slate-400 text-[10px] font-bold uppercase tracking-widest">Sem registros</p>
                  ) : (
                    <div className="lg:grid lg:grid-cols-2 lg:gap-3">
                    {services.filter(s => s.userId === selectedColaborator.id).slice(-5).reverse().map(srv => {
                      const loc = locations.find(l => l.id === srv.locationId);
                      return (
                        <div key={srv.id} className="flex flex-col border-b border-slate-100 last:border-0 pb-2 mb-2 lg:border lg:border-slate-100 lg:rounded-xl lg:p-3 lg:mb-0">
                          <p className="text-[10px] font-black text-slate-900 line-clamp-1 lg:text-sm">{loc?.name}</p>
                          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter lg:text-[10px]">
                            {format(new Date(srv.startTime), 'dd/MM HH:mm')} {srv.endTime && '→ ' + format(new Date(srv.endTime), 'HH:mm')}
                          </p>
                        </div>
                      );
                    })}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button variant="outline" className="flex-1 rounded-2xl font-black text-xs h-12 border-blue-100 text-blue-600 lg:h-14 lg:text-sm" onClick={() => generateReport('user', selectedColaborator, rangeTab, referenceDate, true)}>
                  <Download size={14} className="mr-2" /> RELATÓRIO
                </Button>
                <Button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xs h-12 lg:h-14 lg:text-sm" onClick={() => setSelectedColaborator(null)}>
                  FECHAR
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedLocation} onOpenChange={() => { setSelectedLocation(null); setSelectedServiceId(null); }}>
        <DialogContent className="max-w-sm mx-4 lg:max-w-2xl rounded-xl p-6 lg:p-8 border-none shadow-2xl animate-in slide-in-from-bottom-4 duration-300 max-h-[85vh] overflow-y-auto">
          {selectedLocation && (
            <div className="space-y-5 lg:space-y-6">
              <div className="flex gap-4 items-start mb-2">
                <div className="bg-blue-50 p-3 rounded-2xl text-blue-600"><MapPin size={24} /></div>
                <div>
                  <h3 className="text-slate-900 font-black text-xl leading-none mb-1 lg:text-2xl">{selectedLocation.name}</h3>
                  <p className="text-slate-400 text-[9px] font-bold uppercase tracking-wider lg:text-xs">{selectedLocation.address}</p>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-5 space-y-4">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1 lg:text-xs">Atividades recentes</p>
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 lg:max-h-[400px]">
                  {services.filter(s => s.locationId === selectedLocation.id).length === 0 ? (
                    <div className="py-12 text-center"><p className="text-slate-900 font-bold text-sm">Nenhum atendimento</p></div>
                  ) : (
                    services.filter(s => s.locationId === selectedLocation.id).slice(-5).reverse().map(srv => {
                      const usr = users.find(u => u.id === srv.userId);
                      return (
                        <div key={srv.id} className={`bg-white p-4 rounded-2xl border ${
                          srv.id === selectedServiceId ? 'border-blue-400 ring-2 ring-blue-200' : 'border-slate-100'
                        }`}>
                          <div className="flex items-center gap-3 mb-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              srv.status === 'completed' ? 'bg-green-50 text-green-500' : 'bg-amber-50 text-amber-500'
                            }`}>
                              {srv.status === 'completed' ? <CheckCircle size={16} /> : <Clock size={16} />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-black text-slate-900 truncate leading-tight">{usr?.name}</p>
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">
                                {format(new Date(srv.startTime), 'HH:mm')}
                              </p>
                            </div>
                            <span className={`text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider whitespace-nowrap shrink-0 ${
                              srv.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'
                            }`}>
                              {srv.status === 'completed' ? format(new Date(srv.endTime!), 'HH:mm') : 'EM CURSO'}
                            </span>
                          </div>
                          {srv.status === 'completed' && <ChecklistResults service={srv} checklists={checklists} issueReports={issueReports} onPhotoClick={setSelectedPhotoUrl} />}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 rounded-2xl font-black text-xs h-12 border-blue-100 text-blue-600 lg:h-14 lg:text-sm" onClick={() => generateReport('location', selectedLocation, 'month', referenceDate, true)}>
                   <Download size={14} className="mr-2" /> RELATÓRIO
                </Button>
                <Button variant="secondary" className="flex-1 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs h-12 lg:h-14 lg:text-sm" onClick={() => setSelectedLocation(null)}>
                  FECHAR
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedPhotoUrl} onOpenChange={() => setSelectedPhotoUrl(null)}>
        <DialogContent className="max-w-sm mx-4 lg:max-w-3xl rounded-xl p-2 border-none shadow-2xl bg-black/90 max-h-[85vh] overflow-y-auto">
          {selectedPhotoUrl && (
            <img src={selectedPhotoUrl} alt="Ocorrência" className="w-full h-auto object-contain rounded-xl" />
          )}
        </DialogContent>
      </Dialog>
    </MobileLayout>
  );
};

export default AdminDashboard;
