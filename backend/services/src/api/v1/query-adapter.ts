import { Injectable } from '@nestjs/common';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsPositive, IsString } from 'class-validator';
import { CaslAbilityFactory } from '../../casl/casl-ability.factory';
import { Action } from '../../casl/action.enum';
import { QueryDto } from '../../dtos/query.dto';
import { SortEntry } from '../../dtos/sort.entry';
import { User } from '../../entities/user.entity';
const { rulesToQuery } = require('@casl/ability/extra');

export class PaginationQueryParams {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsPositive()
  @IsInt()
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @IsPositive()
  @IsInt()
  @Type(() => Number)
  size?: number = 10;

  @ApiPropertyOptional({ description: 'Sort field and order, e.g. "title:ASC"' })
  @IsOptional()
  @IsString()
  sort?: string;
}

@Injectable()
export class QueryAdapter {
  constructor(private readonly caslAbilityFactory: CaslAbilityFactory) {}

  build(
    params: PaginationQueryParams,
    user: User,
    subject: any,
  ): { queryDto: QueryDto; abilityCondition: string | undefined } {
    const queryDto = new QueryDto();
    queryDto.page = params.page ?? 1;
    queryDto.size = Math.min(params.size ?? 10, 100);

    if (params.sort) {
      const [key, order] = params.sort.split(':');
      if (key) {
        queryDto.sort = { key, order: (order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC') } as SortEntry;
      }
    }

    let abilityCondition: string | undefined;
    const ability = this.caslAbilityFactory.createForUser(user);
    const mongoQuery = JSON.stringify(
      rulesToQuery(ability, Action.Read, subject, (rule) => {
        return rule.inverted ? { $not: rule.conditions } : rule.conditions;
      }),
    );

    if (mongoQuery && mongoQuery !== '' && mongoQuery !== '{}' && mongoQuery !== '{"$or":[{}]}') {
      abilityCondition = JSON.parse(mongoQuery);
    }

    return { queryDto, abilityCondition };
  }
}
