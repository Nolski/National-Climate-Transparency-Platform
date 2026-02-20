import { Expose } from 'class-transformer';

export class ActivityResponseDto {
  @Expose() activityId: string;
  @Expose() title: string;
  @Expose() description: string;
  @Expose() parentType: string;
  @Expose() parentId: string;
  @Expose() measure: string;
  @Expose() status: string;
  @Expose() sector: string;
  @Expose() startYear: number;
  @Expose() endYear: number;
  @Expose() expectedTimeFrame: number;
  @Expose() recipientEntities: string[];
  @Expose() nationalImplementingEntity: string[];
  @Expose() internationalImplementingEntity: string[];
  @Expose() anchoredInNationalStrategy: boolean;
  @Expose() meansOfImplementation: string;
  @Expose() technologyType: string;
  @Expose() ghgsAffected: string;
  @Expose() achievedGHGReduction: number;
  @Expose() expectedGHGReduction: number;
  @Expose() validated: boolean;
  @Expose() createdTime: Date;
  @Expose() updatedTime: Date;
}
