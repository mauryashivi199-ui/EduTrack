import { useEffect, useState } from 'react';

const DAYS = [
  { num: 1, label: 'Monday' },
  { num: 2, label: 'Tuesday' },
  { num: 3, label: 'Wednesday' },
  { num: 4, label: 'Thursday' },
  { num: 5, label: 'Friday' },
  { num: 6, label: 'Saturday' },
];

const PERIODS = [
  { key: '09:05', roman: 'I', time: '9:05 - 10:05' },
  { key: '10:05', roman: 'II', time: '10:05 - 11:05' },
  { key: '11:05', roman: 'III', time: '11:05 - 12:05' },
  { key: '12:05', roman: 'IV', time: '12:05 - 1:00' },
  { key: '13:00', roman: 'V', time: '01:00 - 02:00' },
];

export default function ClassTimetableMatrix({ entries = [], sections = [], defaultSectionId = '' }) {
  const [selectedSectionId, setSelectedSectionId] = useState(defaultSectionId);

  const availableSections = sections.length
    ? sections
    : Array.from(
        new Map(
          entries.map((e) => [
            e.section_id,
            {
              section_id: e.section_id,
              section_name: e.section_name,
              program_name: e.program_name,
              class_name: e.class_name,
            },
          ])
        ).values()
      );

  useEffect(() => {
    if (!selectedSectionId && availableSections[0]?.section_id) {
      setSelectedSectionId(availableSections[0].section_id);
    }
  }, [availableSections, selectedSectionId]);

  const activeSection = availableSections.find((s) => s.section_id === selectedSectionId);
  const filteredEntries = selectedSectionId
    ? entries.filter((e) => e.section_id === selectedSectionId)
    : entries;

  const uniqueSubjects = Array.from(
    new Map(
      filteredEntries.map((e) => [
        e.subject_code,
        {
          subject_name: e.subject_name,
          subject_code: e.subject_code,
          faculty_name: e.faculty_name,
          room_number: e.room_number,
          credits: e.credits,
        },
      ])
    ).values()
  );

  const findSlot = (dayNum, periodPrefix) =>
    filteredEntries.find(
      (e) => e.day_of_week === dayNum && String(e.start_time).slice(0, 5) === periodPrefix
    );

  return (
    <div className="timetable-sheet">
      <div className="timetable-sheet__top">
        <div className="timetable-sheet__heading">
          <h2>M.G. Institute of Management &amp; Technology, Banthara - Lucknow</h2>
          <p>
            <strong>
              {activeSection
                ? `${activeSection.program_name || ''} · ${activeSection.section_name}`
                : 'Class Time Table'}
            </strong>{' '}
            · ACADEMIC SESSION 2025-26 / 2026-27 · <span>W.E.F. : 15/07/2026</span>
          </p>
        </div>
        <div className="timetable-sheet__picker">
          <label htmlFor="tt-section-select">Select Course / Branch:</label>
          <select
            id="tt-section-select"
            value={selectedSectionId}
            onChange={(e) => setSelectedSectionId(e.target.value)}
          >
            {availableSections.map((sec) => (
              <option key={sec.section_id} value={sec.section_id}>
                {sec.program_name ? `${sec.program_name} — ` : ''}
                {sec.section_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table className="matrix-table">
          <thead>
            <tr>
              <th>Periods</th>
              {PERIODS.map((p) => (
                <th key={p.key}>
                  <div>{p.roman}</div>
                  <small>{p.time}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAYS.map((day) => (
              <tr key={day.num}>
                <td className="matrix-day">{day.label}</td>
                {PERIODS.map((p) => {
                  const slot = findSlot(day.num, p.key);
                  return (
                    <td key={p.key} className="matrix-cell">
                      {slot ? (
                        <>
                          <strong>{slot.subject_name}</strong>
                          <code>{slot.subject_code}</code>
                          <span>{slot.room_number}</span>
                        </>
                      ) : (
                        <span className="muted-text">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {uniqueSubjects.length > 0 && (
        <div className="table-wrap" style={{ marginTop: 18 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Sr. No.</th>
                <th>Name of Subject</th>
                <th>Subject Code</th>
                <th>Name of Faculty</th>
                <th>Room</th>
                <th>Credits</th>
              </tr>
            </thead>
            <tbody>
              {uniqueSubjects.map((s, idx) => (
                <tr key={s.subject_code}>
                  <td>{idx + 1}</td>
                  <td><strong>{s.subject_name}</strong></td>
                  <td><code>{s.subject_code}</code></td>
                  <td>{s.faculty_name}</td>
                  <td>{s.room_number || '-'}</td>
                  <td>{s.credits ?? 4}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="timetable-signatories">
        <span>(Head of Department)</span>
        <span>(Dean Academics)</span>
        <span>(Director Engineering)</span>
      </div>
    </div>
  );
}
