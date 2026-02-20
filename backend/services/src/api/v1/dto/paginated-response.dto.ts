import { plainToInstance, ClassConstructor } from 'class-transformer';

export class PaginationMeta {
  totalItems: number;
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
}

export class PaginatedResponseDto<T> {
  data: T[];
  meta: PaginationMeta;

  static from<T>(
    serviceResult: { data: any[]; total: number },
    dtoClass: ClassConstructor<T>,
    page: number,
    size: number,
  ): PaginatedResponseDto<T> {
    const response = new PaginatedResponseDto<T>();
    response.data = (serviceResult.data || []).map((item) =>
      plainToInstance(dtoClass, item, { excludeExtraneousValues: true }),
    );
    response.meta = {
      totalItems: serviceResult.total,
      currentPage: page,
      totalPages: Math.ceil(serviceResult.total / size),
      itemsPerPage: size,
    };
    return response;
  }
}
