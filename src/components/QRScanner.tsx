import React, { useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X } from 'lucide-react';

interface QRScannerProps {
    onScanSuccess: (decodedText: string) => void;
    onClose: () => void;
}

const QRScanner: React.FC<QRScannerProps> = ({ onScanSuccess, onClose }) => {
    useEffect(() => {
        const html5QrCode = new Html5Qrcode("reader");

        const config = {
            fps: 10,
            qrbox: { width: 250, height: 250 },
        };

        const startScanner = async () => {
            try {
                await html5QrCode.start(
                    { facingMode: "environment" },
                    config,
                    (decodedText) => {
                        onScanSuccess(decodedText);
                    },
                    undefined
                );
            } catch (err) {
                console.error("Erro ao iniciar a câmera traseira:", err);
                // Caso a traseira falhe, tenta qualquer uma
                try {
                    await html5QrCode.start(
                        { facingMode: "user" },
                        config,
                        (decodedText) => onScanSuccess(decodedText),
                        undefined
                    );
                } catch (e) {
                    console.error("Falha total na câmera:", e);
                }
            }
        };

        startScanner();

        return () => {
            if (html5QrCode.isScanning) {
                html5QrCode.stop().then(() => {
                    html5QrCode.clear();
                }).catch(err => console.error("Erro ao parar scanner:", err));
            }
        };
    }, [onScanSuccess]);

    return (
        <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md bg-card rounded-2xl overflow-hidden border border-border shadow-2xl flex flex-col">
                <div className="p-4 border-b border-border flex items-center justify-between bg-card text-card-foreground">
                    <div className="flex flex-col">
                        <h3 className="font-bold text-lg">Scanner de Câmera</h3>
                        <p className="text-xs text-muted-foreground">Posicione o código no centro</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2.5 hover:bg-secondary rounded-xl transition-colors text-muted-foreground hover:text-foreground"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="relative bg-black aspect-square">
                    <div id="reader" className="w-full h-full overflow-hidden"></div>
                    {/* Overlay customizado para o scanner (opcional se o html5-qrcode já prover) */}
                    <div className="absolute inset-0 pointer-events-none border-[40px] border-black/40">
                        <div className="w-full h-full border-2 border-primary/50 relative">
                            {/* Cantos destacados */}
                            <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-primary"></div>
                            <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-primary"></div>
                            <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-primary"></div>
                            <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-primary"></div>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-card flex flex-col items-center gap-4">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-ping"></div>
                    <p className="text-sm font-medium text-center text-muted-foreground px-4">
                        Aguardando detecção automática do QR Code...
                    </p>
                </div>
            </div>

            {/* Estilos para customizar o html5-qrcode UI interno */}
            <style>{`
        #reader {
          border: none !important;
        }
        #reader__scan_region {
          background: black !important;
        }
        #reader__dashboard_section_csr button {
          background-color: hsl(var(--primary)) !important;
          color: hsl(var(--primary-foreground)) !important;
          padding: 8px 16px !important;
          border-radius: 8px !important;
          border: none !important;
          font-weight: 500 !important;
          margin-top: 10px !important;
          cursor: pointer !important;
        }
        #reader__dashboard_section_swaplink {
          color: hsl(var(--primary)) !important;
          font-size: 14px !important;
          text-decoration: underline !important;
        }
        video {
          object-fit: cover !important;
        }
      `}</style>
        </div>
    );
};

export default QRScanner;
