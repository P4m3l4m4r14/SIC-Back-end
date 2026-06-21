import { Request, Response, NextFunction } from 'express';
import { Evaluation } from '../models/evaluationModel';

function requiredString(value: unknown): string | null {
  const stringValue = Array.isArray(value) ? value[0] : value;
  return typeof stringValue === 'string' && stringValue.trim() ? stringValue.trim() : null;
}

export async function evaluateCarona(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const caronaId = requiredString(req.params.caronaId);
    const targetId = requiredString(req.body.targetId);
    const { targetType, score } = req.body;
    const rating = Number(score);

    if (!caronaId || !targetType || !targetId || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ status: 'error', message: 'caronaId, targetType, targetId e score entre 1 e 5 sao obrigatorios.' });
      return;
    }

    if (targetType !== 'driver' && targetType !== 'passenger') {
      res.status(400).json({ status: 'error', message: 'targetType deve ser driver ou passenger.' });
      return;
    }

    const carona = await Evaluation.findCarona(caronaId);

    if (!carona) {
      res.status(404).json({ status: 'error', message: 'Carona nao encontrada.' });
      return;
    }

    const field = targetType === 'driver' ? 'evaluation_driver' : 'evaluation_passenger';

    if (carona[field] !== null && carona[field] !== undefined) {
      res.status(409).json({ status: 'error', message: 'Esta avaliacao ja foi registrada.' });
      return;
    }

    const average = targetType === 'driver'
      ? await Evaluation.updateDriverAverage(targetId, rating)
      : await Evaluation.updateUserAverage(targetId, rating);

    if (!average) {
      res.status(404).json({ status: 'error', message: 'Usuario avaliado nao encontrado.' });
      return;
    }

    await Evaluation.updateCaronaEvaluation(caronaId, targetType, rating);

    res.status(200).json({
      message: 'Avaliacao registrada com sucesso.',
      evaluation: {
        caronaId,
        targetType,
        targetId,
        score: rating,
        totalEvaluation: average.totalEvaluation,
        evaluationMedia: average.evaluationMedia,
      },
    });
  } catch (error) {
    next(error);
  }
}