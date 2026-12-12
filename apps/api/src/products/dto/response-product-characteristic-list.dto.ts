import { ResponseProductCharacteristicDto } from './response-product-characteristic.dto.js';

export class ResponseProductCharacteristicListDto {
  id: string;
  title: string | null;
  characteristics: ResponseProductCharacteristicDto[];
}
