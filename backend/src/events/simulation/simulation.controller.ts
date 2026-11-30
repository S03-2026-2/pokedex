import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UsePipes,
} from '@nestjs/common';
import { DiscoveryOrigin } from '../../entities/enums/discovery-origin';
import { ZodValidationPipe } from '../../shared/pipes/zod-validation.pipe';
import { FakeCardEventSource } from '../sources/fake-card-event.source';
import {
  type SimulateCardsRequestDto,
  simulateCardsRequestSchema,
} from './dtos/simulate-cards-request.dto';
import type { SimulationResponseDto } from './dtos/simulation-response.dto';

@Controller('simulation')
@UsePipes(new ZodValidationPipe(simulateCardsRequestSchema))
export class SimulationController {
  constructor(private readonly eventSource: FakeCardEventSource) {}

  @Post('distribution')
  @HttpCode(HttpStatus.OK)
  simulateDistribution(
    @Body() body: SimulateCardsRequestDto,
  ): Promise<SimulationResponseDto> {
    return this.emitCards(body, DiscoveryOrigin.DISTRIBUTION);
  }

  @Post('trade')
  @HttpCode(HttpStatus.OK)
  simulateTrade(
    @Body() body: SimulateCardsRequestDto,
  ): Promise<SimulationResponseDto> {
    return this.emitCards(body, DiscoveryOrigin.TRADE);
  }

  private async emitCards(
    { playerId, pokemonIds }: SimulateCardsRequestDto,
    origin: DiscoveryOrigin,
  ): Promise<SimulationResponseDto> {
    await this.eventSource.emit({
      playerId,
      pokemonIds,
      origin,
      occurredAt: new Date(),
    });

    return { status: 'success', playerId, pokemonIds, origin };
  }
}
