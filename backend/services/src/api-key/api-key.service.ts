import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { createHash, randomBytes } from 'crypto';
import { ApiKeyEntity } from '../entities/api-key.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class ApiKeyService {
  private readonly logger = new Logger(ApiKeyService.name);

  constructor(
    @InjectRepository(ApiKeyEntity)
    private readonly apiKeyRepo: Repository<ApiKeyEntity>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async createKey(
    userId: number,
    name: string,
    nonExpiring = false,
  ): Promise<{ key: string; prefix: string; name: string; expiresAt: Date | null }> {
    await this.apiKeyRepo.update({ userId, revoked: false }, { revoked: true });

    const rawKey = randomBytes(32).toString('hex');
    const prefix = rawKey.substring(0, 12);
    const keyHash = createHash('sha256').update(rawKey).digest('hex');

    const expiresAt = nonExpiring
      ? null
      : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

    const entity = this.apiKeyRepo.create({
      name,
      prefix,
      keyHash,
      userId,
      expiresAt,
    });
    await this.apiKeyRepo.save(entity);

    return { key: rawKey, prefix, name, expiresAt };
  }

  async validateKey(rawKey: string): Promise<User | null> {
    if (!rawKey || rawKey.length < 12) return null;

    const prefix = rawKey.substring(0, 12);
    const keyHash = createHash('sha256').update(rawKey).digest('hex');

    const apiKey = await this.apiKeyRepo.findOne({
      where: { prefix, revoked: false },
      relations: ['user'],
    });

    if (!apiKey) return null;
    if (apiKey.keyHash !== keyHash) return null;
    if (apiKey.expiresAt && apiKey.expiresAt < new Date()) return null;

    this.updateLastUsed(apiKey.id).catch((err) =>
      this.logger.warn(`Failed to update lastUsedAt: ${err.message}`),
    );

    return apiKey.user;
  }

  async revokeKey(userId: number): Promise<boolean> {
    const result = await this.apiKeyRepo.update(
      { userId, revoked: false },
      { revoked: true },
    );
    return result.affected > 0;
  }

  async getKeyStatus(userId: number): Promise<{
    hasKey: boolean;
    prefix?: string;
    name?: string;
    createdAt?: Date;
    expiresAt?: Date | null;
    lastUsedAt?: Date | null;
    revoked?: boolean;
  }> {
    const key = await this.apiKeyRepo.findOne({
      where: { userId, revoked: false },
      order: { createdAt: 'DESC' },
    });

    if (!key) return { hasKey: false };

    return {
      hasKey: true,
      prefix: key.prefix,
      name: key.name,
      createdAt: key.createdAt,
      expiresAt: key.expiresAt,
      lastUsedAt: key.lastUsedAt,
      revoked: key.revoked,
    };
  }

  async updateLastUsed(keyId: number): Promise<void> {
    await this.apiKeyRepo.update(keyId, { lastUsedAt: new Date() });
  }
}
