import { z } from 'zod';

export const simulateCardsRequestSchema = z.object({
  playerId: z.int32().positive(),
  pokemonIds: z.array(z.int32().positive()).min(1),
});

export type SimulateCardsRequestDto = z.infer<
  typeof simulateCardsRequestSchema
>;
