import { Prisma } from '../generated/prisma/client.js';

import { serviceDetailsInclude } from './config/service-details-include.js';

export type ServiceDetails = Prisma.ServiceGetPayload<{
  include: typeof serviceDetailsInclude;
}>;
