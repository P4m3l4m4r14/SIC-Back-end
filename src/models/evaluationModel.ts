import { supabase } from '../config/supabaseClient';

type TargetType = 'driver' | 'passenger';

export class Evaluation {
  public static async findCarona(caronaId: string): Promise<any | null> {
    const { data, error } = await supabase
      .from('carona')
      .select('*')
      .eq('carona_id', caronaId)
      .maybeSingle();

    return error ? null : data;
  }

  public static async updateCaronaEvaluation(caronaId: string, targetType: TargetType, score: number): Promise<void> {
    const field = targetType === 'driver' ? 'evaluation_driver' : 'evaluation_passenger';
    const { error } = await supabase.from('carona').update({ [field]: score }).eq('carona_id', caronaId);
    if (error) throw error;
  }

  public static async updateDriverAverage(driverId: string, score: number): Promise<{ totalEvaluation: number; evaluationMedia: number } | null> {
    const { data, error } = await supabase
      .from('driver')
      .select('total_evaluation, evaluation_media')
      .eq('driver_id', driverId)
      .maybeSingle();

    if (error || !data) return null;

    const currentTotal = Number(data.total_evaluation ?? 0);
    const currentMedia = Number(data.evaluation_media ?? 0);
    const totalEvaluation = currentTotal + 1;
    const evaluationMedia = ((currentMedia * currentTotal) + score) / totalEvaluation;

    const update = await supabase
      .from('driver')
      .update({ total_evaluation: totalEvaluation, evaluation_media: evaluationMedia })
      .eq('driver_id', driverId);

    if (update.error) throw update.error;
    return { totalEvaluation, evaluationMedia };
  }

  public static async updateUserAverage(userId: string, score: number): Promise<{ totalEvaluation: number; evaluationMedia: number } | null> {
    const { data, error } = await supabase
      .from('User')
      .select('total_evaluation, evaluation_media')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) return null;

    const currentTotal = Number(data.total_evaluation ?? 0);
    const currentMedia = Number(data.evaluation_media ?? 0);
    const totalEvaluation = currentTotal + 1;
    const evaluationMedia = ((currentMedia * currentTotal) + score) / totalEvaluation;

    const update = await supabase
      .from('User')
      .update({ total_evaluation: totalEvaluation, evaluation_media: evaluationMedia })
      .eq('user_id', userId);

    if (update.error) throw update.error;
    return { totalEvaluation, evaluationMedia };
  }
}
