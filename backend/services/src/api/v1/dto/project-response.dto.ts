import { Expose } from 'class-transformer';

export class ProjectResponseDto {
  @Expose() projectId: string;
  @Expose() title: string;
  @Expose() description: string;
  @Expose() additionalProjectNumber: string;
  @Expose() projectStatus: string;
  @Expose() startYear: number;
  @Expose() endYear: number;
  @Expose() expectedTimeFrame: number;
  @Expose() sector: string;
  @Expose() comment: string;
  @Expose() validated: boolean;
  @Expose() createdTime: Date;
  @Expose() updatedTime: Date;
}
