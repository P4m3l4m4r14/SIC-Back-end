import { Request, Response, NextFunction } from 'express';
import { Carona } from '../models/caronaModel';
import { CaronaPassenger, CaronaPassengerStatus } from '../models/caronaPassengerModel';
import { Evaluation } from '../models/evaluationModel';
import { supabase } from '../config/supabaseClient';

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function requiredString(value: unknown): string | null {
  const stringValue = Array.isArray(value) ? value[0] : value;
  return typeof stringValue === 'string' && stringValue.trim() ? stringValue.trim() : null;
}

function buildNotification(status: CaronaPassengerStatus, caronaId: string, passengerId: string) {
  const accepted = status === 'aceito';

  return {
    userId: passengerId,
    title: accepted ? 'Solicitacao aceita' : 'Solicitacao recusada',
    message: accepted
      ? `Sua solicitacao para a carona ${caronaId} foi aceita.`
      : `Sua solicitacao para a carona ${caronaId} foi recusada.`,
  };
}

export async function requestCarona(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const caronaId = requiredString(req.params.caronaId);
    const passengerId = requiredString(req.body.passengerId);

    if (!caronaId || !passengerId) {
      res.status(400).json({ status: 'error', message: 'caronaId e passengerId sao obrigatorios.' });
      return;
    }

    const [carona] = await Carona.listDetailedByIds([caronaId]);
    if (!carona) {
      res.status(404).json({ status: 'error', message: 'Carona nao encontrada.' });
      return;
    }

    if (carona.availableSeats <= 0) {
      res.status(409).json({ status: 'error', message: 'Carona sem vagas disponiveis.' });
      return;
    }

    const existingRequest = await CaronaPassenger.find(caronaId, passengerId);
    if (existingRequest) {
      res.status(409).json({ status: 'error', message: 'Passageiro ja solicitou esta carona.' });
      return;
    }

    const solicitacao = await CaronaPassenger.create(caronaId, passengerId);
    res.status(201).json({ message: 'Solicitacao enviada com sucesso.', solicitacao });
  } catch (error) {
    next(error);
  }
}

export async function listCaronaRequests(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const caronaId = requiredString(req.params.caronaId);

    if (!caronaId) {
      res.status(400).json({ status: 'error', message: 'caronaId invalido.' });
      return;
    }

    if (!await Evaluation.findCarona(caronaId)) {
      res.status(404).json({ status: 'error', message: 'Carona nao encontrada.' });
      return;
    }

    const solicitacoes = await CaronaPassenger.listByCarona(caronaId);
    const passengerIds = solicitacoes.map((solicitacao) => solicitacao.passengerId);

    const { data: users, error } = passengerIds.length > 0
      ? await supabase
        .from('User')
        .select('user_id, name, email, fone')
        .in('user_id', passengerIds)
      : { data: [], error: null };

    if (error) {
      throw error;
    }

    const usersById = new Map((users ?? []).map((user) => [user.user_id, user]));
    const solicitacoesComPassageiro = solicitacoes.map((solicitacao) => {
      const passenger = usersById.get(solicitacao.passengerId);

      return {
        ...solicitacao,
        passengerName: passenger?.name ?? 'Passageiro',
        passengerEmail: passenger?.email,
        passengerPhone: passenger?.fone,
      };
    });

    res.status(200).json({ solicitacoes: solicitacoesComPassageiro });
  } catch (error) {
    next(error);
  }
}

export async function listPassengerCaronaRequests(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const passengerId = requiredString(req.params.passengerId);

    if (!passengerId) {
      res.status(400).json({ status: 'error', message: 'passengerId invalido.' });
      return;
    }

    const solicitacoes = await CaronaPassenger.listByPassenger(passengerId);
    const caronaIds = solicitacoes.map((solicitacao) => solicitacao.caronaId);
    const caronas = await Carona.listDetailedByIds(caronaIds);
    const caronasById = new Map(caronas.map((carona) => [carona.idCarona, carona]));

    const solicitacoesComCarona = solicitacoes.map((solicitacao) => ({
      ...solicitacao,
      carona: caronasById.get(solicitacao.caronaId),
    }));

    res.status(200).json({ solicitacoes: solicitacoesComCarona });
  } catch (error) {
    next(error);
  }
}

async function answerCaronaRequest(req: Request, res: Response, next: NextFunction, status: CaronaPassengerStatus): Promise<void> {
  try {
    const caronaId = requiredString(req.params.caronaId);
    const passengerId = requiredString(firstParam(req.params.passengerId));

    if (!caronaId || !passengerId) {
      res.status(400).json({ status: 'error', message: 'caronaId e passengerId sao obrigatorios.' });
      return;
    }

    const [carona] = await Carona.listDetailedByIds([caronaId]);
    if (!carona) {
      res.status(404).json({ status: 'error', message: 'Carona nao encontrada.' });
      return;
    }

    const existingRequest = await CaronaPassenger.find(caronaId, passengerId);
    if (!existingRequest) {
      res.status(404).json({ status: 'error', message: 'Solicitacao nao encontrada.' });
      return;
    }

    if (status === 'aceito' && existingRequest.status !== 'aceito' && carona.availableSeats <= 0) {
      res.status(409).json({ status: 'error', message: 'Carona sem vagas disponiveis.' });
      return;
    }

    const solicitacao = await CaronaPassenger.updateStatus(caronaId, passengerId, status);
    const notification = buildNotification(status, caronaId, passengerId);

    res.status(200).json({
      message: status === 'aceito' ? 'Passageiro aceito na carona.' : 'Passageiro recusado na carona.',
      solicitacao,
      notification,
    });
  } catch (error) {
    next(error);
  }
}

export function acceptPassenger(req: Request, res: Response, next: NextFunction): Promise<void> {
  return answerCaronaRequest(req, res, next, 'aceito');
}

export function rejectPassenger(req: Request, res: Response, next: NextFunction): Promise<void> {
  return answerCaronaRequest(req, res, next, 'recusado');
}
