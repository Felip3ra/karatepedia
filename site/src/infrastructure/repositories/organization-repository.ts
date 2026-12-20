import { eq, sql } from "drizzle-orm";
import type { OrganizationRepository } from "@/application/ports/organizations";
import type { Organization } from "@/domain/organizations/organization";
import type { Database } from "../db/client";
import { organizations } from "../db/schema";

type Connect = () => Promise<Database>;

const columns = {
  id: organizations.id,
  slug: organizations.slug,
  name: organizations.name,
  acronym: organizations.acronym,
  description: organizations.description,
  members: organizations.members,
  ranks: organizations.ranks,
  invites: organizations.invites,
  trainings: organizations.trainings,
};

const toRow = (o: Organization) => ({
  ...o,
  members: [...o.members],
  ranks: [...o.ranks],
  invites: [...o.invites],
  trainings: [...o.trainings],
});

export class DrizzleOrganizationRepository implements OrganizationRepository {
  constructor(private readonly db: Connect) {}

  async list(): Promise<readonly Organization[]> {
    return (await this.db()).select(columns).from(organizations);
  }

  async findBySlug(slug: string): Promise<Organization | null> {
    const [row] = await (await this.db()).select(columns).from(organizations).where(eq(organizations.slug, slug)).limit(1);
    return row ?? null;
  }

  async findByInviteHash(tokenHash: string): Promise<Organization | null> {
    const [row] = await (await this.db())
      .select(columns)
      .from(organizations)
      .where(sql`${organizations.invites} @> ${JSON.stringify([{ tokenHash }])}::jsonb`)
      .limit(1);
    return row ?? null;
  }

  async insert(organization: Organization): Promise<void> {
    await (await this.db()).insert(organizations).values(toRow(organization));
  }

  async update(organization: Organization): Promise<void> {
    await (await this.db())
      .update(organizations)
      .set({ ...toRow(organization), updatedAt: new Date() })
      .where(eq(organizations.id, organization.id));
  }
}
