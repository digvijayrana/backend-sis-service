-- SIS service database follow-up notes for API-backed frontend screens.
-- Apply only if your current database is missing these helpful indexes.

CREATE INDEX IF NOT EXISTS idx_staff_tenant_created_at
  ON staff (tenant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_students_guardian_id
  ON students (guardian_id);

CREATE INDEX IF NOT EXISTS idx_sections_class_id
  ON sections (class_id);

CREATE INDEX IF NOT EXISTS idx_section_teacher_mapping_lookup
  ON section_teacher_mapping (tenant_id, class_id, section_id)
  WHERE is_class_teacher = true;
