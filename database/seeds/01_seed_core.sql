-- ============================================================================
-- EduTrack Initial Seed Data (Local Development & Testing)
-- ============================================================================

INSERT INTO roles (name, description) VALUES
    ('super_admin', 'Platform owner managing all institutions and plans'),
    ('institution_admin', 'Institution administrator managing a single college/school'),
    ('faculty', 'Faculty member managing attendance, marks, and assignments'),
    ('student', 'Student accessing attendance, marks, timetable, and reports')
ON CONFLICT (name) DO NOTHING;

INSERT INTO permissions (code, description) VALUES
    ('institutions:manage', 'Create, approve, and suspend institutions'),
    ('users:manage', 'Create and manage institution users'),
    ('students:manage', 'CRUD operations on student records'),
    ('faculty:manage', 'CRUD operations on faculty records'),
    ('attendance:write', 'Mark and update attendance'),
    ('attendance:read', 'View attendance reports'),
    ('exams:write', 'Create exams and enter marks'),
    ('exams:read', 'View exam results'),
    ('fees:manage', 'Manage fee structures and payments'),
    ('audit:read', 'View audit logs')
ON CONFLICT (code) DO NOTHING;

INSERT INTO subscription_plans (name, code, max_students, max_faculty, monthly_price_inr) VALUES
    ('Starter Campus', 'starter', 500, 50, 4999.00),
    ('Growth Campus', 'growth', 2500, 200, 14999.00),
    ('Enterprise University', 'enterprise', 20000, 1500, 49999.00)
ON CONFLICT (code) DO NOTHING;

INSERT INTO institutions (name, slug, domain, contact_email, status) VALUES
    ('MGIMT College', 'mgimt', 'mgimt.edutrack.local', 'admin@mgimt.edu.in', 'active'),
    ('Apex Institute of Technology', 'apex-tech', 'apex.edutrack.local', 'admin@apextech.edu.in', 'active')
ON CONFLICT (slug) DO NOTHING;

-- Local development Super Admin account (password: Admin@12345)
DO $$
DECLARE
    sa_role_id UUID;
    sa_user_id UUID;
BEGIN
    SELECT id INTO sa_role_id FROM roles WHERE name = 'super_admin';
    SELECT id INTO sa_user_id FROM users WHERE institution_id IS NULL AND email = 'superadmin@edutrack.local';

    IF sa_user_id IS NULL THEN
        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (
            NULL,
            'Platform Super Admin',
            'superadmin@edutrack.local',
            '$2a$10$e4Bj5UFxP7/.PCg6r2Lsq.GzQ346X56ql5qjmM3SG0jgfvY1xffoe',
            'active'
        )
        RETURNING id INTO sa_user_id;

        INSERT INTO user_roles (user_id, role_id, institution_id)
        VALUES (sa_user_id, sa_role_id, NULL)
        ON CONFLICT DO NOTHING;
    END IF;
END $$;
