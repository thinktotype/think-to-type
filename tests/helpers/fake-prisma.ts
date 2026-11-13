import type { PrismaClient } from "@prisma/client";

export interface UserRow {
  id: string;
  name: string | null;
  username: string | null;
  email: string | null;
  emailVerified: Date | null;
  image: string | null;
}

export interface AccountRow {
  id: string;
  userId: string;
  type: string;
  provider: string;
  providerAccountId: string;
  refresh_token?: string | null;
  access_token?: string | null;
  expires_at?: number | null;
  token_type?: string | null;
  scope?: string | null;
  id_token?: string | null;
  session_state?: string | null;
}

export interface AuthSessionRow {
  id: string;
  tokenHash: string;
  userId: string;
  createdAt: Date;
  lastUsedAt: Date;
  expiresAt: Date;
  revokedAt: Date | null;
}

export interface OAuthStateRow {
  stateHash: string;
  provider: string;
  encryptedPayload: string;
  redirectTo: string;
  linkUserId: string | null;
  createdAt: Date;
  expiresAt: Date;
  consumedAt: Date | null;
}

export interface RateLimitRow {
  key: string;
  windowStart: Date;
  count: number;
  expiresAt: Date;
}

type Row = Record<string, unknown>;

let counter = 0;
const nextId = (prefix: string) => `${prefix}_${++counter}`;

function matches(row: Row, where: Row): boolean {
  return Object.entries(where).every(([key, expected]) => {
    const actual = row[key];
    if (expected === null) return actual === null || actual === undefined;
    if (expected instanceof Date) {
      return actual instanceof Date && actual.getTime() === expected.getTime();
    }
    if (typeof expected === "object" && expected !== null && !Array.isArray(expected)) {
      const condition = expected as Record<string, unknown>;
      if ("lt" in condition) {
        return (
          actual instanceof Date &&
          condition.lt instanceof Date &&
          actual.getTime() < condition.lt.getTime()
        );
      }
      if ("gt" in condition) {
        return (
          actual instanceof Date &&
          condition.gt instanceof Date &&
          actual.getTime() > condition.gt.getTime()
        );
      }
      if ("in" in condition && Array.isArray(condition.in)) {
        return condition.in.includes(actual);
      }
    }
    return actual === expected;
  });
}

function uniqueError(): Error & { code: string } {
  return Object.assign(new Error("Unique constraint failed"), { code: "P2002" });
}

/**
 * Minimal in-memory stand-in for the Prisma models used by authentication.
 * Integration behavior (D1 binding, raw SQL) is covered by the Worker smoke
 * test; unit tests use this to exercise policy and transaction-order handling.
 */
export class FakePrisma {
  users: UserRow[] = [];
  accounts: AccountRow[] = [];
  authSessions: AuthSessionRow[] = [];
  oauthStates: OAuthStateRow[] = [];
  rateLimits: RateLimitRow[] = [];

  seedUser(overrides: Partial<UserRow> = {}): UserRow {
    const user: UserRow = {
      id: overrides.id ?? nextId("user"),
      name: overrides.name ?? null,
      username: overrides.username ?? null,
      email: overrides.email ?? null,
      emailVerified: overrides.emailVerified ?? null,
      image: overrides.image ?? null,
    };
    this.users.push(user);
    return user;
  }

  user = {
    findUnique: async ({ where }: { where: Row }) => {
      return (
        this.users.find((user) => {
          if (typeof where.id === "string") return user.id === where.id;
          if (typeof where.email === "string") return user.email === where.email;
          if (typeof where.username === "string") return user.username === where.username;
          return false;
        }) ?? null
      );
    },
    findFirst: async ({ where }: { where: Row }) => {
      return this.users.find((user) => matches(user as unknown as Row, where)) ?? null;
    },
    create: async ({ data }: { data: Partial<UserRow> }) => {
      if (data.email && this.users.some((user) => user.email === data.email)) throw uniqueError();
      if (data.username && this.users.some((user) => user.username === data.username)) {
        throw uniqueError();
      }
      const user: UserRow = {
        id: data.id ?? nextId("user"),
        name: data.name ?? null,
        username: data.username ?? null,
        email: data.email ?? null,
        emailVerified: data.emailVerified ?? null,
        image: data.image ?? null,
      };
      this.users.push(user);
      return user;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<UserRow> }) => {
      const user = this.users.find((entry) => entry.id === where.id);
      if (!user) throw new Error("User not found");
      Object.assign(user, data);
      return user;
    },
    updateMany: async ({ where, data }: { where: Row; data: Partial<UserRow> }) => {
      const rows = this.users.filter((user) => matches(user as unknown as Row, where));
      for (const row of rows) Object.assign(row, data);
      return { count: rows.length };
    },
    delete: async ({ where }: { where: { id: string } }) => {
      const index = this.users.findIndex((user) => user.id === where.id);
      if (index >= 0) this.users.splice(index, 1);
      return this.users[index] ?? null;
    },
    count: async () => this.users.length,
  };

  account = {
    findUnique: async ({
      where,
    }: {
      where: { provider_providerAccountId: { provider: string; providerAccountId: string } };
    }) => {
      const key = where.provider_providerAccountId;
      return (
        this.accounts.find(
          (account) =>
            account.provider === key.provider &&
            account.providerAccountId === key.providerAccountId,
        ) ?? null
      );
    },
    findFirst: async ({ where }: { where: Row }) => {
      return this.accounts.find((account) => matches(account as unknown as Row, where)) ?? null;
    },
    create: async ({ data }: { data: Partial<AccountRow> }) => {
      if (!data.userId || !data.provider || !data.providerAccountId) {
        throw new Error("Missing account fields");
      }
      if (
        this.accounts.some(
          (account) =>
            account.provider === data.provider &&
            account.providerAccountId === data.providerAccountId,
        )
      ) {
        throw uniqueError();
      }
      if (this.accounts.some((account) => account.userId === data.userId && account.provider === data.provider)) {
        throw uniqueError();
      }
      const account: AccountRow = {
        id: data.id ?? nextId("account"),
        userId: data.userId,
        type: data.type ?? "oauth",
        provider: data.provider,
        providerAccountId: data.providerAccountId,
      };
      this.accounts.push(account);
      return account;
    },
    deleteMany: async ({ where }: { where: Row }) => {
      const before = this.accounts.length;
      this.accounts = this.accounts.filter(
        (account) => !matches(account as unknown as Row, where),
      );
      return { count: before - this.accounts.length };
    },
  };

  authSession = {
    create: async ({ data }: { data: Partial<AuthSessionRow> }) => {
      if (!data.tokenHash || !data.userId) throw new Error("Missing session fields");
      const session: AuthSessionRow = {
        id: data.id ?? nextId("session"),
        tokenHash: data.tokenHash,
        userId: data.userId,
        createdAt: data.createdAt ?? new Date(),
        lastUsedAt: data.lastUsedAt ?? data.createdAt ?? new Date(),
        expiresAt: data.expiresAt ?? new Date(Date.now() + 60_000),
        revokedAt: data.revokedAt ?? null,
      };
      this.authSessions.push(session);
      return session;
    },
    findUnique: async ({ where }: { where: { tokenHash: string } }) => {
      const session = this.authSessions.find((entry) => entry.tokenHash === where.tokenHash);
      if (!session) return null;
      const user = this.users.find((entry) => entry.id === session.userId);
      return user ? { ...session, user } : null;
    },
    update: async ({ where, data }: { where: { id: string }; data: Partial<AuthSessionRow> }) => {
      const session = this.authSessions.find((entry) => entry.id === where.id);
      if (!session) throw new Error("Session not found");
      Object.assign(session, data);
      return session;
    },
    updateMany: async ({ where, data }: { where: Row; data: Partial<AuthSessionRow> }) => {
      const rows = this.authSessions.filter((session) =>
        matches(session as unknown as Row, where),
      );
      for (const row of rows) Object.assign(row, data);
      return { count: rows.length };
    },
    deleteMany: async ({ where }: { where: Row }) => {
      const before = this.authSessions.length;
      this.authSessions = this.authSessions.filter(
        (session) => !matches(session as unknown as Row, where),
      );
      return { count: before - this.authSessions.length };
    },
  };

  oauthState = {
    create: async ({ data }: { data: Partial<OAuthStateRow> }) => {
      if (!data.stateHash || !data.provider || !data.redirectTo || !data.expiresAt) {
        throw new Error("Missing OAuth state fields");
      }
      const row: OAuthStateRow = {
        stateHash: data.stateHash,
        provider: data.provider,
        encryptedPayload: data.encryptedPayload ?? "",
        redirectTo: data.redirectTo,
        linkUserId: data.linkUserId ?? null,
        createdAt: data.createdAt ?? new Date(),
        expiresAt: data.expiresAt,
        consumedAt: data.consumedAt ?? null,
      };
      this.oauthStates.push(row);
      return row;
    },
    findUnique: async ({ where }: { where: { stateHash: string } }) => {
      return this.oauthStates.find((row) => row.stateHash === where.stateHash) ?? null;
    },
    updateMany: async ({ where, data }: { where: Row; data: Partial<OAuthStateRow> }) => {
      const rows = this.oauthStates.filter((row) => matches(row as unknown as Row, where));
      for (const row of rows) Object.assign(row, data);
      return { count: rows.length };
    },
    delete: async ({ where }: { where: { stateHash: string } }) => {
      this.oauthStates = this.oauthStates.filter((row) => row.stateHash !== where.stateHash);
      return { stateHash: where.stateHash };
    },
    deleteMany: async ({ where }: { where: Row }) => {
      const before = this.oauthStates.length;
      this.oauthStates = this.oauthStates.filter(
        (row) => !matches(row as unknown as Row, where),
      );
      return { count: before - this.oauthStates.length };
    },
  };

  authRateLimit = {
    deleteMany: async ({ where }: { where: Row }) => {
      const before = this.rateLimits.length;
      this.rateLimits = this.rateLimits.filter(
        (row) => !matches(row as unknown as Row, where),
      );
      return { count: before - this.rateLimits.length };
    },
  };

  $queryRaw = async (_strings: TemplateStringsArray, ...values: unknown[]) => {
    const [key, windowStart, expiresAt] = values as [string, Date, Date];
    const existing = this.rateLimits.find(
      (row) => row.key === key && row.windowStart.getTime() === windowStart.getTime(),
    );
    if (existing) {
      existing.count += 1;
      return [{ count: existing.count }];
    }
    this.rateLimits.push({ key, windowStart, count: 1, expiresAt });
    return [{ count: 1 }];
  };

  asPrisma(): PrismaClient {
    return this as unknown as PrismaClient;
  }
}
