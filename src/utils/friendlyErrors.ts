/**
 * Traduz erros técnicos (HTTP, JSON, Evolution API, rede) em mensagens
 * amigáveis em português orientando a solução ou o contato com o desenvolvedor (Mário).
 */
export function toFriendlyWhatsAppError(err: unknown): string {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : '';

  const lower = raw.toLowerCase();

  // Se já for uma mensagem amigável nossa, preserva
  if (
    lower.includes('fale com o mário') ||
    lower.includes('gerar um novo qr code') ||
    lower.includes('sem whatsapp') ||
    lower.includes('selecione um material') ||
    lower.includes('informe um') ||
    lower.includes('permita o acesso ao microfone')
  ) {
    return raw;
  }

  // Instância desconectada / erro de autenticação ou sessão WhatsApp
  if (
    lower.includes('401') ||
    lower.includes('unauthorized') ||
    lower.includes('disconnect') ||
    lower.includes('connection closed') ||
    lower.includes('not connected') ||
    lower.includes('close') ||
    lower.includes('conflict') ||
    lower.includes('device_removed') ||
    lower.includes('qrcode')
  ) {
    return 'O WhatsApp do CRM está desconectado no momento. Gere um novo QR Code em Configurações ou fale com o Mário.';
  }

  // Número inexistente ou inválido no WhatsApp
  if (
    lower.includes('exists":false') ||
    lower.includes('not on whatsapp') ||
    lower.includes('jid') ||
    lower.includes('invalid number') ||
    lower.includes('400')
  ) {
    return 'Não foi possível entregar para este número. Confira se o telefone está correto e possui WhatsApp ativo.';
  }

  // Falha de rede / servidor fora do ar / timeout
  if (
    lower.includes('failed to fetch') ||
    lower.includes('network') ||
    lower.includes('timeout') ||
    lower.includes('502') ||
    lower.includes('503') ||
    lower.includes('504') ||
    lower.includes('econnrefused') ||
    lower.includes('evolution api')
  ) {
    return 'Não conseguimos conectar com o WhatsApp agora. Verifique se a instância está conectada em Configurações ou fale com o Mário.';
  }

  return 'Ops! Não foi possível enviar agora. Tente novamente em alguns instantes ou fale com o Mário.';
}

export function isDisconnectionError(err: unknown): boolean {
  const raw = (err instanceof Error ? err.message : String(err || '')).toLowerCase();
  return (
    raw.includes('desconectado') ||
    raw.includes('disconnect') ||
    raw.includes('connection closed') ||
    raw.includes('not connected') ||
    raw.includes('401') ||
    raw.includes('502') ||
    raw.includes('conflict')
  );
}
