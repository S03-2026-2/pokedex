import { Controller, Get, Inject, Param } from '@nestjs/common';
import { z } from 'zod';
import type { CollectionResponseDto } from './dtos/collection-response.dto';
import {
  COLLECTION_READER,
  type ICollectionReader,
} from '../interfaces/collection-reader.interface';
import { ZodValidationPipe } from '../shared/pipes/zod-validation.pipe';

const playerIdSchema = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.int32().positive());

type PlayerId = z.infer<typeof playerIdSchema>;

@Controller('collections')
export class CollectionController {
  constructor(
    @Inject(COLLECTION_READER)
    private readonly collectionReader: ICollectionReader,
  ) {}

  @Get(':playerId')
  async getKnownPokemon(
    @Param('playerId', new ZodValidationPipe(playerIdSchema))
    playerId: PlayerId,
  ): Promise<CollectionResponseDto> {
    const knownCards = await this.collectionReader.viewCollection(playerId);
    const knownPokemonIds = knownCards.map((card) => card.pokemonId);

    return { playerId, knownPokemonIds, totalKnown: knownPokemonIds.length };
  }
}
