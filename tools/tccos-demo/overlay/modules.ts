// Sample data and answers for recruitment, leavers, finance, performance, IT, equipment, purchasing,
// staff cards, CVs and the admin screens. server.ts holds the rest.
import { DateTime } from 'luxon';
import { CVS, gate, profileOf } from './cvs';
import { today, type Employee } from './data';

type Any = any;
type Ctx = { p: string[]; q: URLSearchParams; body: Any };
type Kit = {
  route: (method: string, path: string, handler: (ctx: Ctx) => Any) => void;
  db: () => Any;
  find: (id: Any) => Employee;
  name: (e: Employee) => Any;
  payslip: (e: Employee, cycle: Any) => Any;
  cycleOf: (id: number) => Any;
  seeded: (n: number) => number;
  me: number;
};

const ago = (days: number, hours = 0) => DateTime.now().minus({ days, hours }).toISO()!;
const later = (ms: number, value: () => Any) => new Promise<Any>((done) => { setTimeout(() => done(value()), ms); });
const off = (message: string) => () => { throw new Error(message); };

// ---------------------------------------------------------------- Performance measures

const METRICS = [
  [1, 21, 'Calls Handled', 'calls', 46], [2, 21, 'Issues Solved', 'issues', 34], [3, 21, 'Callbacks Made', 'calls', 9],
  [4, 22, 'Chats Handled', 'chats', 58], [5, 22, 'Chats Solved', 'chats', 45],
  [6, 31, 'Calls Handled', 'calls', 41], [7, 31, 'Issues Solved', 'issues', 29], [8, 31, 'Plans Renewed', 'plans', 6],
  [9, 32, 'Cases Closed', 'cases', 37],
  [10, 41, 'Bills Corrected', 'bills', 28], [11, 41, 'Calls Handled', 'calls', 39],
  [12, 42, 'Outages Logged', 'reports', 22],
  [13, 12, 'Staff Queries Answered', 'queries', 14], [14, 12, 'Files Checked', 'files', 19],
].map(([id, departmentId, name, unit, usual]) => ({ id, departmentId, name, unit, usual, isHigherBetter: true })) as Any[];

// ---------------------------------------------------------------- Starting data

export function moduleData(employees: Employee[], kit: Pick<Kit, 'name' | 'seeded' | 'me'>) {
  const { name, seeded, me } = kit;
  const person = (id: number) => name(employees[id - 1]);

  const candidate = (id: number, firstName: string, lastName: string, gender: string, appliedRole: string, status: string, days: number, more: Any = {}) => ({
    id, firstName, lastName, fullName: `${firstName} ${lastName}`, gender, appliedRole, status, appliedOn: ago(days), nicNumber: `SAMPLE-C${id}`,
    emailAddress: `${firstName.toLowerCase()}@example.com`, contactNumber: `+94 00 333 0${id}`, profilePicture: null, cvPath: null, kioskToken: null, expectedSalary: null,
    professionalProfile: null, phoneScreenNotes: null, hrInterviewNotes: null, ceoNotes: null, historicalLedger: null, hiredEmployeeId: null, ...more,
  });
  const simple = (bio: string, jobTitle: string, skills: string) => ({
    professionalBio: bio, coreSkills: skills, languages: 'English, Sinhala',
    experience: [{ jobTitle, companyName: 'Lakeside Services', startDate: 'Apr 2022', endDate: 'Present', description: '- Two years on the same account\n- Covers weekends when asked' }],
    education: [{ degree: 'GCE Advanced Level', institution: 'Sample College', yearCompleted: '2021' }],
  });
  const candidates = [
    candidate(201, 'Kavindi', 'Jayawardena', 'Female', 'Support Agent', 'APPLIED', 1),
    candidate(202, 'Rizwan', 'Hameed', 'Male', 'Support Agent', 'APPLIED', 2),
    candidate(203, 'Oshadi', 'Karunaratne', 'Female', 'Senior Support Agent', 'PHONE_SCREEN', 4),
    candidate(204, 'Tharindu', 'Herath', 'Male', 'Support Agent', 'HR_INTERVIEW', 6, { phoneScreenNotes: 'Clear speaker. Happy with night shifts. Two weeks’ notice.' }),
    candidate(205, 'Nimasha', 'Fonseka', 'Female', 'Support Agent', 'KIOSK_DATA', 8, { kioskToken: 'lobby-205', phoneScreenNotes: 'Good phone manner.', hrInterviewNotes: 'Asked sensible questions. Ready for the final interview.' }),
    candidate(206, 'Suresh', 'Pathmanathan', 'Male', 'Team Leader', 'CEO_INTERVIEW', 11, {
      expectedSalary: '160000', phoneScreenNotes: 'Leads nine people today.', hrInterviewNotes: 'Strong on planning. Wants daytime work.',
      professionalProfile: { id: 206, ...simple('Team leader on an energy account, looking for a bigger team.', 'Team Leader', 'Rota planning, Coaching, Billing') },
    }),
    candidate(207, 'Hiruni', 'Samarasinghe', 'Female', 'Senior Support Agent', 'OFFERED', 14, {
      expectedSalary: '110000', phoneScreenNotes: 'Very clear English.', hrInterviewNotes: 'Coached two new starters in her last job.', ceoNotes: 'Offer approved.',
      professionalProfile: { id: 207, ...simple('Support agent with a calm way of handling complaints.', 'Support Agent', 'Complaints, Coaching, Live chat') },
    }),
    candidate(208, 'Ashan', 'Madushanka', 'Male', 'Support Agent', 'REJECTED', 20, { phoneScreenNotes: 'Cannot work evenings.' }),
    candidate(209, 'Sanduni', 'Alwis', 'Female', 'Support Agent', 'HIRED', 260, { hiredEmployeeId: 17 }),
  ];

  // Forty-two days of results, filled in each working day and checked by the team leader.
  const kpi: Any[] = [];
  METRICS.forEach((m) => employees.filter((e) => e.assignments[0].departmentId === m.departmentId && (m.departmentId === 12 || e.assignments[0].designation.level <= 2)).forEach((e) => {
    for (let d = 1; d <= 42; d += 1) {
      const date = today().minus({ days: d });
      if (date.weekday === (e.id % 7) + 1 || date.weekday === ((e.id + 1) % 7) + 1) continue;
      const skill = 0.86 + seeded(e.id * 3.1) * 0.2 + (e.assignments[0].designation.level === 2 ? 0.16 : 0);
      const season = 1 + 0.16 * Math.sin((42 - d) / 5.2 + (m.id % 2) * 0.5) + (42 - d) * 0.003;
      const noise = 0.92 + seeded(e.id * 17 + m.id * 5 + d) * 0.16;
      kpi.push({ id: kpi.length + 1, employeeId: e.id, metricId: m.id, date: date.toISODate(), value: Math.max(1, Math.round(m.usual * skill * season * noise)), status: d === 1 && [9, 10, 13].includes(e.id) ? 'PENDING' : 'APPROVED' });
    }
  }));

  const act = (id: number, actorId: number, content: string, createdAt: string, actionType = 'COMMENT') => ({ id, actorId, actor: { ...person(actorId), role: 'Staff' }, content, createdAt, actionType });
  const ticket = (id: number, requesterId: number, subject: string, description: string, category: string, priority: string, status: string, hours: number, more: Any = {}) => {
    const e = employees[requesterId - 1];
    const job = e.assignments[0];
    return {
      id, ticketNumber: `TKT-${1000 + id}`, requesterId, requester: name(e), subject, description, category, priority, status, createdAt: ago(0, hours),
      clientId: job.clientId, client: job.client, department: job.department, assigneeId: null, assignee: null, firstRespondedAt: null, resolvedAt: null,
      assetTag: null, deviceModel: null, faultReason: null, resolutionNotes: null, partsReplaced: null, activities: [act(id * 10, requesterId, 'Ticket created.', ago(0, hours))], ...more,
    };
  };
  const solved = (hours: number, took: number, by: number, notes: string, more: Any = {}) => ({
    assigneeId: by, assignee: person(by), firstRespondedAt: ago(0, hours - 0.6), resolvedAt: ago(0, hours - took), resolutionNotes: notes, ...more,
  });
  const tickets = [
    ticket(41, 9, 'Headset cuts out on long calls', 'The left side goes quiet after about twenty minutes. Swapping the cable did not help.', 'HARDWARE', 'HIGH', 'OPEN', 2),
    ticket(40, 13, 'Cannot open the chat tool', 'It says my session has ended as soon as I sign in.', 'SOFTWARE', 'CRITICAL', 'IN_PROGRESS', 5, {
      assigneeId: me, assignee: person(me), firstRespondedAt: ago(0, 4.5), activities: [act(402, me, 'Reset your session. Can you try again after lunch?', ago(0, 4)), act(400, 13, 'Ticket created.', ago(0, 5))].reverse(),
    }),
    ticket(39, me, 'New starter needs an account', 'One person joins the payroll team on Monday.', 'ACCESS', 'MEDIUM', 'OPEN', 22),
    ticket(38, 20, 'Monitor has a line down the middle', 'It is still usable, but hard on the eyes.', 'HARDWARE', 'LOW', 'WAITING_ON_USER', 30, { assigneeId: me, assignee: person(me), firstRespondedAt: ago(0, 28) }),
    ticket(37, 16, 'Laptop battery lasts ten minutes', 'It has to stay plugged in all night.', 'HARDWARE', 'MEDIUM', 'RESOLVED', 54, solved(54, 7, me, 'Battery replaced and tested for two hours.', { assetTag: 'AST-1004', deviceModel: 'Sample Laptop 14', faultReason: 'Worn battery', partsReplaced: 'Battery' })),
    ticket(36, 23, 'Printer on floor two is offline', 'Nobody can print payslips.', 'NETWORK', 'HIGH', 'CLOSED', 76, solved(76, 3, me, 'Printer given a fixed address.')),
    ticket(35, 11, 'Keyboard keys stick', 'The E and R keys.', 'HARDWARE', 'LOW', 'CLOSED', 99, solved(99, 11, me, 'Keyboard swapped from stock.', { assetTag: 'AST-1012', deviceModel: 'Sample Keyboard', faultReason: 'Spilled drink', partsReplaced: 'Keyboard' })),
  ];

  const types = [
    { id: 1, name: 'Laptop', category: 'IT', trackingMode: 'SERIALIZED' }, { id: 2, name: 'Headset', category: 'IT', trackingMode: 'SERIALIZED' },
    { id: 3, name: 'Monitor', category: 'IT', trackingMode: 'SERIALIZED' }, { id: 4, name: 'Office Chair', category: 'FURNITURE', trackingMode: 'SERIALIZED' },
    { id: 5, name: 'Ear Cushions', category: 'IT', trackingMode: 'BULK' }, { id: 6, name: 'A4 Paper', category: 'STATIONERY', trackingMode: 'BULK' }, { id: 7, name: 'Lanyards', category: 'STATIONERY', trackingMode: 'BULK' },
  ];
  const models = [[1, 1, 'Sample', 'Laptop 14'], [2, 1, 'Sample', 'Laptop 15 Pro'], [3, 2, 'Sample', 'Headset Duo'], [4, 3, 'Sample', 'Monitor 24'], [5, 4, 'Sample', 'Task Chair']]
    .map(([id, itemTypeId, manufacturer, label]) => ({ id, itemTypeId, manufacturer, name: label, itemType: types.find((t) => t.id === itemTypeId) }));
  const stock: [number, number, string, number | null, number][] = [
    [1, 285000, 'ISSUED', 4, 14], [1, 285000, 'ISSUED', 5, 14], [2, 410000, 'ISSUED', 1, 9], [1, 285000, 'ISSUED', 16, 26], [1, 285000, 'AVAILABLE', null, 5],
    [1, 285000, 'IN_REPAIR', null, 20], [3, 24500, 'ISSUED', 9, 11], [3, 24500, 'ISSUED', 10, 11], [3, 24500, 'ISSUED', 13, 8], [3, 24500, 'AVAILABLE', null, 2],
    [3, 24500, 'IN_QUARANTINE', null, 0], [4, 62000, 'ISSUED', 11, 18], [4, 62000, 'ISSUED', 20, 30], [4, 62000, 'AVAILABLE', null, 7], [5, 38000, 'ISSUED', 23, 22], [5, 38000, 'DISCARDED', null, 48],
  ];
  const items = stock.map(([modelId, price, status, holder, months], i) => {
    const itemModel = models.find((m) => m.id === modelId)!;
    const bought = today().minus({ months, days: (i * 5) % 20 });
    const e = holder ? person(holder) : null;
    return {
      id: i + 1, barcode: `AST-${1001 + i}`, serialNumber: `SAMPLE-${7100 + i * 13}`, status, purchaseValue: price, purchaseDate: bought.toISO(), lifespanMonths: 48, warrantyDurationMonths: 24,
      warrantyStartDate: bought.toISO(), returnWindowEndDate: today().plus({ days: 6 }).toISO(), notes: null as string | null, discardReason: status === 'DISCARDED' ? 'Broken gas lift' : null,
      itemTypeId: itemModel.itemTypeId, itemType: itemModel.itemType, itemModelId: modelId, itemModel, currentEmployee: e,
      computerSpecs: modelId === 1 || modelId === 2 ? { cpu: modelId === 2 ? '8 core' : '6 core', ram: '16 GB', ssd: '512 GB', displayPorts: '1 HDMI, 2 USB-C' } : null, gatePass: null as Any,
      sourceGrnItem: i === 10 ? { grn: { grnNumber: 'GRN-3009', po: { quote: { vendor: { name: 'Bluepoint Audio' } } } } } : null,
      assignments: e ? [{ id: i + 1, employee: e, location: 'OFFICE', assignedDate: bought.plus({ days: 4 }).toISO(), returnedDate: null, conditionOnAssignment: 'New', conditionPctOnReturn: null, conditionOnReturn: null }] : [] as Any[],
      repairLogs: i === 3 || i === 5 ? [{ id: i + 1, repairDate: today().minus({ days: 18 + i }).toISO(), repairVendor: 'Sample Repairs', repairDetails: i === 3 ? 'New battery' : 'Keyboard and hinge', repairCost: i === 3 ? 18500 : 32000 }] : [] as Any[],
      damageRecords: i === 6 ? [{ id: 1, damageDate: today().minus({ days: 40 }).toISO(), description: 'Cable pulled out of the plug', actionTaken: 'COMPANY_REPAIR', costOfAction: 3500, employeePaidAmount: 0 }] : [] as Any[],
    };
  });
  const consumables = [[1, 5, 14, 40, 'pairs'], [2, 6, 62, 20, 'packs'], [3, 7, 118, 50, 'pieces']].map(([id, typeId, quantityInStock, reorderLevel, unitOfMeasure]) => ({
    id, itemTypeId: typeId, itemType: types.find((t) => t.id === typeId), quantityInStock, reorderLevel, unitOfMeasure,
    logs: [{ id: Number(id) * 10, actionType: 'DISPENSED', quantityChanged: -6, employee: person(9 + Number(id)), notes: 'Weekly hand-out', createdAt: ago(2, 3) }, { id: Number(id) * 10 + 1, actionType: 'RESTOCKED', quantityChanged: 50, employee: null, notes: null, createdAt: ago(16) }],
  }));

  const suppliers = [['Northline Computers', 'Sales desk', 1], ['Officeworks Lanka', 'Accounts', 2], ['Bluepoint Audio', 'Trade counter', 3]]
    .map(([label, contactPerson, id]) => ({ id, name: label, contactPerson, email: 'sales@example.com', phoneNumber: `+94 00 444 000${id}`, address: 'Sample Road, Colombo' }));
  const type = (id: number) => types.find((t) => t.id === id);
  const quote = (id: number, vendorId: number, unitPrice: number, rfqItem: Any, status = 'PENDING') => ({ id, vendorId, vendor: suppliers[vendorId - 1], status, items: [{ id, unitPrice, rfqItem, rfqItemId: rfqItem.id }] });
  const wanted = { id: 1, itemTypeId: 2, itemType: type(2), quantity: 3, specs: 'Two ears, noise cancelling, USB' };
  const chairs = { id: 2, itemTypeId: 4, itemType: type(4), quantity: 2, specs: 'Adjustable arms' };
  const rfqs = [
    { id: 1, requestId: 'RFQ-1042', status: 'OPEN', createdAt: ago(2), items: [wanted], quotations: [quote(1, 1, 27900, wanted), quote(2, 3, 24500, wanted), quote(3, 2, 26200, wanted)] },
    { id: 2, requestId: 'RFQ-1038', status: 'COMPLETED', createdAt: ago(19), items: [chairs], quotations: [quote(4, 2, 38000, chairs, 'APPROVED'), quote(5, 1, 41500, chairs, 'REJECTED')] },
  ] as Any[];
  const order = (id: number, poNumber: string, rfq: Any, q: Any, status: string, days: number) => ({ id, poNumber, status, issueDate: ago(days), totalAmount: q.items[0].unitPrice * rfq.items[0].quantity, quoteId: q.id, quote: { ...q, rfq }, items: [{ id, quoteItemId: q.items[0].id, quoteItem: q.items[0] }] });

  const groups = [
    ['Super Administrator', 'Everything.', '.*'], ['HR Director', 'People, hiring, leavers and documents.', '^(employee|disciplinary|offboarding|recruitment|leave|vault|self)'],
    ['Payroll Manager', 'Pay, tax and payslips.', '^(payroll|compensation|employee\\.view|self)'], ['Shift Supervisor', 'Rotas, attendance and leave for one team.', '^(shift|attendance|leave|employee\\.view|kpi\\.view|self)'],
    ['Transport Dispatcher', 'Vans, drivers and daily trips.', '^(transport|self)'], ['Purchasing Officer', 'Equipment, stock and suppliers.', '^(inventory|procurement|self)'],
    ['IT Administrator', 'Tickets and equipment.', '^(it|inventory|self)'], ['Standard Staff', 'Their own leave, payslips, transport and tickets.', '^self'],
  ].map(([label, description, pattern], i) => ({ id: i + 1, name: label, description, permissions: PERMISSIONS.filter((p) => new RegExp(pattern).test(p.id)) }));
  const groupOf = (e: Employee) => (e.id === me || e.employeeTier === 'EXECUTIVE' ? 1 : e.id === 23 ? 3 : e.id === 24 ? 5 : e.assignments[0].designation.level >= 3 ? 4 : 8);
  const users = employees.slice(0, 23).map((e) => {
    const g = groups[groupOf(e) - 1];
    return { id: e.id, email: e.emailAddress, role: g.name, isActive: e.id !== 18, createdAt: ago(200), groupId: g.id, group: { name: g.name }, employee: { ...person(e.id), employeeTier: e.employeeTier } };
  });
  const audit = [
    [0.4, 4, 'APPROVE', 'LeaveRequest', 'Approved casual leave'], [1.1, 23, 'UPDATE', 'SalaryPackage', 'Changed one attendance bonus'], [3, 4, 'UPDATE', 'SecurityGroup', 'Added kpi.view to Shift Supervisor'],
    [5.5, 24, 'CREATE', 'TransportTrip', 'Planned three morning trips'], [7, 4, 'LOGIN', 'User', 'Signed in'], [26, 23, 'PUBLISH', 'PayrollCycle', 'Published last month’s payslips'], [29, 1, 'APPROVE', 'ProcurementPo', 'Approved two office chairs'],
  ].map(([hours, id, action, targetTable, details], i) => ({ id: i + 1, timestamp: ago(0, Number(hours)), actorEmail: employees[Number(id) - 1].emailAddress, actorRole: groups[groupOf(employees[Number(id) - 1]) - 1].name, action, targetTable, targetId: String(40 + i), details }));

  // Two notes on file, so the records show how they read.
  employees[13].disciplinary.push({ id: 71, actionType: 'VERBAL', category: 'ATTENDANCE', description: 'Late three times in one week. Agreed to take the earlier van from now on.', incidentDate: today().minus({ days: 34 }).toISODate() });
  employees[21].disciplinary.push({ id: 72, actionType: 'WRITTEN', category: 'PERFORMANCE', description: 'Missed two call reviews in a row. Review booked for next month.', incidentDate: today().minus({ days: 12 }).toISODate() });

  return {
    candidates, kpi, tickets, types, models, items, consumables, suppliers, rfqs, orders: [order(1, 'PO-2038', rfqs[1], rfqs[1].quotations[0], 'COMPLETED', 17)], order, groups, users, audit,
    offboarding: [{ employeeId: 18, resignationDate: today().minus({ days: 12 }).toISODate(), lastWorkingDate: today().plus({ days: 18 }).toISODate(), reason: 'Higher Studies', status: 'SERVING_NOTICE', assetsCleared: false }] as Any[],
    cvs: new Map<number, Any>([[9, profileOf(CVS[0], 9)], [me, { id: me, ...simple('HR manager who looks after hiring, leave and payroll for twenty-four people.', 'HR Manager', 'Hiring, Payroll, Staff welfare') }]]),
    card: {
      id: 1, primaryColor: '#0f172a', secondaryColor: '#ffffff', accentColor: '#0ea5e9', nameColor: '#0f172a', titleColor: '#0ea5e9', bodyColor: '#0f172a', footerColor: '#0f172a', headerTextColor: '#ffffff',
      logoPath: null, frontLogoSize: 40, frontLogoMask: false, frontLogoColor: '#ffffff', backLogoSize: 40, backLogoMask: false, backLogoColor: '#0f172a', showEpf: true, showNic: true, showDepartment: true, showDesignation: true,
      showQrCode: true, qrCodeValue: 'WEBSITE', showBloodGroup: true, showEmergencyContact: true, frontFooterText: 'Scan to Visit', backDisclaimer: 'This card belongs to Meridale Support (Pvt) Ltd. If found, please return it to:',
    },
  };
}

const PERMISSIONS = ([
  ['settings.manage', 'System', 'Change company settings'], ['orgchart.edit', 'System', 'Change who reports to whom'], ['vault.manage', 'System', 'Manage staff documents'],
  ['employee.view', 'Personnel', 'See the staff list'], ['employee.create', 'Personnel', 'Add people'], ['employee.edit', 'Personnel', 'Edit staff records'], ['employee.terminate', 'Personnel', 'Handle leavers'],
  ['disciplinary.manage', 'Personnel', 'Manage disciplinary records'], ['offboarding.manage', 'Personnel', 'Run the leaving process'],
  ['leave.approve', 'Time', 'Approve or refuse leave'], ['attendance.view', 'Time', 'See the rota and attendance'], ['attendance.edit', 'Time', 'Edit the rota and attendance'], ['shift.manage', 'Time', 'Set up shifts'],
  ['payroll.run', 'Finance', 'Run payroll'], ['payroll.view', 'Finance', 'See payslips and reports'], ['payroll.publish', 'Finance', 'Publish payslips'], ['compensation.edit', 'Finance', 'Change pay'],
  ['recruitment.manage', 'Hiring', 'Manage applicants'], ['it.tickets.manage', 'IT', 'Answer IT tickets'], ['it.reports.view', 'IT', 'See IT reports'],
  ['transport.view', 'Transport', 'See trips and routes'], ['transport.manage', 'Transport', 'Manage vans and drivers'],
  ['inventory.view', 'Equipment', 'See equipment and stock'], ['inventory.manage', 'Equipment', 'Issue and return equipment'], ['procurement.manage', 'Equipment', 'Manage orders and suppliers'],
  ['kpi.view', 'Performance', 'See results'], ['kpi.manage', 'Performance', 'Set the measures'],
  ['self.leaves', 'Self-service', 'Ask for leave'], ['self.payslips', 'Self-service', 'See own payslips'], ['self.tickets', 'Self-service', 'Raise IT tickets'], ['self.transport', 'Self-service', 'Book a lift to work'],
]).map(([id, module, description]) => ({ id, module, description }));

// ---------------------------------------------------------------- "Ask your data", worked out from the sample results above

type Period = { label: string; from: string; to: string };
const period = (text: string): Period => {
  const t = today();
  const day = (d: DateTime) => d.toISODate()!;
  if (/yesterday/.test(text)) return { label: 'yesterday', from: day(t.minus({ days: 1 })), to: day(t.minus({ days: 1 })) };
  const last = text.match(/last (\d+) days/);
  if (last) return { label: `the last ${last[1]} days`, from: day(t.minus({ days: Number(last[1]) })), to: day(t) };
  if (/last week/.test(text)) return { label: 'last week', from: day(t.startOf('week').minus({ weeks: 1 })), to: day(t.startOf('week').minus({ days: 1 })) };
  if (/(this|past) week|last seven days|today/.test(text)) return { label: 'the last 7 days', from: day(t.minus({ days: 7 })), to: day(t) };
  return { label: 'the last 30 days', from: day(t.minus({ days: 30 })), to: day(t) };
};

function ask(question: string, kit: Kit) {
  const db = kit.db();
  const text = question.toLowerCase();
  const when = period(text);
  const people: Employee[] = db.employees;
  const departments: Any[] = db.clients.flatMap((c: Any) => c.departments.map((d: Any) => ({ ...d, client: c.name })));

  const dept = departments.filter((d) => text.includes(d.name.toLowerCase())).sort((a, b) => b.name.length - a.name.length)[0];
  const who = people.find((e) => text.includes(e.fullName.toLowerCase())) ?? people.find((e) => new RegExp(`\\b${e.firstName.toLowerCase()}\\b`).test(text));
  const names = [...new Set(METRICS.map((m) => m.name as string))];
  const loose: [RegExp, string][] = [[/callback/, 'Callbacks Made'], [/chat/, 'Chats Handled'], [/issue|solv|resol/, 'Issues Solved'], [/call/, 'Calls Handled'], [/bill/, 'Bills Corrected'], [/case/, 'Cases Closed'], [/outage/, 'Outages Logged'], [/renew|plan/, 'Plans Renewed']];
  const measure = names.find((n) => text.includes(n.toLowerCase())) ?? loose.find(([r]) => r.test(text))?.[1] ?? null;

  const rows = db.kpi.filter((r: Any) => {
    const m = METRICS.find((x) => x.id === r.metricId)!;
    const e = kit.find(r.employeeId);
    return r.status === 'APPROVED' && r.date >= when.from && r.date <= when.to && (!measure || m.name === measure) && (!dept || e.assignments[0].departmentId === dept.id) && (!who || e.id === who.id);
  });
  const sum = (list: Any[]) => list.reduce((t, r) => t + r.value, 0);
  const group = (key: (r: Any) => string) => [...rows.reduce((map: Map<string, Any[]>, r: Any) => map.set(key(r), [...(map.get(key(r)) ?? []), r]), new Map<string, Any[]>())] as [string, Any[]][];
  const table = (heads: string[], body: (string | number)[][]) => `| ${heads.join(' | ')} |\n| ${heads.map(() => '---').join(' | ')} |\n${body.map((r) => `| ${r.join(' | ')} |`).join('\n')}`;
  const thing = (measure ?? 'results').toLowerCase();
  const place = dept ? ` in ${dept.name}` : '';
  const filters = [measure && `m.name = '${measure}'`, dept && `d.name = '${dept.name}'`, who && `e."fullName" = '${who.fullName}'`, `r.date BETWEEN '${when.from}' AND '${when.to}'`, "r.status = 'APPROVED'"].filter(Boolean);
  const sql = (select: string, by: string, order = 'total DESC', limit = '') => `SELECT ${select}, SUM(r.value) AS total\nFROM "KpiRecord" r\nJOIN "KpiMetric" m ON m.id = r."metricId"\nJOIN "Employee" e ON e.id = r."employeeId"\nJOIN "Department" d ON d.id = m."departmentId"\nWHERE ${filters.join('\n  AND ')}\nGROUP BY ${by}\nORDER BY ${order}${limit && `\nLIMIT ${limit}`};`;

  const known = measure || dept || who || /best|top|highest|lowest|worst|perform|team|department|average/.test(text);
  if (!known || !rows.length) {
    return { answer: `I can only answer questions about the sample team’s results here, such as **${names.slice(0, 4).join('**, **')}**.\n\nTry “Who handled the most calls this month?” or “How did Dilini do this week?”`, sqlQuery: null, rawData: [] };
  }

  if (who) {
    const data = group((r) => METRICS.find((m) => m.id === r.metricId)!.name).map(([label, list]) => ({ Measure: label, Total: sum(list), 'Daily average': +(sum(list) / list.length).toFixed(1), 'Best day': Math.max(...list.map((r) => r.value)) }));
    return { answer: `Here is how **${who.fullName}** did over ${when.label}:\n\n${table(Object.keys(data[0]), data.map((r) => Object.values(r)))}`, sqlQuery: sql('m.name', 'm.name'), rawData: data };
  }
  if (/department|team|floor/.test(text) && !dept && /which|best|compare|every|each/.test(text)) {
    // Teams do different work, so compare each with its own usual level.
    const data = group((r) => String(METRICS.find((m) => m.id === r.metricId)!.departmentId)).map(([id, list]) => {
      const d = departments.find((x) => x.id === Number(id));
      const usual = list.reduce((t, r) => t + METRICS.find((m) => m.id === r.metricId)!.usual, 0);
      return { Department: d.name, Client: d.client, 'Against usual': Math.round((sum(list) / usual) * 100) };
    }).sort((a, b) => b['Against usual'] - a['Against usual']).slice(0, 5);
    return { answer: `**${data[0].Department}** did best over ${when.label}, at **${data[0]['Against usual']}%** of its usual level.\n\n${table(Object.keys(data[0]), data.map((r) => [r.Department, r.Client, `${r['Against usual']}%`]))}`, sqlQuery: sql('d.name', 'd.name'), rawData: data };
  }
  if (/average|usual|typical/.test(text)) {
    const days = group((r) => r.date);
    return { answer: `The average${place} is **${(sum(rows) / rows.length).toFixed(1)} ${thing}** a person a day over ${when.label}, or **${Math.round(sum(rows) / days.length)}** a day for everyone together.`, sqlQuery: sql('r.date', 'r.date', 'r.date'), rawData: days.map(([date, list]) => ({ Date: date, Total: sum(list) })) };
  }
  if (/how many|total|altogether/.test(text)) {
    return { answer: `**${sum(rows).toLocaleString('en-GB')} ${thing}**${place} over ${when.label}, from ${new Set(rows.map((r: Any) => r.employeeId)).size} people.`, sqlQuery: sql('m.name', 'm.name'), rawData: [{ Total: sum(rows) }] };
  }
  const low = /lowest|worst|least|fewest|behind|struggl/.test(text);
  const top = Number(text.match(/\b(?:top|lowest|bottom) (\d+)/)?.[1]) || (low ? 3 : 5);
  const ranked = group((r) => String(r.employeeId)).map(([id, list]) => ({ list, e: kit.find(id) }))
    .map(({ e, list }) => ({ Name: e.fullName, Team: e.assignments[0].department.name, Total: sum(list), 'Daily average': +(sum(list) / new Set(list.map((r) => r.date)).size).toFixed(1) }))
    .sort((a, b) => (low ? a.Total - b.Total : b.Total - a.Total)).slice(0, Math.min(top, 10));
  const first = ranked[0];
  return {
    answer: `**${first.Name}** has the ${low ? 'lowest' : 'highest'} ${thing}${place} over ${when.label}: **${first.Total.toLocaleString('en-GB')}**, about ${first['Daily average']} a day.\n\n${table(['', ...Object.keys(first)], ranked.map((r, i) => [i + 1, ...Object.values(r)]))}`,
    sqlQuery: sql('e."fullName", d.name', 'e."fullName", d.name', low ? 'total ASC' : 'total DESC', String(top)), rawData: ranked,
  };
}

// ---------------------------------------------------------------- The routes

export function moduleRoutes(kit: Kit) {
  const { route, db, find, name, payslip, cycleOf, me } = kit;
  const id = () => { db().nextId += 1; return db().nextId; };

  // The four add-ons that are built.
  const ADDONS = [['inventory', 'Asset & Procurement Manager'], ['kpi_tracker', 'AI Performance Metrics'], ['id_studio', 'Digital ID Studio'], ['TRANSPORT_MANAGER', 'Fleet & Transport Manager']].map(([key, label]) => ({ id: key, name: label, isActive: true }));
  route('GET', '/admin/addons/list', () => ADDONS);
  route('GET', '/admin/addons/status/:id', ({ p }) => ({ isActive: ADDONS.some((a) => a.id === p[0]) }));

  // ---- Recruitment
  const candidate = (key: string) => db().candidates.find((c: Any) => c.id === Number(key));
  route('GET', '/recruitment/pipeline', () => db().candidates);
  route('POST', '/recruitment/parse-cv', ({ body }) => {
    const cv = CVS.find((c) => c.file === body.cv?.name) ?? CVS[0];
    return (gate.cv ?? later(2600, () => null)).then(() => ({ cvPath: cv.file, aiData: { firstName: cv.firstName, lastName: cv.lastName, email: cv.email, phone: cv.phone, bio: cv.bio, skills: cv.skills, languages: cv.languages, experience: cv.experience, education: cv.education } }));
  });
  route('POST', '/recruitment', ({ body }) => {
    const ai = body.aiData ? JSON.parse(body.aiData) : null;
    const cv = CVS.find((c) => c.file === body.cv?.name);
    const key = id();
    const row = {
      id: key, firstName: body.firstName, lastName: body.lastName, fullName: `${body.firstName} ${body.lastName}`, gender: body.gender, nicNumber: body.nicNumber, emailAddress: body.emailAddress, contactNumber: body.contactNumber,
      appliedRole: body.appliedRole, status: 'APPLIED', appliedOn: DateTime.now().toISO(), cvPath: cv?.file ?? null, profilePicture: null, kioskToken: null, expectedSalary: cv?.salary ?? null, hiredEmployeeId: null,
      professionalProfile: ai ? { id: key, professionalBio: ai.bio, coreSkills: ai.skills, languages: ai.languages, experience: ai.experience, education: ai.education } : null,
      phoneScreenNotes: null, hrInterviewNotes: null, ceoNotes: null, historicalLedger: null,
    };
    db().candidates.unshift(row);
    return row;
  });
  const visitor = (token: string) => {
    const c = db().candidates.find((x: Any) => x.kioskToken === token);
    if (!c) throw new Error('This link has been used or has ended.');
    return c;
  };
  route('GET', '/recruitment/kiosk/:token', ({ p }) => visitor(p[0]));
  route('POST', '/recruitment/kiosk/:token', ({ p, body }) => {
    const c = visitor(p[0]);
    Object.assign(c, { kioskToken: null, status: 'CEO_INTERVIEW', expectedSalary: body.expectedSalary, professionalProfile: { id: c.id, professionalBio: body.bio, coreSkills: body.skills, languages: body.languages, experience: body.experience, education: body.education } });
    return {};
  });
  route('GET', '/recruitment/:id', ({ p }) => candidate(p[0]));
  route('PATCH', '/recruitment/:id/status', ({ p, body }) => Object.assign(candidate(p[0]), { status: body.status }));
  route('PATCH', '/recruitment/:id/hr-notes', ({ p, body }) => Object.assign(candidate(p[0]), body, { status: body.hrInterviewNotes ? 'KIOSK_DATA' : 'HR_INTERVIEW' }));
  route('POST', '/recruitment/:id/kiosk', ({ p }) => Object.assign(candidate(p[0]), { kioskToken: `lobby-${p[0]}` }));
  route('PATCH', '/recruitment/:id/ceo-rubric', ({ p, body }) => Object.assign(candidate(p[0]), { ceoNotes: body.ceoNotes, status: 'OFFERED' }));
  route('PATCH', '/recruitment/:id/link-employee', ({ p, body }) => Object.assign(candidate(p[0]), { status: 'HIRED', hiredEmployeeId: body.employeeId ?? null }));
  route('DELETE', '/recruitment/:id', ({ p }) => { db().candidates = db().candidates.filter((c: Any) => c.id !== Number(p[0])); return {}; });

  // ---- Leavers
  const leaver = (key: Any) => db().offboarding.find((o: Any) => o.employeeId === Number(key));
  const withJob = (o: Any) => { const e = find(o.employeeId); return { ...o, employee: { ...name(e), assignments: e.assignments } }; };
  route('GET', '/offboarding', () => db().offboarding.map(withJob));
  route('GET', '/offboarding/employee/:id', ({ p }) => (leaver(p[0]) ? withJob(leaver(p[0])) : null));
  route('POST', '/offboarding', ({ body }) => {
    if (leaver(body.employeeId)) throw new Error('This person is already leaving.');
    if (!body.lastWorkingDate) throw new Error('Choose a last working date.');
    db().offboarding.unshift({ employeeId: body.employeeId, resignationDate: body.resignationDate, lastWorkingDate: body.lastWorkingDate, reason: body.reason, status: 'SERVING_NOTICE', assetsCleared: false });
    (find(body.employeeId) as Any).offboarding = { status: 'SERVING_NOTICE' };
    return {};
  });
  route('PATCH', '/offboarding/employee/:id', ({ p, body }) => Object.assign(leaver(p[0]), body));
  route('POST', '/offboarding/employee/:id/finalize', ({ p }) => {
    const o = leaver(p[0]);
    if (!o.assetsCleared) throw new Error('Equipment has not been returned yet.');
    const e = find(p[0]);
    o.status = 'COMPLETED';
    e.isActive = false;
    e.assignments[0].endDate = o.lastWorkingDate;
    return {};
  });

  // ---- Finance: the same sums as the payslips
  route('GET', '/payroll/accounting', ({ q }) => {
    const start = DateTime.fromISO(q.get('startDate')!);
    const months = Math.max(1, Math.min(12, Math.round(DateTime.fromISO(q.get('endDate')!).diff(start, 'months').months)));
    const is = (key: string, value: Any) => !q.get(key) || q.get(key) === String(value);
    const details = Array.from({ length: months }, (_, i) => start.plus({ months: i })).flatMap((month) => db().employees
      .filter((e: Employee) => e.isActive && is('clientId', e.assignments[0].clientId) && is('departmentId', e.assignments[0].departmentId) && is('tier', e.employeeTier) && is('employeeId', e.id))
      .map((e: Employee) => {
        const s = payslip(e, cycleOf(Number(month.toFormat('yyyyLL'))));
        return {
          id: s.id, epfNo: e.epfNo, firstName: e.firstName, lastName: e.lastName, nicNumber: e.nicNumber, client: e.assignments[0].client.name, gross: s.grossSalary, epfBase: s.totalBasic, epf8: s.epfDeduction, epf12: s.epfEmployer, etf3: s.etfEmployer,
          apit: s.taxDeduction, net: s.netSalary, loan: s.loanDeduction, costToCompany: s.grossSalary + s.epfEmployer + s.etfEmployer, status: 'E', cycleMonth: month.toFormat('yyyyLL'),
        };
      }));
    const sum = (key: string) => details.reduce((t: number, r: Any) => t + r[key], 0);
    return {
      details,
      summary: {
        headcount: new Set(details.map((r: Any) => r.epfNo)).size, totalCompanyCost: sum('costToCompany'), totalGrossSalary: sum('gross'), liabilityEPF_Employer: sum('epf12'), liabilityEPF_Employee: sum('epf8'),
        liabilityETF_Employer: sum('etf3'), liabilityAPIT_Tax: sum('apit'), totalNetTransfer: sum('net'), recoveredNoPay: 0, recoveredLoans: sum('loan'),
      },
    };
  });

  // ---- CVs and staff cards
  route('GET', '/cv/profile/:id', ({ p }) => {
    const key = Number(p[0]);
    if (!db().cvs.has(key)) {
      const e = find(key);
      const job = e.assignments[0];
      db().cvs.set(key, {
        id: key, professionalBio: `${job.designation.title} on the ${job.client.name} account.`, coreSkills: 'Customer support, Clear English, Teamwork', languages: 'English, Sinhala',
        experience: [{ jobTitle: job.designation.title, companyName: 'Meridale Support', startDate: DateTime.fromISO(job.startDate!).toFormat('LLL yyyy'), endDate: 'Present', description: `- Works in ${job.department.name}` }], education: [],
      });
    }
    return db().cvs.get(key);
  });
  route('PUT', '/cv/profile/:id', ({ p, body }) => { db().cvs.set(Number(p[0]), { id: Number(p[0]), ...body }); return {}; });
  route('GET', '/addons/id-studio/template', () => ({ ...db().card }));
  route('PATCH', '/addons/id-studio/template', ({ body }) => Object.assign(db().card, body));
  route('POST', '/addons/id-studio/logo', off('Logo uploads are switched off in the demo.'));

  // ---- Performance
  const deptOf = (e: Employee) => e.assignments[0].departmentId;
  const metric = (key: number) => METRICS.find((m) => m.id === key)!;
  const board = (q: URLSearchParams) => {
    const clientId = Number(q.get('clientId')) || null;
    const departmentId = Number(q.get('departmentId')) || null;
    return METRICS.filter((m) => m.departmentId !== 12 && (!departmentId || m.departmentId === departmentId) && (!clientId || db().clients.find((c: Any) => c.id === clientId)?.departments.some((d: Any) => d.id === m.departmentId))).map((m) => {
      const totals = new Map<number, number>();
      db().kpi.forEach((r: Any) => { if (r.metricId === m.id && r.status === 'APPROVED' && r.date >= q.get('startDate')! && r.date <= q.get('endDate')!) totals.set(r.employeeId, (totals.get(r.employeeId) ?? 0) + r.value); });
      return { metric: m, leaderboard: [...totals].map(([key, value]) => ({ employee: { ...name(find(key)), profilePicture: null, assignments: find(key).assignments }, value })).sort((a, b) => b.value - a.value) };
    }).filter((g) => g.leaderboard.length);
  };
  route('GET', '/addons/kpi/status', () => ({ isSetupComplete: true }));
  route('GET', '/addons/kpi/metrics', ({ q }) => METRICS.filter((m) => m.departmentId === (Number(q.get('departmentId')) || deptOf(find(me)))));
  route('GET', '/addons/kpi/leaderboard/all', ({ q }) => board(q));
  route('GET', '/addons/kpi/leaderboard/tv', ({ q }) => {
    const dept = db().clients.flatMap((c: Any) => c.departments).find((d: Any) => d.id === Number(q.get('departmentId')));
    const client = db().clients.find((c: Any) => c.id === Number(q.get('clientId')));
    return { title: dept ? `${dept.name} Floor` : client ? `${client.name} Campaign` : 'Whole Company', leaderboards: board(q).slice(0, 6) };
  });
  route('GET', '/addons/kpi/analytics/correlation', ({ q }) => {
    const wanted = (q.get('metricIds') ?? '').split(',').map(Number);
    const days = new Map<string, Any>();
    db().kpi.forEach((r: Any) => {
      if (!wanted.includes(r.metricId) || r.status !== 'APPROVED' || r.date < q.get('startDate')! || r.date > q.get('endDate')!) return;
      const row = days.get(r.date) ?? { date: r.date };
      row[metric(r.metricId).name] = (row[metric(r.metricId).name] ?? 0) + r.value;
      days.set(r.date, row);
    });
    return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
  });
  route('POST', '/addons/kpi/executive-chat', ({ body }) => later(1400, () => ask(String(body.question ?? ''), kit)));
  route('GET', '/addons/kpi/my-records', () => db().kpi.filter((r: Any) => r.employeeId === me).slice(0, 400).sort((a: Any, b: Any) => b.date.localeCompare(a.date)).slice(0, 12).map((r: Any) => ({ ...r, metric: metric(r.metricId) })));
  route('POST', '/addons/kpi/submit', ({ body }) => { body.records.forEach((r: Any) => db().kpi.unshift({ id: id(), employeeId: me, metricId: r.metricId, date: body.date, value: r.value, status: 'PENDING' })); return {}; });
  route('GET', '/addons/kpi/pending', () => db().kpi.filter((r: Any) => r.status === 'PENDING' && r.employeeId !== me).map((r: Any) => ({ ...r, metric: metric(r.metricId), employee: { ...name(find(r.employeeId)), profilePicture: null } })));
  route('PATCH', '/addons/kpi/approve-block', ({ body }) => { body.updates.forEach((u: Any) => Object.assign(db().kpi.find((r: Any) => r.id === u.id), { value: u.value, status: 'APPROVED' })); return {}; });
  route('PATCH', '/addons/kpi/reject-block', ({ body }) => { db().kpi.forEach((r: Any) => { if (body.ids.includes(r.id)) r.status = 'REJECTED'; }); return {}; });

  // ---- IT help desk
  const ticket = (key: string) => db().tickets.find((t: Any) => t.id === Number(key));
  const log = (t: Any, content: string, actionType = 'COMMENT') => t.activities.push({ id: id(), actorId: me, actor: { ...name(find(me)), role: 'HR Manager' }, content, createdAt: DateTime.now().toISO(), actionType });
  route('GET', '/ticket/my-tickets', () => db().tickets.filter((t: Any) => t.requesterId === me));
  route('GET', '/ticket/desk', ({ q }) => {
    const any = (v: string | null) => !v || ['ALL', 'undefined', 'null'].includes(v);
    return db().tickets.filter((t: Any) => (any(q.get('status')) || t.status === q.get('status')) && (any(q.get('priority')) || t.priority === q.get('priority')));
  });
  route('GET', '/ticket/reports/sla', () => {
    const list = db().tickets;
    const span = (key: string) => list.filter((t: Any) => t[key]).map((t: Any) => DateTime.fromISO(t[key]).diff(DateTime.fromISO(t.createdAt), 'hours').hours);
    const mean = (n: number[]) => (n.length ? n.reduce((a, b) => a + b, 0) / n.length : 0).toFixed(1);
    const clientMetrics: Any = {};
    list.forEach((t: Any) => { const c = (clientMetrics[t.client.name] ??= { total: 0, resolved: 0 }); c.total += 1; if (t.resolvedAt) c.resolved += 1; });
    return { totalTickets: list.length, mttrHours: mean(span('firstRespondedAt')), mttcHours: mean(span('resolvedAt')), resolutionRatePct: Math.round((span('resolvedAt').length / list.length) * 100), clientMetrics, rawTickets: list };
  });
  route('GET', '/ticket/:id', ({ p }) => ({ ...ticket(p[0]) }));
  route('POST', '/ticket', ({ body }) => {
    const e = find(me);
    const key = id();
    db().tickets.unshift({
      id: key, ticketNumber: `TKT-${1042 + db().tickets.length - 7}`, requesterId: me, requester: name(e), priority: 'MEDIUM', category: 'OTHER', ...body, status: 'OPEN', createdAt: DateTime.now().toISO(), client: e.assignments[0].client, department: e.assignments[0].department,
      assigneeId: null, assignee: null, firstRespondedAt: null, resolvedAt: null, activities: [],
    });
    log(ticket(String(key)), 'Ticket created.');
    return {};
  });
  route('PATCH', '/ticket/:id/assign', ({ p }) => { const t = ticket(p[0]); Object.assign(t, { assigneeId: me, assignee: name(find(me)), status: 'IN_PROGRESS', firstRespondedAt: t.firstRespondedAt ?? DateTime.now().toISO() }); log(t, 'Ticket claimed by IT Support.', 'REASSIGNED'); return {}; });
  route('PATCH', '/ticket/:id/status', ({ p, body }) => {
    const t = ticket(p[0]);
    Object.assign(t, body, { resolvedAt: ['RESOLVED', 'CLOSED'].includes(body.status) ? t.resolvedAt ?? DateTime.now().toISO() : null, firstRespondedAt: t.firstRespondedAt ?? DateTime.now().toISO() });
    log(t, `Status changed to ${body.status.replace(/_/g, ' ').toLowerCase()}`, 'STATUS_CHANGE');
    return {};
  });
  route('POST', '/ticket/:id/comment', ({ p, body }) => { log(ticket(p[0]), body.content); return {}; });

  // ---- Equipment and stock
  const I = '/addons/inventory';
  const item = (barcode: string) => {
    const found = db().items.find((x: Any) => x.barcode.toLowerCase() === barcode.toLowerCase());
    if (!found) throw new Error('No item has this tag.');
    return found;
  };
  route('GET', `${I}/dashboard`, () => {
    const list = db().items.filter((x: Any) => !['DISCARDED', 'RETURNED_TO_VENDOR'].includes(x.status));
    const count = (s: string) => list.filter((x: Any) => x.status === s).length;
    return {
      totalAssets: list.length, totalValue: list.reduce((t: number, x: Any) => t + x.purchaseValue, 0), discardedValue: db().items.filter((x: Any) => x.status === 'DISCARDED').reduce((t: number, x: Any) => t + x.purchaseValue, 0),
      statusCounts: { available: count('AVAILABLE'), issued: count('ISSUED'), inRepair: count('IN_REPAIR'), quarantined: count('IN_QUARANTINE') },
      typeDistribution: db().types.map((t: Any) => ({ name: t.name, count: list.filter((x: Any) => x.itemTypeId === t.id).length })).filter((t: Any) => t.count).sort((a: Any, b: Any) => b.count - a.count),
    };
  });
  route('GET', `${I}/items`, ({ q }) => {
    const term = (q.get('q') ?? '').toLowerCase();
    const any = (v: string | null) => !v || v === 'ALL';
    return db().items.filter((x: Any) => `${x.barcode} ${x.serialNumber} ${x.itemType.name} ${x.itemModel?.name ?? ''} ${x.currentEmployee?.fullName ?? ''}`.toLowerCase().includes(term) && (any(q.get('itemTypeId')) || x.itemTypeId === Number(q.get('itemTypeId'))) && (any(q.get('status')) || x.status === q.get('status')));
  });
  route('GET', `${I}/items/:tag`, ({ p }) => ({ ...item(p[0]) }));
  route('POST', `${I}/items/:tag/issue`, ({ p, body }) => {
    const x = item(p[0]);
    const e = name(find(body.employeeId));
    x.assignments.unshift({ id: id(), employee: e, location: body.location, assignedDate: DateTime.now().toISO(), returnedDate: null, conditionOnAssignment: body.conditionOnAssignment || 'Good', conditionPctOnReturn: null, conditionOnReturn: null });
    Object.assign(x, { status: 'ISSUED', currentEmployee: e });
    return {};
  });
  route('POST', `${I}/items/:tag/return`, ({ p, body }) => { const x = item(p[0]); Object.assign(x.assignments[0] ?? {}, { returnedDate: DateTime.now().toISO(), ...body }); Object.assign(x, { status: 'AVAILABLE', currentEmployee: null }); return {}; });
  route('POST', `${I}/items/:tag/repair`, ({ p }) => { const x = item(p[0]); x.status = 'IN_REPAIR'; x.repairLogs.unshift({ id: id(), repairDate: DateTime.now().toISO(), repairVendor: 'Sample Repairs', repairDetails: 'Sent for inspection', repairCost: 0 }); return {}; });
  ['repaired', 'approve-quarantine'].forEach((step) => route('POST', `${I}/items/:tag/${step}`, ({ p }) => { const x = item(p[0]); x.status = x.currentEmployee ? 'ISSUED' : 'AVAILABLE'; return {}; }));
  route('POST', `${I}/items/:tag/verify`, ({ p }) => { item(p[0]).notes = `[AUDIT VERIFIED: ${today().toISODate()} by EMP-${me}]`; return {}; });
  route('POST', `${I}/items/:tag/specs`, ({ p, body }) => { item(p[0]).computerSpecs = body; return {}; });
  route('POST', `${I}/items/:tag/damage`, ({ p, body }) => {
    const x = item(p[0]);
    x.damageRecords.unshift({ id: id(), ...body, costOfAction: Number(body.costOfAction) || null, employeePaidAmount: Number(body.employeePaidAmount) || 0 });
    if (body.actionTaken === 'DISCARDED') Object.assign(x, { status: 'DISCARDED', currentEmployee: null, discardReason: body.description });
    return {};
  });
  route('POST', `${I}/items/:tag/gatepass`, ({ p, body }) => { const x = item(p[0]); if (x.status !== 'DISCARDED') throw new Error('Only items taken out of use can leave with a gate pass.'); x.gatePass = { id: id(), passNumber: `GP-${today().year}-0001`, ...body }; return {}; });
  route('GET', `${I}/settings/types`, () => db().types);
  route('POST', `${I}/settings/types`, ({ body }) => { db().types.push({ id: id(), ...body }); return {}; });
  route('GET', `${I}/settings/models`, () => db().models);
  route('POST', `${I}/settings/models`, ({ body }) => { db().models.push({ id: id(), ...body, itemType: db().types.find((t: Any) => t.id === body.itemTypeId) }); return {}; });
  const add = (row: Any) => {
    const itemModel = db().models.find((m: Any) => m.id === Number(row.itemModelId)) ?? db().models.find((m: Any) => m.itemTypeId === Number(row.itemTypeId)) ?? null;
    const itemType = db().types.find((t: Any) => t.id === Number(row.itemTypeId)) ?? itemModel?.itemType ?? db().types[0];
    const now = DateTime.now().toISO();
    db().items.unshift({
      id: id(), barcode: row.barcode, serialNumber: row.serialNumber || null, status: row.status ?? 'AVAILABLE', purchaseValue: Number(row.purchaseValue) || 0, purchaseDate: row.purchaseDate || now, lifespanMonths: Number(row.lifespanMonths) || 48,
      warrantyDurationMonths: Number(row.warrantyMonths) || 0, warrantyStartDate: now, returnWindowEndDate: today().plus({ days: 14 }).toISO(), notes: null, discardReason: null, itemTypeId: itemType.id, itemType, itemModelId: itemModel?.id ?? null, itemModel,
      currentEmployee: null, computerSpecs: null, gatePass: null, assignments: [], repairLogs: [], damageRecords: [], sourceGrnItem: row.source ?? null,
    });
  };
  route('POST', `${I}/settings/legacy-import`, ({ body }) => { add(body); return {}; });
  route('POST', `${I}/settings/legacy-import-bulk`, off('File imports are switched off in the demo.'));
  route('GET', `${I}/financials`, ({ q }) => {
    const from = q.get('startDate') || '0000';
    const to = q.get('endDate') || '9999';
    const within = (d: string) => d.slice(0, 10) >= from && d.slice(0, 10) <= to;
    const live = db().items.filter((x: Any) => within(x.purchaseDate) && x.status !== 'DISCARDED');
    const worn = (x: Any) => Math.min(x.purchaseValue, (x.purchaseValue / x.lifespanMonths) * Math.max(0, Math.floor(today().diff(DateTime.fromISO(x.purchaseDate), 'months').months)));
    const total = (list: Any[], f: (x: Any) => number) => Math.round(list.reduce((t, x) => t + f(x), 0));
    const cost = (x: Any, key: string, field: string, date: string) => x[key].filter((r: Any) => within(r[date])).reduce((t: number, r: Any) => t + (r[field] || 0), 0);
    const repairs = (x: Any) => cost(x, 'repairLogs', 'repairCost', 'repairDate');
    const damage = (x: Any) => cost(x, 'damageRecords', 'costOfAction', 'damageDate');
    const highest = (f: (x: Any) => number) => db().items.map((x: Any) => ({ item: x, totalCost: f(x) })).filter((x: Any) => x.totalCost).sort((a: Any, b: Any) => b.totalCost - a.totalCost).slice(0, 5);
    return {
      totalPurchaseValue: total(live, (x) => x.purchaseValue), totalDepreciation: total(live, worn), netBookValue: total(live, (x) => x.purchaseValue - worn(x)), totalMaintenanceCosts: total(db().items, (x) => repairs(x) + damage(x)), valueRecovered: 0,
      discardedValue: total(db().items.filter((x: Any) => x.status === 'DISCARDED'), (x) => x.purchaseValue), topRepairs: highest(repairs), topDamages: highest(damage),
    };
  });
  route('GET', `${I}/consumables`, () => db().consumables.map((c: Any) => ({ ...c })));
  const supply = (key: string) => db().consumables.find((c: Any) => c.id === Number(key));
  const change = (sign: number, actionType: string) => ({ p, body }: Ctx) => {
    const c = supply(p[0]);
    const n = Number(body.quantity) || 0;
    if (sign < 0 && n > c.quantityInStock) throw new Error('There is not enough in stock.');
    c.quantityInStock += sign * n;
    c.logs.unshift({ id: id(), actionType, quantityChanged: sign * n, employee: body.employeeId ? name(find(body.employeeId)) : null, notes: body.notes || null, createdAt: DateTime.now().toISO() });
    return {};
  };
  route('GET', `${I}/consumables/:id/logs`, ({ p }) => [...supply(p[0]).logs]);
  route('POST', `${I}/consumables/:id/dispense`, change(-1, 'DISPENSED'));
  route('POST', `${I}/consumables/:id/restock`, change(1, 'RESTOCKED'));

  // ---- Purchasing
  const P = '/addons/procurement';
  route('GET', `${P}/vendors`, () => db().suppliers);
  route('POST', `${P}/vendors`, ({ body }) => { db().suppliers.push({ id: id(), address: 'Sample Road, Colombo', ...body }); return {}; });
  route('GET', `${P}/rfqs`, () => db().rfqs.map((r: Any) => ({ ...r })));
  route('POST', `${P}/rfqs`, ({ body }) => {
    db().rfqs.unshift({ id: id(), requestId: `RFQ-${1041 + db().rfqs.length}`, status: 'OPEN', createdAt: DateTime.now().toISO(), quotations: [], items: body.items.map((i: Any) => ({ id: id(), ...i, itemType: db().types.find((t: Any) => t.id === i.itemTypeId) })) });
    return {};
  });
  route('POST', `${P}/rfqs/:id/quotes`, ({ p, body }) => {
    const r = db().rfqs.find((x: Any) => x.id === Number(p[0]));
    const key = id();
    r.quotations.push({ id: key, vendorId: body.vendorId, vendor: db().suppliers.find((v: Any) => v.id === body.vendorId), status: 'PENDING', items: r.items.map((i: Any) => ({ id: id(), unitPrice: body.unitPrice, rfqItem: i, rfqItemId: i.id })) });
    return {};
  });
  route('GET', `${P}/pos`, () => db().orders.map((o: Any) => ({ ...o })));
  route('POST', `${P}/quotes/:id/approve`, ({ p }) => {
    const r = db().rfqs.find((x: Any) => x.quotations.some((q: Any) => q.id === Number(p[0])));
    r.quotations.forEach((q: Any) => { q.status = q.id === Number(p[0]) ? 'APPROVED' : 'REJECTED'; });
    r.status = 'COMPLETED';
    const q = r.quotations.find((x: Any) => x.status === 'APPROVED');
    const o = db().order(id(), `PO-${2041 + db().orders.length}`, r, q, 'ISSUED', 0);
    o.items = q.items.map((i: Any) => ({ id: id(), quoteItemId: i.id, quoteItem: i }));
    db().orders.unshift(o);
    return {};
  });
  route('POST', `${P}/pos/:id/receive`, ({ p, body }) => {
    const o = db().orders.find((x: Any) => x.id === Number(p[0]));
    o.status = 'COMPLETED';
    const source = { grn: { grnNumber: `GRN-${3010 + db().orders.length}`, po: o } };
    body.items.forEach((i: Any) => {
      const bulk = db().consumables.find((c: Any) => c.itemTypeId === i.itemTypeId);
      if (i.isBulk) { if (bulk) bulk.quantityInStock += Number(i.quantity); } else add({ ...i, purchaseValue: i.unitPrice, status: 'IN_QUARANTINE', source });
    });
    return {};
  });
  route('GET', `${P}/quarantine`, () => db().items.filter((x: Any) => x.status === 'IN_QUARANTINE'));
  route('POST', `${P}/items/:tag/return-vendor`, ({ p }) => { item(p[0]).status = 'RETURNED_TO_VENDOR'; return {}; });

  // ---- Who can do what
  const user = (key: string) => db().users.find((u: Any) => u.id === Number(key));
  const set = (key: string) => db().groups.find((g: Any) => g.id === Number(key));
  const allowed = (ids: string[]) => PERMISSIONS.filter((x) => ids.includes(x.id));
  const TEMPLATES = () => moduleTemplates(db().groups);
  route('GET', '/admin/users', () => db().users);
  route('GET', '/admin/unlinked-employees', () => db().employees.filter((e: Employee) => !user(String(e.id))).map(name));
  route('POST', '/admin/users', ({ body }) => { const g = set(body.groupId); db().users.push({ id: id(), email: body.email, role: g?.name ?? 'Staff', isActive: true, createdAt: DateTime.now().toISO(), groupId: g?.id, group: g && { name: g.name }, employee: body.employeeId ? name(find(body.employeeId)) : undefined }); return {}; });
  route('PATCH', '/admin/users/:id/group', ({ p, body }) => { const g = set(body.groupId); Object.assign(user(p[0]), { groupId: g.id, group: { name: g.name }, role: g.name }); return {}; });
  route('POST', '/admin/users/:id/force-reset', off('Password resets are switched off in the demo.'));
  route('PATCH', '/admin/users/:id/toggle-status', ({ p }) => { const u = user(p[0]); u.isActive = !u.isActive; return {}; });
  route('DELETE', '/admin/users/:id', ({ p }) => { db().users = db().users.filter((u: Any) => u.id !== Number(p[0])); return {}; });
  route('GET', '/admin/permissions', () => PERMISSIONS);
  route('GET', '/admin/permission-templates', () => TEMPLATES());
  route('GET', '/admin/security-groups', () => db().groups.map((g: Any) => ({ ...g })));
  route('POST', '/admin/security-groups', ({ body }) => { const g = { id: id(), name: body.name, description: body.description, permissions: allowed(body.permissionIds ?? []) }; db().groups.push(g); return g; });
  route('PATCH', '/admin/security-groups/:id/permissions', ({ p, body }) => { set(p[0]).permissions = allowed(body.permissionIds); return {}; });
  route('POST', '/admin/security-groups/:id/apply-template', ({ p, body }) => { set(p[0]).permissions = allowed(TEMPLATES().find((t) => t.key === body.templateKey)?.permissionIds ?? []); return {}; });
  route('PATCH', '/admin/security-groups/:id', ({ p, body }) => Object.assign(set(p[0]), body));
  route('DELETE', '/admin/security-groups/:id', ({ p }) => { if (db().users.some((u: Any) => u.groupId === Number(p[0]))) throw new Error('People are still using this role.'); db().groups = db().groups.filter((g: Any) => g.id !== Number(p[0])); return {}; });
  route('GET', '/admin/audit-logs', () => db().audit);
  route('GET', '/admin/health', () => ({ status: 'ONLINE', uptime: 1209600, database: { latencyMs: 4, estimatedSize: 'Sample', status: 'CONNECTED' }}));
  route('(?:POST|PATCH)', '/user/me/change-password', off('Passwords are switched off in the demo.'));
}

let base: Any[] | null = null;
const moduleTemplates = (groups: Any[]): Any[] => {
  base ??= groups.slice(0, 8).map((g: Any) => ({ key: g.name.toUpperCase().replace(/ /g, '_'), name: g.name, category: 'Ready-made role', description: g.description, badge: 'Ready-made', permissionIds: g.permissions.map((x: Any) => x.id) }));
  return base;
};
