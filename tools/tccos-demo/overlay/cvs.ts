// The sample CVs the demo can "read", and how each one looks as a page.
// Reading is simulated: the answers are written here. No file and no AI service is involved.

export type Cv = {
  file: string; firstName: string; lastName: string; gender: 'Male' | 'Female'; email: string; phone: string; role: string; salary: string;
  bio: string; skills: string; languages: string;
  experience: { jobTitle: string; companyName: string; startDate: string; endDate: string; description: string }[];
  education: { degree: string; institution: string; yearCompleted: string }[];
};

export const CVS: Cv[] = [
  {
    file: 'Maya-Senanayake-CV.pdf', firstName: 'Maya', lastName: 'Senanayake', gender: 'Female', email: 'maya@example.com', phone: '+94 00 333 0101', role: 'Senior Support Agent', salary: '115000',
    bio: 'Customer support specialist with five years on UK retail accounts. Trained eleven new starters and kept a 94% satisfaction score for two years running.',
    skills: 'Complaint handling, Coaching, Help desk tools, Call quality, Excel',
    languages: 'English, Sinhala, Tamil',
    experience: [
      { jobTitle: 'Senior Support Agent', companyName: 'Harbourline Contact Centre', startDate: 'Mar 2023', endDate: 'Present', description: '- Handles escalated calls for a UK homeware store\n- Trained eleven new agents\n- Kept satisfaction at 94% for two years' },
      { jobTitle: 'Support Agent', companyName: 'Brightwell Services', startDate: 'Jan 2021', endDate: 'Feb 2023', description: '- Answered 60 calls a day\n- Wrote the returns guide the team still uses' },
    ],
    education: [{ degree: 'Diploma in Business English', institution: 'Sample Language Institute', yearCompleted: '2020' }],
  },
  {
    file: 'Dev-Ranasinghe-CV.docx', firstName: 'Dev', lastName: 'Ranasinghe', gender: 'Male', email: 'dev@example.com', phone: '+94 00 333 0102', role: 'Support Agent', salary: '85000',
    bio: 'Live chat agent used to three conversations at a time. Looking for a night shift role on a telecom account.',
    skills: 'Live chat, Typing 72 wpm, Billing queries, Night shifts',
    languages: 'English, Sinhala',
    experience: [
      { jobTitle: 'Live Chat Agent', companyName: 'Palmgrove Online', startDate: 'Jun 2024', endDate: 'Present', description: '- Runs three chats at a time\n- Solves four in five without passing them on' },
      { jobTitle: 'Shop Assistant', companyName: 'Corner Electricals', startDate: 'Jan 2023', endDate: 'May 2024', description: '- Sold and set up phones\n- Dealt with returns and repairs' },
    ],
    education: [{ degree: 'GCE Advanced Level, Commerce', institution: 'Sample College', yearCompleted: '2022' }],
  },
  {
    file: 'Ayesha-Nazeer-CV.pdf', firstName: 'Ayesha', lastName: 'Nazeer', gender: 'Female', email: 'ayesha@example.com', phone: '+94 00 333 0103', role: 'Team Leader', salary: '170000',
    bio: 'Team leader with a billing background. Ran a team of fourteen and cut repeat calls by a fifth.',
    skills: 'Team leadership, Rota planning, Billing, Reporting, Coaching',
    languages: 'English, Tamil, Sinhala',
    experience: [
      { jobTitle: 'Team Leader', companyName: 'Eastgate Support', startDate: 'Aug 2022', endDate: 'Present', description: '- Leads fourteen agents on an energy account\n- Cut repeat calls by 20%\n- Plans the weekly rota' },
      { jobTitle: 'Billing Agent', companyName: 'Eastgate Support', startDate: 'Feb 2019', endDate: 'Jul 2022', description: '- Corrected bills and refunds\n- Promoted to team leader after three years' },
    ],
    education: [{ degree: 'BSc Management', institution: 'Sample University', yearCompleted: '2018' }],
  },
];

// The film holds the reader open while it shows the page being read.
export const gate: { cv: Promise<void> | null } = { cv: null };

export const profileOf = (cv: Cv, id: number) => ({
  id, professionalBio: cv.bio, coreSkills: cv.skills, languages: cv.languages,
  experience: cv.experience.map((e) => ({ ...e })), education: cv.education.map((e) => ({ ...e })),
});

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// The page itself. `data-cv` marks the parts the reader picks out.
export const cvPage = (cv: Cv) => `
  <header><h1 data-cv="name">${esc(`${cv.firstName} ${cv.lastName}`)}</h1><p><span data-cv="email">${cv.email}</span><span data-cv="phone">${cv.phone}</span></p></header>
  <p data-cv="bio">${esc(cv.bio)}</p>
  <h2>Experience</h2>
  ${cv.experience.map((e) => `<section data-cv="job"><h3>${esc(e.jobTitle)}</h3><p>${esc(e.companyName)}, ${e.startDate} to ${e.endDate}</p><ul>${e.description.split('\n').map((l) => `<li>${esc(l.replace(/^- /, ''))}</li>`).join('')}</ul></section>`).join('')}
  <h2>Education</h2>
  ${cv.education.map((e) => `<section><h3>${esc(e.degree)}</h3><p>${esc(e.institution)}, ${e.yearCompleted}</p></section>`).join('')}
  <h2>Skills</h2><p data-cv="skills">${esc(cv.skills)}</p>
  <h2>Languages</h2><p>${esc(cv.languages)}</p>`;

// The same page as a document, for the "View CV" window.
const links = new Map<string, string>();
export function cvLink(file: string) {
  const cv = CVS.find((c) => c.file === file) ?? CVS[0];
  if (!links.has(cv.file)) {
    const page = `<!doctype html><meta charset="utf-8"><title>${cv.firstName} ${cv.lastName}, sample CV</title><style>body{margin:0;background:#e2e8f0;font:15px/1.55 Georgia,serif;color:#1e293b}main{max-width:640px;margin:32px auto;background:#fff;padding:56px;box-shadow:0 10px 30px rgb(15 23 42/.15)}h1{font-size:32px;margin:0}h2{font-size:13px;margin:28px 0 8px;border-bottom:1px solid #cbd5e1;padding-bottom:4px}h3{font-size:16px;margin:12px 0 0}p{margin:4px 0}ul{margin:6px 0;padding-left:18px}header span{margin-right:18px;color:#475569}</style><main>${cvPage(cv)}</main>`;
    links.set(cv.file, URL.createObjectURL(new Blob([page], { type: 'text/html' })));
  }
  return links.get(cv.file)!;
}
