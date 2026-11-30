import { randomUUID } from 'node:crypto';
import type { Collection } from '../../src/entities/collection.entity';
import type {
  ICollectionRepository,
  KnownCardDiscovery,
} from '../../src/interfaces/collection-repository.interface';

export class InMemoryCollectionRepository implements ICollectionRepository {
  readonly collections: Collection[] = [];

  async findByPlayerId(playerId: number): Promise<Collection | null> {
    return (
      this.collections.find((collection) => collection.playerId === playerId) ??
      null
    );
  }

  async create(playerId: number): Promise<Collection> {
    if (
      this.collections.some((collection) => collection.playerId === playerId)
    ) {
      throw new Error(`A collection already exists for player ${playerId}`);
    }

    const collection: Collection = {
      id: randomUUID(),
      playerId,
      createdAt: new Date(),
      knownCards: [],
    };
    this.collections.push(collection);
    return collection;
  }

  async registerKnownCards(
    collectionId: string,
    discoveries: readonly KnownCardDiscovery[],
  ): Promise<void> {
    if (discoveries.length === 0) {
      return;
    }

    const collection = this.collections.find(({ id }) => id === collectionId);
    if (!collection) {
      throw new Error(`Collection ${collectionId} does not exist`);
    }

    for (const { pokemonId, origin, discoveredAt } of discoveries) {
      if (collection.knownCards.some((card) => card.pokemonId === pokemonId)) {
        continue;
      }

      collection.knownCards.push({
        id: randomUUID(),
        collectionId,
        collection,
        pokemonId,
        origin,
        discoveredAt,
      });
    }
  }
}
