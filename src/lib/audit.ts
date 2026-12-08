export interface AuditEntry {
  actor: string;
  action: string;
  entity: string;
  entityId: string;
  payload?: Record<string, unknown>;
}

export async function recordAdminAudit(db: D1Database, entry: AuditEntry): Promise<void> {
  const id = crypto.randomUUID();
  const at = new Date().toISOString();
  await db
    .prepare(
      'INSERT INTO admin_audit (id, actor, action, entity, entity_id, payload, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)'
    )
    .bind(
      id,
      entry.actor,
      entry.action,
      entry.entity,
      entry.entityId,
      JSON.stringify(entry.payload ?? {}),
      at
    )
    .run();
}
