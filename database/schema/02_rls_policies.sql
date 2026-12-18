-- ============================================================================
-- EduTrack PostgreSQL Row-Level Security (RLS) Policies
-- Requires transaction-local settings:
--   SET LOCAL app.current_institution_id = '<uuid>';
--   SET LOCAL app.current_user_role = 'institution_admin' | 'faculty' | 'student' | 'super_admin';
-- ============================================================================

CREATE OR REPLACE FUNCTION current_tenant_id() RETURNS UUID AS $$
BEGIN
    RETURN NULLIF(current_setting('app.current_institution_id', true), '')::UUID;
EXCEPTION
    WHEN invalid_text_representation THEN
        RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION is_super_admin() RETURNS BOOLEAN AS $$
BEGIN
    RETURN COALESCE(current_setting('app.current_user_role', true), '') = 'super_admin';
END;
$$ LANGUAGE plpgsql STABLE;

DO $$
DECLARE
    tbl TEXT;
    tenant_tables TEXT[] := ARRAY[
        'subscriptions',
        'users',
        'user_roles',
        'refresh_tokens',
        'departments',
        'academic_sessions',
        'courses',
        'classes',
        'sections',
        'subjects',
        'students',
        'student_enrollments',
        'faculty',
        'faculty_subjects',
        'attendance_sessions',
        'attendance_records',
        'exams',
        'exam_results',
        'assignments',
        'submissions',
        'timetables',
        'timetable_entries',
        'fee_structures',
        'student_fees',
        'payments',
        'notifications',
        'notification_preferences',
        'audit_logs'
    ];
BEGIN
    FOREACH tbl IN ARRAY tenant_tables LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);
        EXECUTE format(
            'CREATE POLICY tenant_isolation_policy ON %I
             USING (is_super_admin() OR institution_id = current_tenant_id())
             WITH CHECK (is_super_admin() OR institution_id = current_tenant_id());',
            tbl
        );
    END LOOP;
END $$;

-- Dedicated non-superuser application role so PostgreSQL RLS is strictly enforced
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'edutrack_api') THEN
        CREATE ROLE edutrack_api LOGIN PASSWORD 'change_me_local_only' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
    END IF;
    GRANT USAGE ON SCHEMA public TO edutrack_api;
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO edutrack_api;
    GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO edutrack_api;
    GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO edutrack_api;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO edutrack_api;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO edutrack_api;
EXCEPTION
    WHEN insufficient_privilege THEN
        RAISE NOTICE 'Managed PostgreSQL privilege limit: skipping edutrack_api role creation; FORCE ROW LEVEL SECURITY remains active.';
END $$;
