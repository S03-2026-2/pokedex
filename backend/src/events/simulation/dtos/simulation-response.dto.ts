import type { DiscoveryOrigin } from '../../../entities/enums/discovery-origin';

export type SimulationResponseDto = {
  status: 'success';
  playerId: number;
  pokemonIds: number[];
  origin: DiscoveryOrigin;
};
