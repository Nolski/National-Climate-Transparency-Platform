import { Expose } from 'class-transformer';

export class ProgrammeResponseDto {
  @Expose() programmeId: string;
  @Expose() title: string;
  @Expose() description: string;
  @Expose() objective: string;
  @Expose() sector: string;
  @Expose() affectedSubSector: string[];
  @Expose() startYear: number;
  @Expose() natImplementor: string[];
  @Expose() programmeStatus: string;
  @Expose() comments: string;
  @Expose() validated: boolean;
  @Expose() createdTime: Date;
  @Expose() updatedTime: Date;
}
