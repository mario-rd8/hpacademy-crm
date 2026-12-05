import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, QrCode, RefreshCw, WifiOff, X } from 'lucide-react';
import { fetchWhatsAppStatus, reconnectWhatsAppInstance } from '../services/whatsappService';
import { toFriendlyWhatsAppError } from '../utils/friendlyErrors';

interface WhatsAppDisconnectedModalProps {
  instanceName: string;
  onDismiss: () => void;
  onReconnected: () => void;
}

export function WhatsAppDisconnectedModal({
  instanceName,
  onDismiss,
  onReconnected,
}: WhatsAppDisconnectedModalProps) {
  const [qrImage, setQrImage] = useState<string | null>(null);
  const [pairingCode, setPairingCode] = useState<string | null>(null);
  const [loadingQr, setLoadingQr] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connectedNow, setConnectedNow] = useState(false);

  async function handleGenerateQr() {
    setLoadingQr(true);
    setError(null);
    try {
      const res = await reconnectWhatsAppInstance();
      if (res.alreadyConnected) {
        setConnectedNow(true);
        setTimeout(() => onReconnected(), 1000);
        return;
      }
      setQrImage(res.qrcode || null);
      setPairingCode(res.pairingCode || null);
    } catch (err) {
      setError(toFriendlyWhatsAppError(err));
    } finally {
      setLoadingQr(false);
    }
  }

  // Polling automático a cada 3s enquanto o QR Code estiver na tela
  useEffect(() => {
    if (!qrImage || connectedNow) return;
    const timer = window.setInterval(async () => {
      try {
        const st = await fetchWhatsAppStatus();
        if (st.status === 'connected') {
          setConnectedNow(true);
          setTimeout(() => onReconnected(), 1100);
        }
      } catch {
        // ignora oscilação pontual no polling
      }
    }, 3000);
    return () => window.clearInterval(timer);
  }, [qrImage, connectedNow, onReconnected]);

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#012d63]/55 backdrop-blur-xs">
      <div className="w-full md:max-w-md rounded-t-3xl md:rounded-3xl bg-white shadow-2xl border border-[#e5e9f0] animate-sheet-up">
        <div className="md:hidden flex justify-center pt-3 pb-1">
          <div className="h-1.5 w-12 rounded-full bg-[#cbd5e1]" />
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5e9f0]">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <WifiOff className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#012d63]">WhatsApp desconectado</h3>
              <p className="text-xs text-[#5a6577]">
                Instância: <strong>{instanceName || 'Não configurada'}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            className="p-2 rounded-xl text-[#8a94a6] hover:text-[#012d63] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 text-center space-y-4 safe-pb">
          {connectedNow ? (
            <div className="py-6 space-y-3">
              <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <p className="text-base font-bold text-emerald-700">
                WhatsApp reconectado com sucesso!
              </p>
            </div>
          ) : qrImage ? (
            <>
              <div className="mx-auto rounded-2xl bg-white p-5 border border-[#e5e9f0] shadow-inner inline-flex items-center justify-center">
                <img src={qrImage} alt="QR Code WhatsApp" className="h-56 w-56 object-contain" />
              </div>

              {pairingCode && (
                <div className="rounded-xl bg-[#f6f7f9] border border-[#e5e9f0] px-4 py-2 text-xs text-[#5a6577]">
                  Código de pareamento:{' '}
                  <strong className="font-mono text-sm text-[#012d63] tracking-widest">
                    {pairingCode}
                  </strong>
                </div>
              )}

              <p className="text-xs text-[#5a6577] max-w-xs mx-auto">
                Abra o <strong>WhatsApp</strong> no celular → <strong>Dispositivos conectados</strong>{' '}
                → <strong>Conectar aparelho</strong>.
              </p>

              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#012d63]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#eb5b29]" />
                Aguardando leitura automática...
              </p>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={loadingQr}
                  onClick={handleGenerateQr}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#e5e9f0] py-3 text-xs font-bold text-[#012d63] hover:bg-[#f6f7f9] cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingQr ? 'animate-spin' : ''}`} />
                  Atualizar QR
                </button>
                <button
                  type="button"
                  onClick={onDismiss}
                  className="flex-1 rounded-xl bg-[#012d63] text-white py-3 text-xs font-bold cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-[#5a6577] leading-relaxed">
                A conexão com o WhatsApp caiu e os envios pelo CRM estão pausados. Você pode gerar um
                novo QR Code aqui mesmo para reconectar em segundos.
              </p>

              {error && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-medium text-amber-900 text-left">
                  {error}
                </div>
              )}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onDismiss}
                  className="flex-1 rounded-xl border border-[#e5e9f0] py-3 text-xs font-semibold text-[#5a6577] hover:bg-[#f6f7f9] cursor-pointer"
                >
                  Lembrar depois
                </button>
                <button
                  type="button"
                  disabled={loadingQr}
                  onClick={handleGenerateQr}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#eb5b29] hover:bg-[#d44d1f] text-white py-3 text-xs font-bold shadow-md shadow-[#eb5b29]/25 disabled:opacity-60 cursor-pointer"
                >
                  {loadingQr ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <QrCode className="h-4 w-4" />
                  )}
                  Gerar novo QR Code
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
