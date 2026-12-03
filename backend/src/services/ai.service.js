import { withTenantTransaction } from '../config/db.js';

function formatPublicAnswer(q) {
  if (q.includes('mgimt') || q.includes('aktu') || q.includes('lucknow') || q.includes('branch')) {
    return {
      reply:
        'M.G. Institute of Management & Technology (MGIMT), Lucknow (AKTU Code: 649 · BTE Code: 2288) is onboarded on EduTrack with 13 academic branches: CSE, IT, CE, ME, EE, ECE, AIML, DS, MBA, MCA, BBA, BCA, and Polytechnic Diploma.',
      suggestions: ['How does tenant isolation work?', 'Show supported roles', 'How do I log in?'],
    };
  }
  if (q.includes('rls') || q.includes('isolation') || q.includes('security') || q.includes('tenant')) {
    return {
      reply:
        'EduTrack enforces defense-in-depth multi-tenancy: JWT claims + Express tenant middleware + PostgreSQL FORCE ROW LEVEL SECURITY using a non-superuser role (edutrack_api), guaranteeing zero cross-college data leakage.',
      suggestions: ['What AWS services are used?', 'Show MGIMT details', 'How do I log in?'],
    };
  }
  if (q.includes('aws') || q.includes('devops') || q.includes('terraform') || q.includes('docker')) {
    return {
      reply:
        'EduTrack runs on a containerized Node.js + React + PostgreSQL 16 stack provisioned via Terraform in ap-south-1 (VPC, ALB, EC2 ASG, RDS, S3, CloudFront, ECR, Secrets Manager, CloudWatch) with GitHub Actions CI and Jenkins SSM CD.',
      suggestions: ['How does tenant isolation work?', 'Show MGIMT details', 'Show supported roles'],
    };
  }
  if (q.includes('login') || q.includes('demo') || q.includes('role')) {
    return {
      reply:
        'Click "Sign In" to open 1-Click Demo Dashboards for Super Admin, MGIMT Admin (admin@mgimt.edu.in), Faculty (faculty@mgimt.edu.in), and Student (student@mgimt.edu.in) using password Admin@12345.',
      suggestions: ['Show MGIMT details', 'How does tenant isolation work?', 'What AWS services are used?'],
    };
  }
  return {
    reply:
      'Hi! I am EduBot AI, your EduTrack Cloud ERP Copilot. Ask me about MGIMT Lucknow (AKTU Code 649), multi-tenant PostgreSQL RLS, AWS/Terraform architecture, or sign in to query live campus analytics.',
    suggestions: ['Show MGIMT details', 'How does tenant isolation work?', 'What AWS services are used?'],
  };
}

export async function generateAiResponse({ message, user, tenantId }) {
  const q = message.trim().toLowerCase();

  if (!user) {
    return { ...formatPublicAnswer(q), scope: 'public' };
  }

  const role = user.role;
  const scopedTenantId = role === 'super_admin' ? tenantId || '' : user.institutionId;

  return withTenantTransaction({ institutionId: scopedTenantId, role }, async (client) => {
    if (role === 'super_admin' && !scopedTenantId) {
      const [instRes, stuRes, facRes] = await Promise.all([
        client.query(
          `SELECT name, slug, status FROM institutions ORDER BY created_at DESC LIMIT 10`
        ),
        client.query('SELECT COUNT(*)::int AS count FROM students'),
        client.query('SELECT COUNT(*)::int AS count FROM faculty'),
      ]);
      const active = instRes.rows.filter((i) => i.status === 'active').length;
      const pending = instRes.rows.filter((i) => i.status === 'pending').length;

      if (q.includes('pending') || q.includes('approve')) {
        const pendingNames = instRes.rows
          .filter((i) => i.status === 'pending')
          .map((i) => `${i.name} (${i.slug})`);
        return {
          scope: 'super_admin',
          reply: pendingNames.length
            ? `There are ${pendingNames.length} pending institutions awaiting approval: ${pendingNames.join(', ')}. You can approve them directly from the Registered AKTU Institutions table.`
            : 'All registered institutions are currently approved and active.',
          suggestions: ['Platform summary', 'How many total students?', 'Check RLS security'],
        };
      }

      return {
        scope: 'super_admin',
        reply: `Platform Snapshot: ${instRes.rows.length} AKTU Lucknow institutions (${active} active, ${pending} pending approval), ${stuRes.rows[0].count} enrolled students, and ${facRes.rows[0].count} faculty members across the cloud.`,
        suggestions: ['Show pending approvals', 'Check RLS security', 'What AWS services are used?'],
      };
    }

    // Tenant-scoped live queries (Institution Admin, Faculty, Student)
    const [stuRes, facRes, deptRes, attRes] = await Promise.all([
      client.query('SELECT COUNT(*)::int AS count FROM students'),
      client.query('SELECT COUNT(*)::int AS count FROM faculty'),
      client.query('SELECT code, name FROM departments ORDER BY code ASC'),
      client.query(
        `SELECT st.enrollment_number, u.name,
                COUNT(ar.id)::int AS total,
                COUNT(ar.id) FILTER (WHERE ar.status IN ('present', 'late', 'excused'))::int AS present
         FROM students st
         JOIN users u ON u.id = st.user_id
         LEFT JOIN attendance_records ar ON ar.student_id = st.id
         GROUP BY st.id, st.enrollment_number, u.name`
      ),
    ]);

    if (role === 'student') {
      const myAtt = await client.query(
        `SELECT COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE ar.status IN ('present', 'late', 'excused'))::int AS present
         FROM attendance_records ar
         JOIN students st ON st.id = ar.student_id
         WHERE st.user_id = $1`,
        [user.id]
      );
      const myResults = await client.query(
        `SELECT sub.name AS subject_name, er.marks_obtained, er.max_marks, er.grade
         FROM exam_results er
         JOIN exams e ON e.id = er.exam_id
         JOIN students st ON st.id = er.student_id
         JOIN subjects sub ON sub.id = er.subject_id
         WHERE st.user_id = $1 AND e.is_published = TRUE`,
        [user.id]
      );
      const myFees = await client.query(
        `SELECT fs.title, sf.amount_due, sf.amount_paid, sf.status
         FROM student_fees sf
         JOIN students st ON st.id = sf.student_id
         JOIN fee_structures fs ON fs.id = sf.fee_structure_id
         WHERE st.user_id = $1`,
        [user.id]
      );

      const attRow = myAtt.rows[0];
      const pct = attRow.total > 0 ? ((attRow.present / attRow.total) * 100).toFixed(1) : '0.0';

      if (q.includes('mark') || q.includes('result') || q.includes('exam') || q.includes('grade')) {
        const summaryText = myResults.rows.length
          ? myResults.rows
              .map((r) => `${r.subject_name}: ${r.marks_obtained}/${r.max_marks} (${r.grade})`)
              .join(' · ')
          : 'No published exam results found yet.';
        return {
          scope: role,
          reply: `Your Published AKTU Exam Results: ${summaryText}`,
          suggestions: ['What is my attendance?', 'Check my fee status', 'Show assignments'],
        };
      }

      if (q.includes('fee') || q.includes('due') || q.includes('paid')) {
        const feeText = myFees.rows.length
          ? myFees.rows
              .map((f) => `${f.title}: Paid ₹${f.amount_paid}/₹${f.amount_due} (${f.status})`)
              .join(' · ')
          : 'No pending fee invoices found.';
        return {
          scope: role,
          reply: `Your Fee Status: ${feeText}`,
          suggestions: ['What is my attendance?', 'Show my exam results', 'How does 75% rule work?'],
        };
      }

      return {
        scope: role,
        reply: `Your current attendance is ${pct}% (${attRow.present}/${attRow.total} classes attended). ${
          Number(pct) >= 75
            ? 'You are well above the 75% AKTU examination eligibility requirement!'
            : 'Heads up: your attendance is currently under 75% — make sure to attend upcoming lectures.'
        }`,
        suggestions: ['Show my exam results', 'Check my fee status', 'How many branches in MGIMT?'],
      };
    }

    // Institution Admin or Faculty live queries
    const lowAtt = attRes.rows
      .filter((r) => r.total > 0 && (r.present / r.total) * 100 < 75)
      .map((r) => `${r.name} (${((r.present / r.total) * 100).toFixed(0)}%)`);

    if (q.includes('low') || q.includes('75') || q.includes('attendance') || q.includes('alert')) {
      return {
        scope: role,
        reply: lowAtt.length
          ? `Low-Attendance Alert (<75% AKTU threshold): ${lowAtt.join(', ')}. Recommend sending an announcement or counseling notice.`
          : 'Great news — all tracked students with recorded sessions are currently at or above 75% attendance!',
        suggestions: ['Branch-wise overview', 'Pending fee summary', 'Total students & faculty'],
      };
    }

    if (q.includes('fee') || q.includes('due') || q.includes('pending') || q.includes('payment')) {
      const feeRes = await client.query(
        `SELECT status, COUNT(*)::int AS count, COALESCE(SUM(amount_due - amount_paid), 0)::numeric(10,2) AS balance
         FROM student_fees GROUP BY status`
      );
      const summary = feeRes.rows.length
        ? feeRes.rows.map((r) => `${r.status}: ${r.count} (₹${r.balance} due)`).join(' · ')
        : 'No student fee records found.';
      return {
        scope: role,
        reply: `Institution Fee Ledger Summary: ${summary}`,
        suggestions: ['Low attendance alerts', 'Branch-wise overview', 'Total students & faculty'],
      };
    }

    if (q.includes('branch') || q.includes('department') || q.includes('course')) {
      const codes = deptRes.rows.map((d) => d.code).join(', ');
      return {
        scope: role,
        reply: `This campus has ${deptRes.rows.length} active departments (${codes}) serving ${stuRes.rows[0].count} enrolled students and ${facRes.rows[0].count} faculty members.`,
        suggestions: ['Low attendance alerts', 'Pending fee summary', 'Check RLS security'],
      };
    }

    return {
      scope: role,
      reply: `Campus Live Summary (RLS-Isolated): ${stuRes.rows[0].count} students, ${facRes.rows[0].count} faculty, ${deptRes.rows.length} departments (${deptRes.rows.slice(0, 6).map((d) => d.code).join(', ')}...), and ${lowAtt.length} low-attendance alerts (<75%).`,
      suggestions: ['Low attendance alerts', 'Pending fee summary', 'Branch-wise overview'],
    };
  });
}
