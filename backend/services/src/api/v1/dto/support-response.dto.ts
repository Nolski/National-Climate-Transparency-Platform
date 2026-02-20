import { Expose } from 'class-transformer';

export class SupportResponseDto {
  @Expose() supportId: string;
  @Expose() direction: string;
  @Expose() financeNature: string;
  @Expose() internationalSupportChannel: string;
  @Expose() internationalFinancialInstrument: string;
  @Expose() nationalFinancialInstrument: string;
  @Expose() financingStatus: string;
  @Expose() internationalSource: string[];
  @Expose() nationalSource: string;
  @Expose() requiredAmount: number;
  @Expose() receivedAmount: number;
  @Expose() exchangeRate: number;
  @Expose() requiredAmountDomestic: number;
  @Expose() receivedAmountDomestic: number;
  @Expose() sector: string;
  @Expose() validated: boolean;
  @Expose() createdTime: Date;
  @Expose() updatedTime: Date;
}
