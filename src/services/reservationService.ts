import { supabase } from './supabaseClient';
import { getFirstName } from '../utils/phone';

export const ADM_BASE_URL = 'https://adm.hpacademy.com.br';
export const ADM_RESERVAS_URL = `${ADM_BASE_URL}`;

export type ReservationLinkStatus = 'link_gerado' | 'reserva_pendente' | 'convertida';

export interface ReservationLinkResult {
  status: ReservationLinkStatus;
  url: string;
  alreadyFilled: boolean;
}

export async function getOrCreateReservationLink(params: {
  leadId: string;
  leadName: string;
  leadPhone: string;
  userId: string | null;
}): Promise<ReservationLinkResult> {
  const admDb = supabase.schema('adm');

  const { data: existingList, error: checkErr } = await admDb
    .from('reservations')
    .select('id, token, status')
    .eq('lead_id', params.leadId)
    .in('status', ['link_gerado', 'reserva_pendente', 'convertida'])
    .order('created_at', { ascending: false })
    .limit(1);

  if (checkErr) throw new Error(checkErr.message);

  const existing = existingList?.[0];
  if (existing && (existing.status === 'reserva_pendente' || existing.status === 'convertida')) {
    return {
      status: existing.status as ReservationLinkStatus,
      url: `${ADM_BASE_URL}/reserva/${existing.token}`,
      alreadyFilled: true,
    };
  }

  let token = existing?.token as string | undefined;
  if (!token) {
    const { data: created, error: insErr } = await admDb
      .from('reservations')
      .insert({
        source: 'crm_link',
        lead_id: params.leadId,
        status: 'link_gerado',
        prefill_name: params.leadName,
        prefill_phone: params.leadPhone,
        created_by: params.userId,
      })
      .select('token, status')
      .single();

    if (insErr) throw new Error(insErr.message);
    token = created.token as string;
  }

  return {
    status: 'link_gerado',
    url: `${ADM_BASE_URL}/reserva/${token}`,
    alreadyFilled: false,
  };
}

export function buildReservationWhatsAppText(leadName: string, url: string): string {
  const firstName = getFirstName(leadName);
  const greeting = firstName ? `Olá ${firstName}, tudo bem?` : 'Olá, tudo bem?';
  return `${greeting} Segue o link exclusivo para preencher a reserva de vaga na HP Academy:\n\n${url}\n\nAssim que enviar, nossa equipe confere as turmas e retorna aqui pelo WhatsApp com o plano e os dados de pagamento!`;
}
