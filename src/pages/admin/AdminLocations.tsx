import React, { useState } from 'react';
import MobileLayout from '@/components/MobileLayout';
import { useData, Location } from '@/contexts/DataContext';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Trash2, MapPin, QrCode, Edit2, Download } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Badge } from '@/components/ui/badge';

const AdminLocations = () => {
  const { locations, addLocation, updateLocation, deleteLocation } = useData();
  const [open, setOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [qrDialog, setQrDialog] = useState<Location | null>(null);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');

  const handleOpenEdit = (loc: Location) => {
    setEditingLocation(loc);
    setName(loc.name);
    setAddress(loc.address);
    setOpen(true);
  };

  const handleOpenNew = () => {
    setEditingLocation(null);
    setName('');
    setAddress('');
    setOpen(true);
  };

  const handleSave = () => {
    if (!name.trim()) return;

    if (editingLocation) {
      updateLocation({
        ...editingLocation,
        name: name.trim(),
        address: address.trim(),
      });
    } else {
      const id = Date.now().toString();
      const loc: Location = {
        id,
        name: name.trim(),
        address: address.trim(),
        qrCodeStart: `START-${id}`,
        qrCodeEnd: `END-${id}`,
      };
      addLocation(loc);
    }

    setName('');
    setAddress('');
    setEditingLocation(null);
    setOpen(false);
  };

  const handleDownloadQR = (elementId: string, filename: string, type: 'ENTRADA' | 'SAÍDA', locationName: string) => {
    const svg = document.getElementById(elementId);
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      canvas.width = 400; 
      canvas.height = 520;

      if (ctx) {
        const isEntrada = type === 'ENTRADA';
        const bgColor = isEntrada ? '#f0fdf4' : '#fef2f2';
        const textColor = isEntrada ? '#10b981' : '#ef4444';
        const borderColor = isEntrada ? '#dcfce7' : '#fee2e2';

        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = bgColor;
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 2;
        const radius = 24;
        const x = 20, y = 20, w = 360, h = 480;

        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + w - radius, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
        ctx.lineTo(x + w, y + h - radius);
        ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
        ctx.lineTo(x + radius, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = textColor;
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(type, canvas.width / 2, 80);

        ctx.drawImage(img, (canvas.width - 240) / 2, 110, 240, 240);

        ctx.fillStyle = '#1e3a8a'; 
        ctx.font = 'bold 32px sans-serif';
        ctx.fillText(locationName, canvas.width / 2, 420);

        const pngUrl = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.href = pngUrl;
        downloadLink.download = filename;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <MobileLayout>
      <div className="relative">
        <div className="bg-[#0051C4] pb-24 -mt-1" />
        
        <div className="px-6 -mt-16 relative z-10 space-y-6">
          <div className="flex items-center justify-between">
            <div className="animate-in slide-in-from-left-4 duration-500">
              <h2 className="text-white font-black text-2xl tracking-tight leading-none mb-1">Locais</h2>
              <p className="text-white text-xs font-bold uppercase tracking-wider">{locations.length} unidades</p>
            </div>
            
            <Dialog open={open} onOpenChange={(val) => {
              setOpen(val);
              if (!val) setEditingLocation(null);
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
                  {editingLocation ? 'Editar Local' : 'Novo Local'}
                </h2>

                <div className="space-y-4">
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                      <MapPin size={20} />
                    </div>
                    <input 
                      type="text" 
                      placeholder="Nome do local"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white outline-none transition-all font-medium"
                    />
                  </div>

                  <div className="relative group">
                    <div className="absolute left-4 top-4 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                      <Edit2 size={20} />
                    </div>
                    <textarea 
                      placeholder="Endereço / Descrição"
                      value={address}
                      rows={3}
                      onChange={e => setAddress(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white outline-none transition-all font-medium resize-none"
                    />
                  </div>
                </div>

                <div className="flex gap-2 mt-8">
                  <button 
                    onClick={handleSave}
                    disabled={!name.trim()}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-blue-200 active:scale-95 transition-all disabled:opacity-50"
                  >
                    Salvar
                  </button>
                  {editingLocation && (
                    <button 
                      onClick={() => deleteLocation(editingLocation.id)}
                      className="w-14 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center hover:bg-red-100 active:scale-95 transition-all"
                    >
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {locations.length === 0 ? (
              <div className="col-span-full bg-slate-100 rounded-xl py-12 text-center">
                <p className="text-white font-bold text-sm">Nenhum local cadastrado</p>
              </div>
            ) : (
              locations.map(loc => (
                <div key={loc.id} className="bg-white rounded-xl border-2 border-slate-100 shadow-sm p-4 flex flex-col items-center gap-3">
                  <MapPin size={24} className="text-blue-500" />
                  <h3 className="font-extrabold text-slate-900 text-sm text-center leading-tight">
                    {loc.name}
                  </h3>
                  <div className="flex gap-1.5 w-full">
                    <button
                      onClick={() => handleOpenEdit(loc)}
                      className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-600 py-2.5 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-1"
                    >
                      <Edit2 size={12} /> Editar
                    </button>
                    <button
                      onClick={() => setQrDialog(loc)}
                      className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-600 py-2.5 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-1"
                    >
                      <QrCode size={12} /> QR
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Dialog open={!!qrDialog} onOpenChange={() => setQrDialog(null)}>
        <DialogContent className="max-w-[400px] mx-4 rounded-xl p-8 border-none shadow-2xl animate-in fade-in zoom-in duration-300">
          {qrDialog && (
            <div className="space-y-8">
              <div className="text-center">
                <h3 className="text-blue-900 font-black text-2xl tracking-tight leading-none mb-2">{qrDialog.name}</h3>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">Gerador de QR Codes</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="bg-green-50 rounded-xl p-4 border-2 border-green-100/50 flex flex-col items-center">
                    <Badge className="bg-green-500 text-white font-black text-[8px] mb-3 px-3 py-0.5 rounded-full border-none">ENTRADA</Badge>
                    <QRCodeSVG id="qr-entrada" value={qrDialog.qrCodeStart} size={120} level="H" includeMargin={true} />
                  </div>
                  <Button
                    onClick={() => handleDownloadQR('qr-entrada', `QR_Entr_${qrDialog.name.replace(/\s+/g, '_')}.png`, 'ENTRADA', qrDialog.name)}
                    className="w-full bg-white hover:bg-green-50 text-green-600 border-2 border-green-100 rounded-2xl font-black text-[10px] h-10 shadow-sm"
                  >
                    <Download size={14} className="mr-2" /> BAIXAR
                  </Button>
                </div>

                <div className="space-y-3">
                  <div className="bg-red-50 rounded-xl p-4 border-2 border-red-100/50 flex flex-col items-center">
                    <Badge className="bg-red-500 text-white font-black text-[8px] mb-3 px-3 py-0.5 rounded-full border-none">SAÍDA</Badge>
                    <QRCodeSVG id="qr-saida" value={qrDialog.qrCodeEnd} size={120} level="H" includeMargin={true} />
                  </div>
                  <Button
                    onClick={() => handleDownloadQR('qr-saida', `QR_Said_${qrDialog.name.replace(/\s+/g, '_')}.png`, 'SAÍDA', qrDialog.name)}
                    className="w-full bg-white hover:bg-red-50 text-red-600 border-2 border-red-100 rounded-2xl font-black text-[10px] h-10 shadow-sm"
                  >
                    <Download size={14} className="mr-2" /> BAIXAR
                  </Button>
                </div>
              </div>

              <Button 
                variant="secondary" 
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-black py-4 h-14 rounded-2xl tracking-widest text-xs"
                onClick={() => setQrDialog(null)}
              >
                FECHAR
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </MobileLayout>
  );
};

export default AdminLocations;
