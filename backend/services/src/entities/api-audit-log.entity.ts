import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('api_audit_log')
export class ApiAuditLogEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 12 })
  keyPrefix: string;

  @Column()
  userId: number;

  @Column()
  method: string;

  @Column()
  path: string;

  @Column({ type: 'jsonb', nullable: true })
  queryParams: any;

  @Column()
  statusCode: number;

  @Column({ nullable: true })
  resultCount: number;

  @Index()
  @CreateDateColumn({ type: 'timestamptz' })
  timestamp: Date;
}
