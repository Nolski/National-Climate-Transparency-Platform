import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CreateApiKeyAndAuditTables1740000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'api_key',
        columns: [
          { name: 'id', type: 'int', isPrimary: true, isGenerated: true, generationStrategy: 'increment' },
          { name: 'name', type: 'varchar', isNullable: false },
          { name: 'prefix', type: 'varchar', length: '12', isNullable: false },
          { name: 'keyHash', type: 'varchar', isNullable: false },
          { name: 'userId', type: 'int', isNullable: false },
          { name: 'createdAt', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
          { name: 'expiresAt', type: 'timestamptz', isNullable: true },
          { name: 'lastUsedAt', type: 'timestamptz', isNullable: true },
          { name: 'revoked', type: 'boolean', default: false },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'api_key',
      new TableForeignKey({
        columnNames: ['userId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'user',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'api_audit_log',
        columns: [
          { name: 'id', type: 'int', isPrimary: true, isGenerated: true, generationStrategy: 'increment' },
          { name: 'keyPrefix', type: 'varchar', length: '12', isNullable: false },
          { name: 'userId', type: 'int', isNullable: false },
          { name: 'method', type: 'varchar', isNullable: false },
          { name: 'path', type: 'varchar', isNullable: false },
          { name: 'queryParams', type: 'jsonb', isNullable: true },
          { name: 'statusCode', type: 'int', isNullable: false },
          { name: 'resultCount', type: 'int', isNullable: true },
          { name: 'timestamp', type: 'timestamptz', default: 'CURRENT_TIMESTAMP' },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'api_audit_log',
      new TableIndex({ columnNames: ['timestamp'] }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('api_audit_log', true);
    await queryRunner.dropTable('api_key', true);
  }
}
