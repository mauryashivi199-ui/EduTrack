import { Printer, X } from 'lucide-react';
import InstitutionCrest from './InstitutionCrest.jsx';
import { getAvatarDataUrl } from '../utils/avatar.js';

export default function PersonIdCardModal({ person, roleLabel = 'STUDENT', institutionSlug = 'mgimt', onClose }) {
  if (!person) return null;

  const avatarSrc = getAvatarDataUrl(person.name, person.photo_url);
  const idCode = person.enrollment_number || person.employee_code || 'MGIMT-ID';

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="id-card-modal" onClick={(e) => e.stopPropagation()}>
        <div className="id-card__top-bar">
          <div className="id-card__college">
            <InstitutionCrest slug={institutionSlug} name="MGIMT" size={44} />
            <div>
              <strong>M.G. Institute of Management &amp; Technology</strong>
              <span>Banthara - Lucknow · AKTU Code: 649 · BTE Code: 2288</span>
            </div>
          </div>
          <button type="button" className="edubot-close" onClick={onClose} aria-label="Close ID Card">
            <X size={16} />
          </button>
        </div>

        <div className="id-card__body">
          <div className="id-card__photo-col">
            <img src={avatarSrc} alt={person.name} className="id-card__photo" />
            <span className="id-card__role-tag">{roleLabel}</span>
          </div>

          <div className="id-card__details">
            <h2>{person.name}</h2>
            <p className="id-card__code">{idCode}</p>

            <dl className="id-card__grid">
              <div>
                <dt>Course / Program</dt>
                <dd>{person.program_name || 'B.Tech'}</dd>
              </div>
              <div>
                <dt>Department / Branch</dt>
                <dd>{person.department_name || person.designation || 'Academic'}</dd>
              </div>
              <div>
                <dt>Official Email</dt>
                <dd>{person.email}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <span className={`pill pill--${person.status || 'active'}`}>
                    {person.status || 'active'}
                  </span>
                </dd>
              </div>
              {person.admission_date && (
                <div>
                  <dt>Admission / Batch</dt>
                  <dd>
                    {new Date(person.admission_date).toLocaleDateString()}
                    {person.expected_passout_year ? ` (Passout ${person.expected_passout_year})` : ''}
                  </dd>
                </div>
              )}
              {person.designation && (
                <div>
                  <dt>Designation</dt>
                  <dd>{person.designation}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        <div className="id-card__footer">
          <span>Verified Digital Campus ID · PostgreSQL RLS Protected</span>
          <div className="actions-cell">
            <button type="button" className="btn btn--sm btn--secondary" onClick={() => window.print()}>
              <Printer size={13} /> Print ID Card
            </button>
            <button type="button" className="btn btn--sm btn--primary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
