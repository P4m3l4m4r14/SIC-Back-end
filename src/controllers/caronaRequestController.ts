import { Request, Response, NextFunction } from 'express';
import { CaronaPassenger, CaronaPassengerStatus } from '../models/caronaPassengerModel';
import { Evaluation } from '../models/evaluationModel';

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parsePositiveInt(value: unknown): number | null {
  const numberValue = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(numberValue) && numberValue > 0 ? numberValue : null;
}

function buildNotification(status: CaronaPassengerStatus, caronaId: number, passengerId: number) {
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
    const caronaId = parsePositiveInt(req.params.caronaId);
    const passengerId = parsePositiveInt(req.body.passengerId);

    if (!caronaId || !passengerId) {
      res.status(400).json({ status: 'error', message: 'caronaId e passengerId numerico sao obrigatorios.' });
      return;
    }

    if (!await Evaluation.findCarona(caronaId)) {
      res.status(404).json({ status: 'error', message: 'Carona nao encontrada.' });
      return;
    }

    if (await CaronaPassenger.find(caronaId, passengerId)) {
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
    const caronaId = parsePositiveInt(req.params.caronaId);

    if (!caronaId) {
      res.status(400).json({ status: 'error', message: 'caronaId invalido.' });
      return;
    }

    if (!await Evaluation.findCarona(caronaId)) {
      res.status(404).json({ status: 'error', message: 'Carona nao encontrada.' });
      return;
    }

    const solicitacoes = await CaronaPassenger.listByCarona(caronaId);
    res.status(200).json({ solicitacoes });
  } catch (error) {
    next(error);
  }
}

async function answerCaronaRequest(req: Request, res: Response, next: NextFunction, status: CaronaPassengerStatus): Promise<void> {
  try {
    const caronaId = parsePositiveInt(req.params.caronaId);
    const passengerId = parsePositiveInt(firstParam(req.params.passengerId));

    if (!caronaId || !passengerId) {
      res.status(400).json({ status: 'error', message: 'caronaId e passengerId numerico sao obrigatorios.' });
      return;
    }

    if (!await Evaluation.findCarona(caronaId)) {
      res.status(404).json({ status: 'error', message: 'Carona nao encontrada.' });
      return;
    }

    if (!await CaronaPassenger.find(caronaId, passengerId)) {
      res.status(404).json({ status: 'error', message: 'Solicitacao nao encontrada.' });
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