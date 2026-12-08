import { Injectable } from '@nestjs/common';

import type { PersonParticipantDetails } from '../types.js';
import { PersonResponseMapper } from './person-response.mapper.js';
import { ResponsePersonParticipantDto } from '../dto/response-person-participant.dto.js';

@Injectable()
export class PersonParticipantResponseMapper {
  constructor(private readonly personResponseMapper: PersonResponseMapper) {}

  toDto(participant: PersonParticipantDetails): ResponsePersonParticipantDto {
    const { id, role, extra, person } = participant;

    return {
      id,
      role,
      extra,
      person: this.personResponseMapper.toDto(person),
    };
  }
}
