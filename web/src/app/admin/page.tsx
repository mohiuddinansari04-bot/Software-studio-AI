"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import styles from "./admin.module.css";

type Student = {
  id: string;
  name: string;
  email: string;
  initials: string;
  program: string;
  year: string;
  status: "Active" | "At risk" | "Completed";
  progress: number;
  attendance: number;
  enrolled: string;
  lastActive: string;
  phone: string;
  advisor: string;
  courses: string[];
};

const students: Student[] = [
  { id: "STU-2401", name: "Ava Patel", email: "ava.patel@example.edu", initials: "AP", program: "Computer Science", year: "Year 2", status: "Active", progress: 82, attendance: 96, enrolled: "Sep 04, 2025", lastActive: "Today, 9:42 AM", phone: "+1 (555) 010-2401", advisor: "Dr. Maya Chen", courses: ["Web Development", "Data Structures", "AI Foundations"] },
  { id: "STU-2402", name: "Noah Williams", email: "noah.williams@example.edu", initials: "NW", program: "Information Systems", year: "Year 3", status: "Active", progress: 74, attendance: 91, enrolled: "Aug 28, 2024", lastActive: "Today, 8:16 AM", phone: "+1 (555) 010-2402", advisor: "Prof. Ethan Brooks", courses: ["Database Design", "Product Management", "Cloud Computing"] },
  { id: "STU-2403", name: "Mia Johnson", email: "mia.johnson@example.edu", initials: "MJ", program: "Computer Science", year: "Year 1", status: "At risk", progress: 38, attendance: 68, enrolled: "Sep 02, 2025", lastActive: "3 days ago", phone: "+1 (555) 010-2403", advisor: "Dr. Maya Chen", courses: ["Programming I", "Discrete Mathematics", "Digital Skills"] },
  { id: "STU-2404", name: "Liam Garcia", email: "liam.garcia@example.edu", initials: "LG", program: "Data Analytics", year: "Year 2", status: "Active", progress: 91, attendance: 98, enrolled: "Sep 04, 2025", lastActive: "Yesterday, 4:30 PM", phone: "+1 (555) 010-2404", advisor: "Prof. Olivia Reed", courses: ["Applied Statistics", "Python for Data", "Data Visualization"] },
  { id: "STU-2405", name: "Sophia Kim", email: "sophia.kim@example.edu", initials: "SK", program: "Information Systems", year: "Year 4", status: "Completed", progress: 100, attendance: 94, enrolled: "Aug 30, 2022", lastActive: "Nov 29, 2025", phone: "+1 (555) 010-2405", advisor: "Prof. Ethan Brooks", courses: ["Systems Analysis", "UX Research", "IT Strategy"] },
  { id: "STU-2406", name: "Ethan Brown", email: "ethan.brown@example.edu", initials: "EB", program: "Computer Science", year: "Year 3", status: "Active", progress: 63, attendance: 87, enrolled: "Aug 28, 2024", lastActive: "Today, 7:55 AM", phone: "+1 (555) 010-2406", advisor: "Dr. Maya Chen", courses: ["Operating Systems", "Networks", "Software Engineering"] },
  { id: "STU-2407", name: "Isabella Davis", email: "isabella.davis@example.edu", initials: "ID", program: "Data Analytics", year: "Year 1", status: "At risk", progress: 45, attendance: 72, enrolled: "Sep 02, 2025", lastActive: "Yesterday, 11:10 AM", phone: "+1 (555) 010-2407", advisor: "Prof. Olivia Reed", courses: ["Applied Statistics", "Python for Data", "Digital Skills"] },
  { id: "STU-2408", name: "Oliver Martin", email: "oliver.martin@example.edu", initials: "OM", program: "Computer Science", year: "Year 4", status: "Active", progress: 88, attendance: 93, enrolled: "Aug 30, 2022", lastActive: "Today, 10:05 AM", phone: "+1 (555) 010-2408", advisor: "Dr. Maya Chen", courses: ["Capstone Project", "AI Foundations", "Cloud Computing"] },
];

type StatusFilter = "All students" | Student["status"];

export default function AdminPage() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All students");
  const [selectedId, setSelectedId] = useState(students[0].id);

  const filteredStudents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return students.filter((student) => {
      const matchesStatus = statusFilter === "All students" || student.status === statusFilter;
      const matchesQuery = !normalizedQuery || [
        student.name,
        student.email,
        student.id,
        student.program,
      ].some((value) => value.toLowerCase().includes(normalizedQuery));
      return matchesStatus && matchesQuery;
    });
  }, [query, statusFilter]);

  const selectedStudent = students.find((student) => student.id === selectedId) ?? students[0];
  const activeCount = students.filter((student) => student.status === "Active").length;
  const atRiskCount = students.filter((student) => student.status === "At risk").length;
  const averageProgress = Math.round(students.reduce((total, student) => total + student.progress, 0) / students.length);

  function exportStudents() {
    const columns: (Exclude<keyof Student, "initials" | "courses">)[] = ["id", "name", "email", "program", "year", "status", "progress", "attendance", "enrolled", "lastActive", "phone", "advisor"];
    const escapeCsv = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
    const rows = filteredStudents.map((student) => columns.map((column) => escapeCsv(student[column] as string | number)).join(","));
    const csv = [columns.join(","), ...rows].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "student-directory.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className={styles.shell}>
      <aside className={styles.sidebar}>
        <Link href="/" className={styles.brand}><span className={styles.brandMark}>S</span><span>Software Studio <b>AI</b></span></Link>
        <div className={styles.navLabel}>ADMINISTRATION</div>
        <a href="#overview" className={`${styles.navItem} ${styles.navActive}`}>▦ &nbsp; Overview</a>
        <a href="#students" className={styles.navItem}>♙ &nbsp; Students <span className={styles.navCount}>{students.length}</span></a>
        <a href="#activity" className={styles.navItem}>◷ &nbsp; Activity</a>
        <div className={styles.sideBottom}>
          <div className={styles.notice}><span>ⓘ</span><div><b>Demo dashboard</b><p>Student records shown here are sample data and are not connected to a live student system.</p></div></div>
          <Link className={styles.backLink} href="/">← &nbsp; Back to AI Builder</Link>
          <small>SOFTWARE STUDIO AI · V2.0</small>
        </div>
      </aside>

      <section className={styles.content}>
        <header className={styles.topbar}>
          <div><span className={styles.crumb}>ADMINISTRATION / OVERVIEW</span><h1>Student administration</h1><p className={styles.subhead}>A snapshot of your students, engagement and academic progress.</p></div>
          <div className={styles.adminProfile}><span>AD</span><div><b>Administrator</b><small>School admin</small></div></div>
        </header>

        <div className={styles.demoBanner}><span>DEMO DATA</span> This dashboard uses sample student records. Connect your student information system before using real student data.</div>

        <section className={styles.metrics} id="overview">
          <article className={styles.metric}><span className={styles.metricIcon}>♙</span><div><small>Total students</small><b>{students.length}</b><span className={styles.metricNote}>Across all programs</span></div></article>
          <article className={styles.metric}><span className={`${styles.metricIcon} ${styles.greenIcon}`}>✓</span><div><small>Active students</small><b>{activeCount}</b><span className={styles.metricNote}>Currently enrolled</span></div></article>
          <article className={styles.metric}><span className={`${styles.metricIcon} ${styles.amberIcon}`}>!</span><div><small>Need attention</small><b>{atRiskCount}</b><span className={styles.metricNote}>Attendance or progress low</span></div></article>
          <article className={styles.metric}><span className={`${styles.metricIcon} ${styles.purpleIcon}`}>↗</span><div><small>Average progress</small><b>{averageProgress}%</b><span className={styles.metricNote}>Across all students</span></div></article>
        </section>

        <section className={styles.directory} id="students">
          <div className={styles.sectionHeader}>
            <div><h2>Student directory</h2><p>Search, review and export student records.</p></div>
            <button type="button" className={styles.exportButton} onClick={exportStudents}>↓ &nbsp; Export CSV</button>
          </div>
          <div className={styles.controls}>
            <label className={styles.searchBox}><span>⌕</span><input aria-label="Search students" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, email, ID or program..." /></label>
            <label className={styles.filterLabel}><span className={styles.srOnly}>Filter students by status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}><option>All students</option><option>Active</option><option>At risk</option><option>Completed</option></select></label>
          </div>
          <div className={styles.tableWrap}>
            <table>
              <thead><tr><th>STUDENT</th><th>PROGRAM</th><th>STATUS</th><th>PROGRESS</th><th>ATTENDANCE</th><th>LAST ACTIVE</th><th><span className={styles.srOnly}>Select student</span></th></tr></thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id} className={selectedId === student.id ? styles.selectedRow : ""} onClick={() => setSelectedId(student.id)}>
                    <td><div className={styles.studentCell}><span className={styles.avatar}>{student.initials}</span><span><b>{student.name}</b><small>{student.email}</small></span></div></td>
                    <td><span className={styles.program}>{student.program}</span><small className={styles.year}>{student.year}</small></td>
                    <td><span className={`${styles.status} ${student.status === "Active" ? styles.statusActive : student.status === "At risk" ? styles.statusRisk : styles.statusComplete}`}>{student.status}</span></td>
                    <td><div className={styles.progressCell}><span>{student.progress}%</span><div className={styles.progressTrack}><i style={{ width: `${student.progress}%` }} /></div></div></td>
                    <td><span className={student.attendance < 75 ? styles.lowAttendance : ""}>{student.attendance}%</span></td>
                    <td className={styles.lastActive}>{student.lastActive}</td>
                    <td><button className={styles.viewButton} type="button" aria-label={`View ${student.name}`} onClick={(event) => { event.stopPropagation(); setSelectedId(student.id); }}>→</button></td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && <tr><td className={styles.noResults} colSpan={7}>No students match your search. Try another name, email, ID or status.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.lowerGrid}>
          <article className={styles.detailCard}>
            <div className={styles.detailHeader}><div><span className={styles.crumb}>STUDENT PROFILE</span><h2>Student details</h2></div><span className={styles.profileId}>{selectedStudent.id}</span></div>
            <div className={styles.profileSummary}><span className={`${styles.avatar} ${styles.largeAvatar}`}>{selectedStudent.initials}</span><div><h3>{selectedStudent.name}</h3><span>{selectedStudent.program} · {selectedStudent.year}</span></div></div>
            <div className={styles.detailRows}>
              <div><span>Email</span><b>{selectedStudent.email}</b></div>
              <div><span>Phone</span><b>{selectedStudent.phone}</b></div>
              <div><span>Academic advisor</span><b>{selectedStudent.advisor}</b></div>
              <div><span>Enrollment date</span><b>{selectedStudent.enrolled}</b></div>
              <div><span>Attendance</span><b className={selectedStudent.attendance < 75 ? styles.lowAttendance : ""}>{selectedStudent.attendance}%</b></div>
              <div><span>Course progress</span><b>{selectedStudent.progress}%</b></div>
            </div>
            <div className={styles.courses}><b>Enrolled courses</b><div>{selectedStudent.courses.map((course) => <span key={course}>{course}</span>)}</div></div>
          </article>

          <article className={styles.activityCard} id="activity">
            <div className={styles.activityHeading}><div><span className={styles.crumb}>ENGAGEMENT</span><h2>Recent activity</h2></div><span className={styles.liveTag}><i /> SAMPLE</span></div>
            <p className={styles.activityIntro}>Recent student activity across the learning platform.</p>
            <div className={styles.activityList}>
              <div className={styles.activityItem}><span className={styles.activityIcon}>✓</span><div><b>{students[0].name} completed a lesson</b><p>Web Development · HTML &amp; CSS</p><small>Today, 9:42 AM</small></div></div>
              <div className={styles.activityItem}><span className={styles.activityIcon}>▤</span><div><b>{students[1].name} submitted an assignment</b><p>Database Design · Project 2</p><small>Today, 8:16 AM</small></div></div>
              <div className={styles.activityItem}><span className={`${styles.activityIcon} ${styles.activityWarning}`}>!</span><div><b>{students[2].name} has missed a class</b><p>Programming I · Attendance follow-up suggested</p><small>Yesterday, 10:00 AM</small></div></div>
              <div className={styles.activityItem}><span className={styles.activityIcon}>✧</span><div><b>{students[3].name} reached a new milestone</b><p>Data Analytics · 90% course progress</p><small>Yesterday, 4:30 PM</small></div></div>
            </div>
          </article>
        </section>

        <footer className={styles.footer}>© 2026 Software Studio AI <span>Student data should only be accessed by authorized staff.</span></footer>
      </section>
    </main>
  );
}
