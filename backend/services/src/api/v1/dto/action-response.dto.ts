import { Expose } from 'class-transformer';

export class ActionResponseDto {
  @Expose() actionId: string;
  @Expose() title: string;
  @Expose() description: string;
  @Expose() objective: string;
  @Expose() instrumentType: string[];
  @Expose() status: string;
  @Expose() startYear: number;
  @Expose() natAnchor: string[];
  @Expose() sector: string;
  @Expose() type: string;
  @Expose() validated: boolean;
  @Expose() createdTime: Date;
  @Expose() updatedTime: Date;
}
