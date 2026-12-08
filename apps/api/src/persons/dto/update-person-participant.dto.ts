import { OmitType, PartialType } from '@nestjs/mapped-types';

import { AddPersonParticipantDto } from './add-person-participant.dto.js';

export class UpdatePersonParticipantDto extends OmitType(
  PartialType(AddPersonParticipantDto, {
    skipNullProperties: false,
  }),
  ['personId'] as const,
) {}
