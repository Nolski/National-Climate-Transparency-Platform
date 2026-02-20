import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { TypeOrmModuleOptions, TypeOrmOptionsFactory } from "@nestjs/typeorm";
import configuration from "./configuration";
import { DataSource, DataSourceOptions } from "typeorm";
import * as path from "path";

@Injectable()
export class TypeOrmConfigService implements TypeOrmOptionsFactory {
  constructor(private configService: ConfigService) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    return this.configService.get<any>("database");
  }
}

// Use dist/migrations/*.js when running compiled (node dist/main.js),
// src/migrations/*.ts when running via migration:run with ts-node
const isCompiled =
  __dirname.includes(`${path.sep}dist${path.sep}`) ||
  __dirname.endsWith(`${path.sep}dist`);
const migrationsPath = path.join(
  __dirname,
  "migrations",
  isCompiled ? "*.js" : "*.ts"
);

const dbConfig = {
  ...configuration().database,
  migrations: [migrationsPath],
  migrationsRun: true,
};

export default new DataSource(dbConfig as DataSourceOptions);
