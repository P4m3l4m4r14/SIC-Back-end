import { Request, Response, NextFunction } from 'express';
import { Carona } from '../models/caronaModel';
import { Car } from '../models/carModel';

function getPassengerCount(maxPassageiros: unknown): number {
  const passengerCount = Number(maxPassageiros);
  return Number.isFinite(passengerCount) && passengerCount > 0 ? passengerCount : 4;
}

function optionalQueryString(value: unknown): string | undefined {
  const queryValue = Array.isArray(value) ? value[0] : value;
  return typeof queryValue === 'string' && queryValue.trim() ? queryValue.trim() : undefined;
}

export async function listarCaronas(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const caronas = await Carona.listDetailed({
      origem: optionalQueryString(req.query.origem),
      destino: optionalQueryString(req.query.destino),
      data: optionalQueryString(req.query.data),
      status: optionalQueryString(req.query.status),
      driverId: optionalQueryString(req.query.driverId),
    });

    res.status(200).json({ caronas });
  } catch (erro) {
    next(erro);
  }
}

export async function calcularValorCarona(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { idCarro, kmRodados, precoCombustivel, maxPassageiros } = req.body;

    if (!idCarro || !kmRodados) {
      res.status(400).json({ status: 'error', message: 'idCarro e kmRodados sao obrigatorios.' });
      return;
    }

    const carro = await Car.findById(idCarro);
    if (!carro) {
      res.status(404).json({ status: 'error', message: 'Carro nao encontrado.' });
      return;
    }

    const consumoCarro = carro.kmPerL || 10;
    const precoLitro = Number(precoCombustivel) || 6.00;
    const passageiros = getPassengerCount(maxPassageiros);
    const distanciaKm = Number(kmRodados);

    const custoCombustivel = (distanciaKm / consumoCarro) * precoLitro;
    const valorPorPassageiro = parseFloat((custoCombustivel / passageiros).toFixed(2));
    const emissaoCarbono = parseFloat((distanciaKm * 0.12).toFixed(2));

    res.status(200).json({
      status: 'success',
      custoTotalCombustivel: parseFloat(custoCombustivel.toFixed(2)),
      valorPorPassageiro,
      emissaoCarbonoKg: emissaoCarbono,
    });
  } catch (erro) {
    next(erro);
  }
}

export async function criarCarona(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { idMotorista, idCarro, kmRodados, cepInicial, cepFinal, dataCarona, horaCarona, maxPassageiros, valorPorPassageiro } = req.body;

    if (!idMotorista || !idCarro || !kmRodados || !cepInicial || !cepFinal || !dataCarona || !horaCarona) {
      res.status(400).json({ status: 'error', message: 'Campos obrigatorios faltando.' });
      return;
    }

    let valorSugerido = valorPorPassageiro;
    const carro = await Car.findById(idCarro);

    if (!carro) {
      res.status(404).json({ status: 'error', message: 'Carro nao encontrado.' });
      return;
    }

    if (valorSugerido === undefined) {
      const consumoCarro = carro.kmPerL || 10;
      const precoLitro = 6.00;
      const passageiros = getPassengerCount(maxPassageiros);
      const custoCombustivel = (Number(kmRodados) / consumoCarro) * precoLitro;
      valorSugerido = parseFloat((custoCombustivel / passageiros).toFixed(2));
    }

    const novaCarona = await Carona.create({
      idMotorista,
      idCarro,
      status: 'pendente',
      valorPorPassageiro: Number(valorSugerido),
      kmRodados: Number(kmRodados),
      maxPassageiros: getPassengerCount(maxPassageiros),
      cepInicial,
      cepFinal,
      dataCarona,
      horaCarona,
    });

    res.status(201).json({
      status: 'success',
      message: 'Carona criada com sucesso!',
      carona: novaCarona,
    });
  } catch (erro) {
    next(erro);
  }
}

export async function executarCarona(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const caronaId = req.params.caronaId as string;

    if (!caronaId) {
      res.status(400).json({ status: 'error', message: 'caronaId e obrigatorio.' });
      return;
    }

    const caronaExistente = await Carona.findById(caronaId);
    if (!caronaExistente) {
      res.status(404).json({ status: 'error', message: 'Carona nao encontrada.' });
      return;
    }

    const caronaAtualizada = await Carona.updateStatus(caronaId, 'em_andamento');

    res.status(200).json({
      status: 'success',
      message: 'Carona iniciada!',
      carona: caronaAtualizada,
    });
  } catch (erro) {
    next(erro);
  }
}

export async function finalizarCarona(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const caronaId = req.params.caronaId as string;

    if (!caronaId) {
      res.status(400).json({ status: 'error', message: 'caronaId e obrigatorio.' });
      return;
    }

    const caronaExistente = await Carona.findById(caronaId);
    if (!caronaExistente) {
      res.status(404).json({ status: 'error', message: 'Carona nao encontrada.' });
      return;
    }

    const caronaAtualizada = await Carona.updateStatus(caronaId, 'finalizada');

    res.status(200).json({
      status: 'success',
      message: 'Carona finalizada com sucesso!',
      carona: caronaAtualizada,
    });
  } catch (erro) {
    next(erro);
  }
}
