import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryCollectionRepository } from '../../test/repositories/in-memory-collection.repository';
import { DiscoveryOrigin } from '../entities/enums/discovery-origin';
import { CollectionService } from './collection.service';

describe('CollectionService', () => {
  const playerId = 1;
  const firstDiscovery = {
    pokemonId: 25,
    origin: DiscoveryOrigin.DISTRIBUTION,
    discoveredAt: new Date('2026-01-01T12:00:00Z'),
  };
  const tradeDiscovery = {
    pokemonId: 6,
    origin: DiscoveryOrigin.TRADE,
    discoveredAt: new Date('2026-01-02T12:00:00Z'),
  };
  let repository: InMemoryCollectionRepository;
  let service: CollectionService;

  beforeEach(() => {
    repository = new InMemoryCollectionRepository();
    service = new CollectionService(repository);
  });

  async function seedFirstDiscovery() {
    const collection = await repository.create(playerId);
    await repository.registerKnownCards(collection.id, [firstDiscovery]);
    return collection;
  }

  describe('viewCollection', () => {
    it('returns the known cards for the requested player', async () => {
      await seedFirstDiscovery();
      const otherCollection = await repository.create(2);
      await repository.registerKnownCards(otherCollection.id, [tradeDiscovery]);

      const cards = await service.viewCollection(playerId);

      expect(cards).toMatchObject([firstDiscovery]);
    });
  });

  describe('knowsPokemon', () => {
    it('returns true for a known Pokémon', async () => {
      await seedFirstDiscovery();

      await expect(service.knowsPokemon(playerId, 25)).resolves.toBe(true);
    });

    it('returns false for a Pokémon that is not in the collection', async () => {
      await seedFirstDiscovery();

      await expect(service.knowsPokemon(playerId, 6)).resolves.toBe(false);
    });

    it('returns false when the player has no collection', async () => {
      await expect(service.knowsPokemon(playerId, 25)).resolves.toBe(false);
    });
  });

  describe('addCard', () => {
    it('creates a collection for the first discovery', async () => {
      const added = await service.addCard(
        playerId,
        25,
        firstDiscovery.origin,
        firstDiscovery.discoveredAt,
      );

      expect(added).toBe(true);
      expect(await repository.findByPlayerId(playerId)).toMatchObject({
        playerId,
        knownCards: [firstDiscovery],
      });
    });

    it('registers a new discovery in an existing collection', async () => {
      const collection = await seedFirstDiscovery();

      const added = await service.addCard(
        playerId,
        6,
        tradeDiscovery.origin,
        tradeDiscovery.discoveredAt,
      );

      expect(added).toBe(true);
      expect(await repository.findByPlayerId(playerId)).toMatchObject({
        id: collection.id,
        knownCards: [firstDiscovery, tradeDiscovery],
      });
    });

    it('returns false when the Pokémon is already known', async () => {
      await seedFirstDiscovery();

      const added = await service.addCard(
        playerId,
        25,
        tradeDiscovery.origin,
        tradeDiscovery.discoveredAt,
      );

      expect(added).toBe(false);
    });

    it('keeps only the original discovery when a Pokémon is received again', async () => {
      await seedFirstDiscovery();

      await service.addCard(
        playerId,
        25,
        tradeDiscovery.origin,
        tradeDiscovery.discoveredAt,
      );

      expect(
        (await repository.findByPlayerId(playerId))?.knownCards,
      ).toMatchObject([firstDiscovery]);
    });

    it('keeps one collection when a player receives different Pokémon', async () => {
      await service.addCard(
        playerId,
        25,
        firstDiscovery.origin,
        firstDiscovery.discoveredAt,
      );

      await service.addCard(
        playerId,
        6,
        tradeDiscovery.origin,
        tradeDiscovery.discoveredAt,
      );

      expect(repository.collections).toHaveLength(1);
    });
  });
});
