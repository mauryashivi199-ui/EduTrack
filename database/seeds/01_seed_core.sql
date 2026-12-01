-- ============================================================================
-- EduTrack Seed Data: AKTU Lucknow Colleges + MGIMT Demo Tenant Data
-- Default demo password for all seeded accounts: Admin@12345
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
    ('MGIMT College, Lucknow (AKTU)', 'mgimt', 'mgimt.edutrack.local', 'admin@mgimt.edu.in', 'active'),
    ('IET Lucknow (AKTU)', 'iet-lucknow', 'iet.edutrack.local', 'registrar@ietlucknow.ac.in', 'active'),
    ('BBDITM Lucknow (AKTU)', 'bbditm-lko', 'bbditm.edutrack.local', 'admin@bbditm.ac.in', 'active'),
    ('SRMCEM Lucknow (AKTU)', 'srmcem-lko', 'srmcem.edutrack.local', 'info@srmcem.ac.in', 'active'),
    ('Bansal Institute (BIET), Lucknow', 'biet-lko', 'biet.edutrack.local', 'admin@bansaliet.in', 'active'),
    ('Goel Institute (GITM), Lucknow', 'gitm-lko', 'gitm.edutrack.local', 'registrar@goel.edu.in', 'pending')
ON CONFLICT (slug) DO NOTHING;

DO $$
DECLARE
    pwd_hash CONSTANT TEXT := '$2a$10$e4Bj5UFxP7/.PCg6r2Lsq.GzQ346X56ql5qjmM3SG0jgfvY1xffoe';
    r_super UUID;
    r_admin UUID;
    r_faculty UUID;
    r_student UUID;

    p_starter UUID;
    p_growth UUID;
    p_enterprise UUID;

    i_mgimt UUID;
    i_iet UUID;
    i_bbditm UUID;
    i_srmcem UUID;
    i_biet UUID;
    i_gitm UUID;

    u_sa UUID;
    u_mgimt_admin UUID;
    u_mgimt_fac UUID;
    u_mgimt_fac2 UUID;
    u_mgimt_stu1 UUID;
    u_mgimt_stu2 UUID;
    u_mgimt_stu3 UUID;
    u_mgimt_stu4 UUID;
    u_mgimt_stu5 UUID;
    u_mgimt_stu6 UUID;

    d_cse UUID;
    d_it UUID;
    d_ece UUID;
    d_mba UUID;

    sess_id UUID;
    c_btech_cse UUID;
    cls_sem5 UUID;
    sec_a UUID;

    sub_cloud UUID;
    sub_dbms UUID;
    sub_os UUID;

    fac_1 UUID;
    fac_2 UUID;
    stu_1 UUID;
    stu_2 UUID;
    stu_3 UUID;
    stu_4 UUID;
    stu_5 UUID;
    stu_6 UUID;

    att_s1 UUID;
    att_s2 UUID;
    exam_mid UUID;
    fs_sem5 UUID;
    sf_stu1 UUID;
    tt_id UUID;
    i_idx INTEGER;
    tmp_uid UUID;
    tmp_sid UUID;
    tmp_inst UUID;
    extra_insts UUID[];
BEGIN
    SELECT id INTO r_super FROM roles WHERE name = 'super_admin';
    SELECT id INTO r_admin FROM roles WHERE name = 'institution_admin';
    SELECT id INTO r_faculty FROM roles WHERE name = 'faculty';
    SELECT id INTO r_student FROM roles WHERE name = 'student';

    SELECT id INTO p_starter FROM subscription_plans WHERE code = 'starter';
    SELECT id INTO p_growth FROM subscription_plans WHERE code = 'growth';
    SELECT id INTO p_enterprise FROM subscription_plans WHERE code = 'enterprise';

    SELECT id INTO i_mgimt FROM institutions WHERE slug = 'mgimt';
    SELECT id INTO i_iet FROM institutions WHERE slug = 'iet-lucknow';
    SELECT id INTO i_bbditm FROM institutions WHERE slug = 'bbditm-lko';
    SELECT id INTO i_srmcem FROM institutions WHERE slug = 'srmcem-lko';
    SELECT id INTO i_biet FROM institutions WHERE slug = 'biet-lko';
    SELECT id INTO i_gitm FROM institutions WHERE slug = 'gitm-lko';

    -- Subscriptions for AKTU Lucknow colleges
    IF NOT EXISTS (SELECT 1 FROM subscriptions WHERE institution_id = i_mgimt) THEN
        INSERT INTO subscriptions (institution_id, plan_id, status) VALUES
            (i_mgimt, p_growth, 'active'),
            (i_iet, p_enterprise, 'active'),
            (i_bbditm, p_growth, 'active'),
            (i_srmcem, p_growth, 'active'),
            (i_biet, p_starter, 'active'),
            (i_gitm, p_starter, 'trial');
    END IF;

    -- Platform Super Admin
    SELECT id INTO u_sa FROM users WHERE institution_id IS NULL AND email = 'superadmin@edutrack.local';
    IF u_sa IS NULL THEN
        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (NULL, 'Platform Super Admin', 'superadmin@edutrack.local', pwd_hash, 'active')
        RETURNING id INTO u_sa;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_sa, r_super, NULL);
    END IF;

    -- MGIMT Lucknow Full Academic Demo Data
    IF NOT EXISTS (SELECT 1 FROM departments WHERE institution_id = i_mgimt) THEN
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Computer Science & Engineering', 'CSE') RETURNING id INTO d_cse;
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Information Technology', 'IT') RETURNING id INTO d_it;
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Electronics & Communication', 'ECE') RETURNING id INTO d_ece;
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Management Studies (MBA)', 'MBA') RETURNING id INTO d_mba;

        INSERT INTO academic_sessions (institution_id, name, start_date, end_date, is_current)
        VALUES (i_mgimt, '2026-27 (AKTU Odd Sem)', '2026-08-01', '2027-01-31', TRUE)
        RETURNING id INTO sess_id;

        INSERT INTO courses (institution_id, department_id, name, code, duration_years)
        VALUES (i_mgimt, d_cse, 'B.Tech Computer Science & Engineering', 'BTECH-CSE', 4)
        RETURNING id INTO c_btech_cse;

        INSERT INTO classes (institution_id, course_id, name, semester_or_year)
        VALUES (i_mgimt, c_btech_cse, 'B.Tech CSE - Semester 5', 5)
        RETURNING id INTO cls_sem5;

        INSERT INTO sections (institution_id, class_id, name)
        VALUES (i_mgimt, cls_sem5, 'Section A')
        RETURNING id INTO sec_a;

        INSERT INTO subjects (institution_id, course_id, name, code, credits)
        VALUES (i_mgimt, c_btech_cse, 'Cloud Computing & AWS', 'KCS-501', 4.0)
        RETURNING id INTO sub_cloud;
        INSERT INTO subjects (institution_id, course_id, name, code, credits)
        VALUES (i_mgimt, c_btech_cse, 'Database Management Systems', 'KCS-502', 4.0)
        RETURNING id INTO sub_dbms;
        INSERT INTO subjects (institution_id, course_id, name, code, credits)
        VALUES (i_mgimt, c_btech_cse, 'Operating Systems', 'KCS-503', 3.5)
        RETURNING id INTO sub_os;

        -- MGIMT Admin
        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Dr. Rajesh Verma', 'admin@mgimt.edu.in', pwd_hash, 'active')
        RETURNING id INTO u_mgimt_admin;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_mgimt_admin, r_admin, i_mgimt);

        -- MGIMT Faculty
        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Prof. Ananya Tiwari', 'faculty@mgimt.edu.in', pwd_hash, 'active')
        RETURNING id INTO u_mgimt_fac;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_mgimt_fac, r_faculty, i_mgimt);
        INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
        VALUES (i_mgimt, u_mgimt_fac, d_cse, 'MGIMT-FAC-101', 'Associate Professor (CSE)')
        RETURNING id INTO fac_1;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Prof. Vivek Srivastava', 'vivek.s@mgimt.edu.in', pwd_hash, 'active')
        RETURNING id INTO u_mgimt_fac2;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_mgimt_fac2, r_faculty, i_mgimt);
        INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
        VALUES (i_mgimt, u_mgimt_fac2, d_it, 'MGIMT-FAC-102', 'Assistant Professor (IT)')
        RETURNING id INTO fac_2;

        -- MGIMT Students
        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Aarav Mishra', 'student@mgimt.edu.in', pwd_hash, 'active')
        RETURNING id INTO u_mgimt_stu1;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_mgimt_stu1, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_mgimt_stu1, d_cse, 'AKTU24483001')
        RETURNING id INTO stu_1;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Priya Tripathi', 'priya.t@mgimt.edu.in', pwd_hash, 'active')
        RETURNING id INTO u_mgimt_stu2;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_mgimt_stu2, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_mgimt_stu2, d_cse, 'AKTU24483002')
        RETURNING id INTO stu_2;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Rohan Awasthi', 'rohan.a@mgimt.edu.in', pwd_hash, 'active')
        RETURNING id INTO u_mgimt_stu3;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_mgimt_stu3, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_mgimt_stu3, d_it, 'AKTU24483003')
        RETURNING id INTO stu_3;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Sneha Shukla', 'sneha.s@mgimt.edu.in', pwd_hash, 'active')
        RETURNING id INTO u_mgimt_stu4;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_mgimt_stu4, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_mgimt_stu4, d_ece, 'AKTU24483004')
        RETURNING id INTO stu_4;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Karan Bajpai', 'karan.b@mgimt.edu.in', pwd_hash, 'active')
        RETURNING id INTO u_mgimt_stu5;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_mgimt_stu5, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_mgimt_stu5, d_mba, 'AKTU24483005')
        RETURNING id INTO stu_5;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Ishita Pandey', 'ishita.p@mgimt.edu.in', pwd_hash, 'active')
        RETURNING id INTO u_mgimt_stu6;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_mgimt_stu6, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_mgimt_stu6, d_cse, 'AKTU24483006')
        RETURNING id INTO stu_6;

        -- Attendance Sessions & Records
        INSERT INTO attendance_sessions (institution_id, faculty_id, subject_id, section_id, session_date, topic)
        VALUES (i_mgimt, fac_1, sub_cloud, sec_a, CURRENT_DATE - 2, 'AWS Multi-Tenant Architecture & VPC')
        RETURNING id INTO att_s1;
        INSERT INTO attendance_sessions (institution_id, faculty_id, subject_id, section_id, session_date, topic)
        VALUES (i_mgimt, fac_1, sub_dbms, sec_a, CURRENT_DATE - 1, 'PostgreSQL Row-Level Security (RLS)')
        RETURNING id INTO att_s2;

        INSERT INTO attendance_records (institution_id, attendance_session_id, student_id, status) VALUES
            (i_mgimt, att_s1, stu_1, 'present'),
            (i_mgimt, att_s1, stu_2, 'present'),
            (i_mgimt, att_s1, stu_3, 'present'),
            (i_mgimt, att_s1, stu_4, 'absent'),
            (i_mgimt, att_s1, stu_5, 'present'),
            (i_mgimt, att_s1, stu_6, 'present'),
            (i_mgimt, att_s2, stu_1, 'present'),
            (i_mgimt, att_s2, stu_2, 'present'),
            (i_mgimt, att_s2, stu_3, 'absent'),
            (i_mgimt, att_s2, stu_4, 'present'),
            (i_mgimt, att_s2, stu_5, 'present'),
            (i_mgimt, att_s2, stu_6, 'present');

        -- Exams & Published Results
        INSERT INTO exams (institution_id, academic_session_id, name, exam_type, start_date, end_date, is_published)
        VALUES (i_mgimt, sess_id, 'AKTU PUT Mid-Semester Exam', 'internal', CURRENT_DATE - 10, CURRENT_DATE - 5, TRUE)
        RETURNING id INTO exam_mid;

        INSERT INTO exam_results (institution_id, exam_id, student_id, subject_id, marks_obtained, max_marks, grade) VALUES
            (i_mgimt, exam_mid, stu_1, sub_cloud, 46, 50, 'A+'),
            (i_mgimt, exam_mid, stu_1, sub_dbms, 44, 50, 'A+'),
            (i_mgimt, exam_mid, stu_1, sub_os, 41, 50, 'A'),
            (i_mgimt, exam_mid, stu_2, sub_cloud, 43, 50, 'A');

        -- Assignments
        INSERT INTO assignments (institution_id, faculty_id, subject_id, section_id, title, description, due_at) VALUES
            (i_mgimt, fac_1, sub_cloud, sec_a, 'Terraform AWS VPC Lab', 'Provision 2-tier VPC in ap-south-1 with ALB and RDS security groups.', NOW() + INTERVAL '5 days'),
            (i_mgimt, fac_1, sub_dbms, sec_a, 'PostgreSQL RLS Isolation Lab', 'Demonstrate tenant_isolation_policy blocking cross-college queries.', NOW() + INTERVAL '8 days');

        -- Timetable
        INSERT INTO timetables (institution_id, academic_session_id, section_id, effective_from)
        VALUES (i_mgimt, sess_id, sec_a, CURRENT_DATE - 30)
        RETURNING id INTO tt_id;

        INSERT INTO timetable_entries (institution_id, timetable_id, day_of_week, start_time, end_time, subject_id, faculty_id, room_number) VALUES
            (i_mgimt, tt_id, 1, '09:30', '10:30', sub_cloud, fac_1, 'MGIMT-CS-301'),
            (i_mgimt, tt_id, 2, '10:30', '11:30', sub_dbms, fac_1, 'MGIMT-CS-302'),
            (i_mgimt, tt_id, 3, '11:45', '12:45', sub_os, fac_2, 'MGIMT-LAB-2');

        -- Fees
        INSERT INTO fee_structures (institution_id, course_id, academic_session_id, title, amount, due_date)
        VALUES (i_mgimt, c_btech_cse, sess_id, 'AKTU Semester 5 Tuition & Lab Fee', 48500.00, CURRENT_DATE + 15)
        RETURNING id INTO fs_sem5;

        INSERT INTO student_fees (institution_id, student_id, fee_structure_id, amount_due, amount_paid, status)
        VALUES (i_mgimt, stu_1, fs_sem5, 48500.00, 48500.00, 'paid')
        RETURNING id INTO sf_stu1;
        INSERT INTO student_fees (institution_id, student_id, fee_structure_id, amount_due, amount_paid, status)
        VALUES (i_mgimt, stu_2, fs_sem5, 48500.00, 25000.00, 'partial');
        INSERT INTO student_fees (institution_id, student_id, fee_structure_id, amount_due, amount_paid, status)
        VALUES (i_mgimt, stu_3, fs_sem5, 48500.00, 0.00, 'pending');

        -- Notifications
        INSERT INTO notifications (institution_id, title, message) VALUES
            (i_mgimt, 'AKTU Odd Sem Exam Form Notice', 'All B.Tech & MBA students at MGIMT Lucknow must submit AKTU exam forms before Friday.'),
            (i_mgimt, 'AWS & Cloud Workshop', 'Hands-on DevOps & Docker workshop in Seminar Hall B this Saturday at 10:00 AM.');
    END IF;

    -- Sample data for sibling AKTU Lucknow colleges (so Super Admin analytics & isolation look realistic)
    extra_insts := ARRAY[i_iet, i_bbditm, i_srmcem, i_biet];
    FOREACH tmp_inst IN ARRAY extra_insts LOOP
        IF NOT EXISTS (SELECT 1 FROM students WHERE institution_id = tmp_inst) THEN
            INSERT INTO departments (institution_id, name, code) VALUES (tmp_inst, 'Computer Science & Engineering', 'CSE');
            INSERT INTO users (institution_id, name, email, password_hash, status)
            VALUES (tmp_inst, 'Campus Admin', 'admin@campus.edu.in', pwd_hash, 'active')
            RETURNING id INTO tmp_uid;
            INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (tmp_uid, r_admin, tmp_inst);

            FOR i_idx IN 1..4 LOOP
                INSERT INTO users (institution_id, name, email, password_hash, status)
                VALUES (tmp_inst, 'Student ' || i_idx, 'stu' || i_idx || '@campus.edu.in', pwd_hash, 'active')
                RETURNING id INTO tmp_uid;
                INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (tmp_uid, r_student, tmp_inst);
                INSERT INTO students (institution_id, user_id, enrollment_number)
                VALUES (tmp_inst, tmp_uid, 'AKTU-' || left(tmp_inst::text, 4) || '-' || i_idx)
                RETURNING id INTO tmp_sid;
            END LOOP;

            INSERT INTO users (institution_id, name, email, password_hash, status)
            VALUES (tmp_inst, 'Senior Faculty', 'faculty@campus.edu.in', pwd_hash, 'active')
            RETURNING id INTO tmp_uid;
            INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (tmp_uid, r_faculty, tmp_inst);
            INSERT INTO faculty (institution_id, user_id, employee_code, designation)
            VALUES (tmp_inst, tmp_uid, 'FAC-' || left(tmp_inst::text, 4) || '-01', 'Professor');
        END IF;
    END LOOP;
END $$;
