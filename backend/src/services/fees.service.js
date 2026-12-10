import { withTenantTransaction } from '../config/db.js';
import { AppError } from '../utils/errors.js';

export async function listFeeStructures({ tenantId, role }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `SELECT fs.id, fs.title, fs.amount, fs.due_date,
              c.name AS course_name, s.name AS session_name
       FROM fee_structures fs
       JOIN courses c ON c.id = fs.course_id
       JOIN academic_sessions s ON s.id = fs.academic_session_id
       ORDER BY fs.due_date ASC NULLS LAST`
    );
    return res.rows;
  });
}

export async function createFeeStructure({ tenantId, role, courseId, academicSessionId, title, amount, dueDate }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const res = await client.query(
      `INSERT INTO fee_structures (institution_id, course_id, academic_session_id, title, amount, due_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, institution_id, course_id, academic_session_id, title, amount, due_date`,
      [tenantId, courseId, academicSessionId, title, amount, dueDate || null]
    );
    return res.rows[0];
  });
}

export async function listStudentFees({ tenantId, role, userId }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const params = [];
    let filter = '';
    if (role === 'student') {
      params.push(userId);
      filter = 'WHERE st.user_id = $1';
    }

    const res = await client.query(
      `SELECT sf.id, sf.student_id, st.enrollment_number, u.name AS student_name,
              fs.title AS fee_title, sf.amount_due, sf.amount_paid, sf.status
       FROM student_fees sf
       JOIN students st ON st.id = sf.student_id
       JOIN users u ON u.id = st.user_id
       JOIN fee_structures fs ON fs.id = sf.fee_structure_id
       ${filter}
       ORDER BY sf.status ASC, u.name ASC`,
      params
    );
    return res.rows;
  });
}

export async function recordFeePayment({
  tenantId,
  role,
  actorUserId,
  studentFeeId,
  amount,
  paymentMethod,
  transactionRef = null,
  ipAddress = null,
}) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const sfRes = await client.query(
      'SELECT id, amount_due, amount_paid FROM student_fees WHERE id = $1',
      [studentFeeId]
    );
    if (sfRes.rowCount === 0) {
      throw new AppError(404, 'Student fee record not found');
    }

    const fee = sfRes.rows[0];
    const nextPaid = Number(fee.amount_paid) + Number(amount);
    const nextStatus = nextPaid >= Number(fee.amount_due) ? 'paid' : 'partial';

    const paymentRes = await client.query(
      `INSERT INTO payments (institution_id, student_fee_id, amount, payment_method, transaction_ref)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, student_fee_id, amount, payment_method, transaction_ref, paid_at`,
      [tenantId, studentFeeId, amount, paymentMethod, transactionRef]
    );

    await client.query(
      'UPDATE student_fees SET amount_paid = $1, status = $2 WHERE id = $3',
      [nextPaid, nextStatus, studentFeeId]
    );

    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, resource_id, metadata, ip_address)
       VALUES ($1, $2, 'fee.payment_recorded', 'payment', $3, $4, $5)`,
      [tenantId, actorUserId, paymentRes.rows[0].id, { amount, nextStatus }, ipAddress]
    );

    return { payment: paymentRes.rows[0], status: nextStatus, amountPaid: nextPaid };
  });
}

export async function assignFeeToStudent({ tenantId, role, studentId, feeStructureId }) {
  return withTenantTransaction({ institutionId: tenantId, role }, async (client) => {
    const fsRes = await client.query('SELECT id, amount FROM fee_structures WHERE id = $1', [
      feeStructureId,
    ]);
    if (fsRes.rowCount === 0) {
      throw new AppError(404, 'Fee structure not found');
    }

    const ins = await client.query(
      `INSERT INTO student_fees (institution_id, student_id, fee_structure_id, amount_due, amount_paid, status)
       VALUES ($1, $2, $3, $4, 0, 'pending')
       RETURNING id, student_id, fee_structure_id, amount_due, amount_paid, status`,
      [tenantId, studentId, feeStructureId, fsRes.rows[0].amount]
    );
    return ins.rows[0];
  });
}
