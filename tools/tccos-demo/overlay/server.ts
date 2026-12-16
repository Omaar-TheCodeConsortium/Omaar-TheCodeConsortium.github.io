// Stands in for the TCC OS server. It answers the app's requests from sample data held in memory,
// so nothing a visitor does leaves their browser or is kept after a reload.
import { DateTime } from 'luxon';
import {
  CLIENTS, COMPONENTS, DRIVERS, HOLIDAYS, HQ, ROLES, SHIFTS, VEHICLES,
  makeEmployees, makeLeaves, payOf, today, type Employee,
} from './data';
import { moduleData, moduleRoutes } from './modules';

export const ME = 4; // Nadeesha Fernando, HR Manager

type Any = any;
let db: Any;

export function resetData() {
  const employees = makeEmployees();
  db = {
    employees,
    leaves: makeLeaves(),
    shifts: SHIFTS.map((s) => ({ ...s })),
    roles: ROLES.map((r) => ({ ...r })),
    clients: CLIENTS.map((c) => ({
      ...c,
      isActive: true,
      accountManagerId: c.id === 3 ? 3 : 2,
      accountManager: c.id === 1 ? null : name(employees[c.id === 3 ? 2 : 1]),
      departments: c.departments.map(([id, label]) => ({ id, name: label, isActive: true, isPayrollExcluded: false })),
    })),
    roster: new Map<string, Any>(), // one-off changes, keyed by employee and date
    defaults: new Map<string, number | null>(),
    pay: new Map(employees.map((e) => [e.id, payOf(e)])),
    packages: new Map(employees.map((e) => [e.id, {
      isPayrollExcluded: false, isAttendanceTracked: e.employeeTier === 'BPO_STAFF', isEligibleForOT: e.employeeTier === 'BPO_STAFF',
      extraDayRate: Math.round(e.basic / 26 / 100) * 100, isEligibleForCommission: e.id % 5 === 0, commissionCurrency: 'LKR',
      currentCommissionAmount: e.id % 5 === 0 ? 12500 : 0,
    }])),
    holidays: new Map<number, Any[]>(),
    attendance: new Map<string, Any[]>(),
    finalized: new Set<string>(),
    published: new Set<number>(),
    vehicles: VEHICLES.map((v) => ({ ...v })),
    drivers: DRIVERS.map((d) => ({ ...d })),
    vendors: [{ id: 1, name: 'Sample Transport Co.', contactNumber: '+94 00 222 0009' }],
    requests: transportRequests(employees),
    trips: [] as Any[],
    nextTrip: 41,
    transport: { id: 1, homeBaseLat: HQ.lat, homeBaseLng: HQ.lng, maxRadiusKm: 20, transportPolicy: 'TWO_WAY', isActive: true },
    loans: loans(employees),
    advances: [advance(1, employees[10], 15000), advance(2, employees[15], 20000)],
    components: COMPONENTS.map((c) => ({ ...c })),
    payrollConfig: { epfEmployeePct: 8, epfEmployerPct: 12, etfEmployerPct: 3, usdRate: 300, gbpRate: 380, audRate: 200 },
    taxSlabs: [
      { id: 1, slabAmount: 150000, taxPercentage: 0, isBalanceSlab: false },
      { id: 2, slabAmount: 83333, taxPercentage: 6, isBalanceSlab: false },
      { id: 3, slabAmount: 41667, taxPercentage: 18, isBalanceSlab: false },
      { id: 4, slabAmount: 41667, taxPercentage: 24, isBalanceSlab: false },
      { id: 5, slabAmount: 41667, taxPercentage: 30, isBalanceSlab: false },
      { id: 6, slabAmount: 0, taxPercentage: 36, isBalanceSlab: true },
    ],
    notifications: [
      note(1, 'LEAVE', 'Leave request', 'Dilini Rathnayake asked for 2 days of annual leave.', '/time/approvals', 3),
      note(4, 'RECRUITMENT', 'New applicant', 'Kavindi Jayawardena applied for Support Agent.', '/recruitment', 4),
      note(2, 'TRANSPORT', 'Transport bookings', 'New pick-ups are waiting to be planned into trips.', '/transport', 5),
      note(3, 'PAYROLL', 'Payroll', 'This month’s payslips are ready to check.', '/payroll/reports', 26, true),
    ],
    nextId: 9000,
  };
  Object.assign(db, moduleData(employees, { name, seeded, me: ME }));
  // The film starts with no trips. Visitors get one evening run, so the driver's screen has something on it.
  if (!window.location.search.includes('film')) {
    const late = [15, 18, 11].map((id, i) => {
      const e = employees[id - 1];
      return { id: 290 + i, employeeId: id, employee: name(e), status: 'PENDING', direction: 'DROP', isOvertime: true, customDepartureTime: '20:00', shift: null, locationLat: e.home.lat, locationLng: e.home.lng, locationAddress: e.home.name, requestDate: today().toISODate() };
    });
    db.requests.push(...late);
    db.nextTrip = 40;
    makeTrip(late, db.vehicles[2], db.drivers[2]);
  }
}

const name = (e: Employee) => ({ id: e.id, firstName: e.firstName, lastName: e.lastName, fullName: e.fullName, epfNo: e.epfNo, nicNumber: e.nicNumber, contactNumber: e.contactNumber, currentAddress: e.currentAddress });
const find = (id: Any): Employee => db.employees.find((e: Employee) => e.id === Number(id)) ?? db.employees[0];
const note = (id: number, type: string, title: string, body: string, url: string, hours: number, isRead = false) => ({ id, type, title, body, url, isRead, createdAt: DateTime.now().minus({ hours }).toISO() });
const advance = (id: number, e: Employee, amount: number) => ({ id, amount, requestDate: today().minus({ days: id * 2 }).toISODate(), status: 'PENDING', employee: name(e) });
const loans = (all: Employee[]) =>
  [[10, 120000, 12, 5], [17, 60000, 6, 2], [23, 200000, 20, 11]].map(([i, principal, months, paid], n) => ({
    id: n + 1, principalAmount: principal, monthlyInstallment: principal / months, totalMonths: months, monthsPaid: paid,
    remainingBalance: principal - (principal / months) * paid, status: 'ACTIVE', issuedDate: today().minus({ months: paid + 1 }).toISODate(),
    employee: name(all[i - 1]), employeeId: i, pauses: [],
  }));

// Steady pretend randomness, so the same person has the same record on every visit.
const seeded = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

function transportRequests(all: Employee[]) {
  const shift = (id: number) => SHIFTS.find((s) => s.id === id);
  return [9, 10, 12, 13, 14, 16, 17, 19, 20, 21, 22].map((id, i) => {
    const e = all[id - 1];
    return {
      id: 301 + i, employeeId: id, employee: name(e), status: 'PENDING', direction: 'PICKUP', isOvertime: false, customDepartureTime: null,
      shiftId: e.shiftId, shift: shift(e.shiftId), locationLat: e.home.lat, locationLng: e.home.lng, locationAddress: e.home.name, requestDate: today().toISODate(),
    };
  });
}

// ---------------------------------------------------------------- Rota

const leaveOn = (employeeId: number, date: string) =>
  db.leaves.find((l: Any) => l.employeeId === employeeId && l.status === 'APPROVED' && l.startDate <= date && l.endDate >= date);

function usual(e: Employee, weekday: number) {
  const key = `${e.id}:${weekday}`;
  if (db.defaults.has(key)) return db.defaults.get(key);
  // Five days on, two off, staggered so every day has cover.
  // Sahan is free on the days the film finds cover for.
  const off = e.id === 10 ? [4, 5] : e.employeeTier === 'BPO_STAFF' ? [((e.id * 2) % 7) + 1, ((e.id * 2 + 1) % 7) + 1] : [6, 7];
  return off.includes(weekday) ? null : e.shiftId;
}

function onDay(e: Employee, date: DateTime) {
  const iso = date.toISODate()!;
  const change = db.roster.get(`${e.id}:${iso}`);
  return {
    date: iso,
    dayOfWeek: date.weekday,
    shiftId: change ? change.shiftId : usual(e, date.weekday),
    defaultShiftId: usual(e, date.weekday),
    isHoliday: change?.isHoliday ?? false,
    leaveType: leaveOn(e.id, iso)?.leaveType ?? null,
  };
}

// ---------------------------------------------------------------- Attendance

function attendance(start: string, end: string) {
  const key = `${start}_${end}`;
  if (!db.attendance.has(key)) {
    const rows: Any[] = [];
    const last = DateTime.min(DateTime.fromISO(end), today().minus({ days: 1 }))!;
    const staff = db.employees.filter((e: Employee) => e.employeeTier === 'BPO_STAFF');
    for (let d = last, n = 0; d >= DateTime.fromISO(start) && n < 12; d = d.minus({ days: 1 }), n += 1) {
      staff.forEach((e: Employee) => {
        const shiftId = usual(e, d.weekday);
        const shift = db.shifts.find((s: Any) => s.id === shiftId);
        if (!shift || leaveOn(e.id, d.toISODate()!)) return;
        const r = seeded(e.id * 31 + d.ordinal);
        const begin = DateTime.fromISO(`${d.toISODate()}T${shift.startTime}`, { zone: shift.anchorTimezone }).setZone('Asia/Colombo');
        const finish = DateTime.fromISO(`${d.toISODate()}T${shift.endTime}`, { zone: shift.anchorTimezone }).setZone('Asia/Colombo');
        const late = r > 0.86 ? Math.round(6 + r * 22) : 0;
        const ot = r < 0.16 ? Math.round(30 + r * 400) : 0;
        const missing = r > 0.52 && r < 0.55;
        const inTime = begin.plus({ minutes: late || -Math.round(r * 9) });
        const outTime = finish.plus({ minutes: ot || Math.round(r * 5) });
        rows.push({
          id: e.id * 1000 + d.ordinal, date: d.toISODate(), employee: name(e), expectedShift: shift.name,
          inTime: inTime.toFormat('HH:mm'), outTime: missing ? null : outTime.toFormat('HH:mm'),
          workHours: missing ? null : outTime.diff(inTime).toFormat('hh:mm'), lateMins: late, otMins: missing ? 0 : ot, isHalfDay: false, isFinalized: false,
        });
      });
    }
    db.attendance.set(key, rows);
  }
  return db.attendance.get(key) as Any[];
}

const hours = (mins: number) => `${Math.floor(mins / 60)}h ${mins % 60}m`;

// ---------------------------------------------------------------- Payroll

const cycleName = (d: DateTime) => `${d.toFormat('MMMM yyyy')} Cycle`;
const cycleOf = (id: number) => {
  const month = DateTime.fromObject({ year: Math.floor(id / 100), month: id % 100 });
  return {
    id, cycleName: cycleName(month), isPublished: id !== Number(today().toFormat('yyyyLL')) || db.published.has(id),
    startDate: month.minus({ months: 1 }).set({ day: 15 }).toISODate(), endDate: month.set({ day: 14 }).toISODate(),
  };
};

function payslip(e: Employee, cycle: Any) {
  const parts = db.pay.get(e.id);
  const line = (type: string) => db.components
    .filter((c: Any) => c.type === type)
    .map((c: Any) => ({ name: c.name, type, calculatedAmount: parts.find((p: Any) => p.payComponentId === c.id)?.amount ?? 0 }))
    .filter((l: Any) => l.calculatedAmount > 0);
  const earnings = line('EARNING');
  const deductions = line('DEDUCTION');
  const pack = db.packages.get(e.id);
  const commission = pack.isEligibleForCommission ? pack.currentCommissionAmount : 0;
  const sum = (rows: Any[]) => rows.reduce((t, l) => t + l.calculatedAmount, 0);
  const gross = sum(earnings) + commission;
  const basic = parts[0].amount;
  let left = gross;
  let tax = 0;
  db.taxSlabs.forEach((s: Any) => {
    const part = s.isBalanceSlab ? left : Math.min(left, s.slabAmount);
    tax += (part * s.taxPercentage) / 100;
    left = Math.max(0, left - part);
  });
  tax = Math.round(tax);
  const loan = db.loans.find((l: Any) => l.employeeId === e.id && l.status === 'ACTIVE')?.monthlyInstallment ?? 0;
  const epf = Math.round(basic * 0.08);
  const net = gross - sum(deductions) - epf - tax - loan;
  return {
    id: cycle.id * 100 + e.id, totalBasic: basic, grossSalary: gross, grossEarnings: gross, grossDeductions: sum(deductions), netSalary: net, bankTransfer: net,
    epfDeduction: epf, taxDeduction: tax, loanDeduction: loan, salaryAdvance: 0, noPayDeduction: 0, noPayDays: 0, lateOccasions: 0,
    epfEmployer: Math.round(basic * 0.12), etfEmployer: Math.round(basic * 0.03), travelEarned: 0, attBonusEarned: 0, extraDays: 0, extraDaysPay: 0,
    commissionEarned: commission, cycle, employee: { ...name(e), accountNumber: e.accountNumber, bankBranchObj: e.bankBranchObj }, lineItems: [...earnings, ...deductions],
  };
}

// ---------------------------------------------------------------- Transport

const bearing = (r: Any) => Math.atan2(r.locationLng - HQ.lng, r.locationLat - HQ.lat);
const away = (r: Any) => Math.hypot(r.locationLat - HQ.lat, r.locationLng - HQ.lng);

function makeTrip(requests: Any[], vehicle: Any, driver: Any) {
  const trip = { id: db.nextTrip++, status: 'SCHEDULED', tripDate: DateTime.now().toISO(), vehicleId: vehicle.id, vehicle, driverId: driver.id, driver, requests };
  requests.forEach((r) => { r.status = 'ASSIGNED'; r.tripId = trip.id; });
  db.trips.push(trip);
  return trip;
}

function planTrips(direction: string) {
  const waiting = db.requests.filter((r: Any) => r.status === 'PENDING' && (direction === 'ALL' || r.direction === direction));
  const sorted = [...waiting].sort((a, b) => bearing(a) - bearing(b));
  const size = Math.max(3, Math.ceil(sorted.length / 3));
  let made = 0;
  for (let i = 0; i < sorted.length; i += size) {
    // Furthest pick-up first, then in towards the office.
    const group = sorted.slice(i, i + size).sort((a, b) => away(b) - away(a));
    makeTrip(group, db.vehicles[made % db.vehicles.length], db.drivers[made % db.drivers.length]);
    made += 1;
  }
  return { message: `${made} trips planned for ${sorted.length} people.` };
}

// ---------------------------------------------------------------- The routes

type Ctx = { p: string[]; q: URLSearchParams; body: Any };
type Handler = (ctx: Ctx) => Any;
const on: [string, RegExp, Handler][] = [];
const route = (method: string, path: string, handler: Handler) =>
  on.push([method, new RegExp(`^${path.replace(/:[a-z]+/gi, '([^/]+)')}$`), handler]);

moduleRoutes({ route, db: () => db, find, name, payslip, cycleOf, seeded, me: ME });

route('GET', '/notifications', () => db.notifications);
route('GET', '/notifications/unread-count', () => ({ count: db.notifications.filter((n: Any) => !n.isRead).length, unreadCount: db.notifications.filter((n: Any) => !n.isRead).length }));
route('PATCH', '/notifications/read-all', () => { db.notifications.forEach((n: Any) => { n.isRead = true; }); return {}; });
route('PATCH', '/notifications/:id/read', ({ p }) => { const n = db.notifications.find((x: Any) => x.id === Number(p[0])); if (n) n.isRead = true; return {}; });
route('DELETE', '/notifications/:id', ({ p }) => { db.notifications = db.notifications.filter((x: Any) => x.id !== Number(p[0])); return {}; });

route('GET', '/search', ({ q }) => {
  const term = (q.get('q') ?? '').toLowerCase();
  return db.employees.filter((e: Employee) => `${e.fullName} ${e.epfNo}`.toLowerCase().includes(term)).slice(0, 6)
    .map((e: Employee) => ({ title: e.fullName, subtitle: `${e.epfNo} · ${e.assignments[0].designation.title}`, url: `/employees/${e.id}`, type: 'EMPLOYEE' }));
});

route('GET', '/dashboard', () => {
  const working = db.employees.map((e: Employee) => onDay(e, today())).filter((d: Any) => d.shiftId && !d.leaveType && !d.isHoliday);
  const breakdown = db.shifts.map((s: Any) => ({ name: s.name, count: working.filter((d: Any) => d.shiftId === s.id).length })).filter((s: Any) => s.count > 0);
  const pending = db.leaves.filter((l: Any) => l.status === 'PENDING').length;
  const alerts: Any[] = [];
  if (pending) alerts.push({ id: 'leave', type: 'WARNING', title: 'Leaves Pending', message: `${pending} leave requests need review.`, actionLink: '/time/approvals', actionText: 'Review' });
  db.employees.forEach((e: Employee) => {
    const missing = e.documents.filter((d) => d.status === 'MISSING').length;
    if (missing) alerts.push({ id: `doc_${e.id}`, type: 'DANGER', title: 'Missing Documents', message: `${e.firstName} is missing ${missing} vault ${missing === 1 ? 'file' : 'files'}.`, actionLink: `/employees/${e.id}`, actionText: 'Upload' });
  });
  alerts.push({ id: 'prob_14', type: 'WARNING', title: 'Probation Ending', message: 'Pradeep’s probation ends in 9 days.', actionLink: '/employees/14', actionText: 'Review' });
  return {
    kpis: { totalStaff: db.employees.filter((e: Employee) => e.isActive).length, pendingLeaves: pending, activeClients: db.clients.filter((c: Any) => c.isActive && c.clientType !== 'CORE').length },
    headcount: { total: working.length, breakdown }, alerts,
  };
});
route('GET', '/dashboard/tactical', () => ({ teamSize: 0, calendar: [] }));
route('GET', '/shift/today/:id', ({ p }) => {
  const d = onDay(find(p[0]), today());
  const shift = db.shifts.find((s: Any) => s.id === d.shiftId);
  return shift ? { status: 'SHIFT', shift } : { status: 'OFF', label: 'Day off' };
});

route('GET', '/employee', () => db.employees);
route('POST', '/employee', ({ body }) => {
  const client = db.clients.find((c: Any) => c.id === Number(body.clientId));
  const role = db.roles.find((r: Any) => r.id === Number(body.designationId));
  const e: Any = {
    ...structuredClone(db.employees[9]), ...body, id: db.nextId++, reportsToId: client.accountManagerId, employmentType: 'PROBATION', basic: 75000, disciplinary: [],
    assignments: [{ id: db.nextId++, clientId: client.id, departmentId: Number(body.departmentId), designationId: role.id, client, department: client.departments.find((d: Any) => d.id === Number(body.departmentId)), designation: role, startDate: body.joinDate, endDate: null, changeType: 'JOINING', notes: null }],
  };
  e.documents = e.documents.map((d: Any, i: number) => ({ ...d, id: e.id * 100 + i, status: 'MISSING', filePath: null }));
  db.employees.push(e);
  db.pay.set(e.id, payOf(e));
  db.packages.set(e.id, { ...db.packages.get(10) });
  return e;
});
route('GET', '/banks', () => [{ id: 1, name: 'Sample Bank' }]);
route('GET', '/banks/:id/branches', () => [{ id: 1, branchName: 'Sample Branch', name: 'Sample Branch', branchCode: '001', swiftCode: 'SAMPLELX' }]);
route('GET', '/employee/managers', () => db.employees.filter((e: Employee) => e.assignments[0].designation.level >= 3));
route('GET', '/employee/me/details', () => find(ME));
route('GET', '/employee/me/colleagues', () => db.employees.filter((e: Employee) => e.id !== ME));
route('GET', '/employee/:id', ({ p }) => find(p[0]));
route('PATCH', '/employee/:id', ({ p, body }) => { const e: Any = find(p[0]); Object.entries(body).forEach(([k, v]) => { if (k in e && typeof v !== 'object') e[k] = v; }); return e; });
route('PATCH', '/employee/assignment/:id/:what', () => ({}));
route('POST', '/employee/:id/make-permanent', ({ p }) => { find(p[0]).employmentType = 'PERMANENT'; return {}; });
route('POST', '/employee/:id/assignment', ({ p, body }) => {
  const e = find(p[0]);
  const client = db.clients.find((c: Any) => c.id === Number(body.clientId)) ?? db.clients[0];
  const department = client.departments.find((d: Any) => d.id === Number(body.departmentId)) ?? client.departments[0];
  const designation = db.roles.find((r: Any) => r.id === Number(body.designationId)) ?? e.assignments[0].designation;
  e.assignments[0].endDate = DateTime.now().toISO();
  e.assignments.unshift({ ...e.assignments[0], id: db.nextId++, clientId: client.id, departmentId: department.id, client, department, designation, designationId: designation.id, startDate: DateTime.now().toISO()!, endDate: null, changeType: 'TRANSFER', notes: body.notes || null });
  if (body.reportsToId) e.reportsToId = Number(body.reportsToId);
  return {};
});
route('POST', '/disciplinary', ({ body }) => { find(body.employeeId).disciplinary.unshift({ id: db.nextId++, ...body }); return {}; });
route('POST', '/vault/upload/:id', ({ p }) => {
  db.employees.forEach((e: Employee) => e.documents.forEach((d) => { if (d.id === Number(p[0])) { d.status = 'UPLOADED'; d.filePath = 'sample.pdf'; } }));
  return {};
});
route('POST', '/vault/upload-extra/:id', ({ p, body }) => { find(p[0]).documents.push({ id: db.nextId++, documentType: String(body.documentType || 'OTHER').toUpperCase().replace(/\s+/g, '_'), status: 'UPLOADED', filePath: 'sample.pdf' }); return {}; });
route('GET', '/attendance/summary/:id', ({ p }) => {
  const e = find(p[0]);
  return { periodLabel: `${today().minus({ months: 1 }).toFormat('MMM yyyy')} to Present`, totalDaysWorked: 20 + (e.id % 4), lateDaysCount: e.id % 3, formattedLateTime: hours((e.id % 3) * 14), formattedOTTime: hours((e.id % 5) * 75) };
});

route('GET', '/client', () => db.clients.filter((c: Any) => c.isActive));
route('GET', '/client/archived/list', () => db.clients.filter((c: Any) => !c.isActive));
route('POST', '/client', ({ body }) => { const c = { id: db.nextId++, clientType: 'BPO_CLIENT', isActive: true, accountManager: null, ...body, departments: [] }; db.clients.push(c); return c; });
route('PATCH', '/client/:id/archive', ({ p }) => { db.clients.find((c: Any) => c.id === Number(p[0])).isActive = false; return {}; });
route('PATCH', '/client/:id/restore', ({ p }) => { db.clients.find((c: Any) => c.id === Number(p[0])).isActive = true; return {}; });
route('PATCH', '/client/:id', ({ p, body }) => {
  const c = db.clients.find((x: Any) => x.id === Number(p[0]));
  Object.assign(c, body);
  if (body.accountManagerId) c.accountManager = name(find(body.accountManagerId));
  return c;
});
const departments = () => db.clients.flatMap((c: Any) => c.departments.map((d: Any) => ({ ...d, clientId: c.id, client: { id: c.id, name: c.name } })));
const department = (id: string) => db.clients.flatMap((c: Any) => c.departments).find((d: Any) => d.id === Number(id));
route('GET', '/department', departments);
route('GET', '/department/client/:id', ({ p }) => departments().filter((d: Any) => d.clientId === Number(p[0])));
route('POST', '/department', ({ body }) => { const d = { id: db.nextId++, name: body.name, isActive: true, isPayrollExcluded: !!body.isPayrollExcluded }; db.clients.find((c: Any) => c.id === Number(body.clientId))?.departments.push(d); return d; });
route('PATCH', '/department/:id/archive', ({ p }) => { department(p[0]).isActive = false; return {}; });
route('PATCH', '/department/:id/restore', ({ p }) => { department(p[0]).isActive = true; return {}; });
route('PATCH', '/department/:id', ({ p, body }) => Object.assign(department(p[0]), body));

route('GET', '/designation', () => db.roles);
route('POST', '/designation', ({ body }) => { db.roles.push({ id: db.nextId++, ...body }); return {}; });
route('PATCH', '/designation/:id', ({ p, body }) => { const r = db.roles.find((x: Any) => x.id === Number(p[0])); Object.assign(r, body); return r; });
route('DELETE', '/designation/:id', ({ p }) => {
  if (db.employees.some((e: Employee) => e.assignments[0].designation.id === Number(p[0]))) throw new Error('This role is in use.');
  db.roles = db.roles.filter((r: Any) => r.id !== Number(p[0]));
  return {};
});

route('GET', '/org-chart/authorized-scope', () => db.clients.filter((c: Any) => c.isActive && c.clientType !== 'CORE').map((c: Any) => ({ id: c.id, name: c.name, departments: c.departments.filter((d: Any) => d.isActive) })));
route('GET', '/org-chart/blueprint', () => ({
  nodes: db.employees.map((e: Employee) => ({
    id: String(e.id), type: 'employeeNode', position: { x: 0, y: 0 },
    data: { id: e.id, label: e.fullName, epf: e.epfNo, designation: e.assignments[0].designation.title, client: e.assignments[0].client.name, tier: e.employeeTier, avatar: null, isOrphan: false },
  })),
  edges: db.employees.filter((e: Employee) => e.reportsToId).map((e: Employee) => ({
    id: `e${e.reportsToId}-${e.id}`, source: String(e.reportsToId), target: String(e.id), animated: true, style: { stroke: '#4F46E5', strokeWidth: 2 },
  })),
}));
route('PATCH', '/org-chart/reassign', ({ body }) => { find(body.employeeId).reportsToId = body.reportsToId; return {}; });

route('GET', '/shift', () => db.shifts);
route('POST', '/shift', ({ body }) => { const s = { id: db.nextId++, ...body }; db.shifts.push(s); return s; });
route('GET', '/shift/roster/weekly', ({ q }) => {
  const start = DateTime.fromISO(q.get('startDate')!);
  const dept = Number(q.get('departmentId')) || null;
  return db.employees
    .filter((e: Employee) => e.isActive && e.assignments[0].clientId === Number(q.get('clientId')) && (!dept || e.assignments[0].departmentId === dept) && e.employeeTier === 'BPO_STAFF')
    .map((e: Employee) => ({ ...name(e), schedule: Array.from({ length: 7 }, (_, i) => onDay(e, start.plus({ days: i }))) }));
});
route('POST', '/shift/roster/bulk', ({ body }) => { body.forEach((c: Any) => db.roster.set(`${c.employeeId}:${c.date}`, { shiftId: c.shiftTypeId, isHoliday: c.isClientHoliday })); return {}; });
route('POST', '/shift/defaults', ({ body }) => { body.forEach((c: Any) => db.defaults.set(`${c.employeeId}:${c.dayOfWeek}`, c.shiftTypeId)); return {}; });
route('DELETE', '/shift/:id', ({ p }) => { db.shifts = db.shifts.filter((s: Any) => s.id !== Number(p[0])); return {}; });

const holidays = (year: number) => {
  if (!db.holidays.has(year)) db.holidays.set(year, HOLIDAYS.map(([label, md, type], i) => ({ id: year * 100 + i, name: label, date: `${year}-${md}`, type })));
  return db.holidays.get(year);
};
route('GET', '/holiday', ({ q }) => holidays(Number(q.get('year'))));
route('POST', '/holiday/upsert', ({ body }) => {
  const list = holidays(body.year);
  const found = list.find((h: Any) => h.name === body.name);
  if (found) found.date = body.date; else list.push({ id: db.nextId++, name: body.name, date: body.date, type: body.type });
  return {};
});
route('DELETE', '/holiday/:id', ({ p }) => { db.holidays.forEach((list: Any[], year: number) => db.holidays.set(year, list.filter((h) => h.id !== Number(p[0])))); return {}; });

const withPeople = (l: Any) => ({ ...l, employee: name(find(l.employeeId)), substitute: l.substituteId ? name(find(l.substituteId)) : null });
const leave = (id: string) => db.leaves.find((l: Any) => l.id === Number(id));
route('GET', '/leave/pending', () => db.leaves.filter((l: Any) => l.status === 'PENDING').map(withPeople));
route('GET', '/leave/history/:id', ({ p }) => db.leaves.filter((l: Any) => l.employeeId === Number(p[0])).map(withPeople).reverse());
route('GET', '/leave/balance/:id', ({ p }) => [['ANNUAL', 14], ['CASUAL', 7], ['SICK', 7], ['COMP_OFF', 2]].map(([leaveType, allocated], i) => {
  const days = (status: string) => db.leaves.filter((l: Any) => l.employeeId === Number(p[0]) && l.leaveType === leaveType && l.status === status).reduce((t: number, l: Any) => t + l.totalDays, 0);
  return { id: i + 1, leaveType, allocated, used: days('APPROVED'), pending: days('PENDING') };
}));
route('GET', '/leave/calculate', ({ q }) => {
  const days = DateTime.fromISO(q.get('endDate')!).diff(DateTime.fromISO(q.get('startDate')!), 'days').days + 1;
  return { deductibleDays: Math.max(0, Math.round(days)) };
});
route('POST', '/leave/request', ({ body }) => {
  db.leaves.unshift({ id: db.nextId++, employeeId: Number(body.employeeId), leaveType: body.leaveType, startDate: body.startDate, endDate: body.endDate || body.startDate, totalDays: Number(body.totalDays) || 1, reason: body.reason, substituteId: Number(body.substituteId) || null, status: 'PENDING', appliedOn: DateTime.now().toISO() });
  return {};
});
route('PATCH', '/leave/:id/approve', ({ p }) => { leave(p[0]).status = 'APPROVED'; return {}; });
route('PATCH', '/leave/:id/reject', ({ p }) => { leave(p[0]).status = 'REJECTED'; return {}; });
route('PATCH', '/leave/:id/cancel', ({ p }) => { leave(p[0]).status = 'CANCELLED'; return {}; });
route('POST', '/leave/accrue', ({ q }) => ({ message: `Leave for ${q.get('year')} added for ${db.employees.length} people.` }));
route('POST', '/leave/credit-lil', () => ({ message: 'No worked holidays found in these dates.' }));

route('GET', '/attendance/reconciliation', ({ q }) => {
  const term = (q.get('search') ?? '').toLowerCase();
  const filter = q.get('filter');
  const rows = attendance(q.get('startDate')!, q.get('endDate')!).filter((r) =>
    `${r.employee.fullName} ${r.employee.epfNo}`.toLowerCase().includes(term) &&
    (filter === 'LATE' ? r.lateMins > 0 : filter === 'OVERTIME' ? r.otMins > 0 : filter === 'ANOMALY' ? !r.inTime || !r.outTime : true));
  const size = Number(q.get('limit')) || 15;
  const page = Number(q.get('page')) || 1;
  return { data: rows.slice((page - 1) * size, page * size), meta: { total: rows.length, page, totalPages: Math.max(1, Math.ceil(rows.length / size)) } };
});
route('POST', '/attendance/finalize', ({ body }) => { attendance(body.startDate, body.endDate).forEach((r) => { r.isFinalized = true; }); return {}; });
route('GET', '/attendance/report', ({ q }) => {
  const dept = Number(q.get('departmentId')) || null;
  return db.employees.filter((e: Employee) => e.employeeTier === 'BPO_STAFF' && (!dept || e.assignments[0].departmentId === dept)).map((e: Employee) => ({
    epfNo: e.epfNo, name: e.fullName, department: e.assignments[0].department.name, daysWorked: 20 + (e.id % 3), lateDays: e.id % 3, totalLateHrs: (e.id % 3) * 0.4, totalOtHrs: (e.id % 5) * 1.5,
  }));
});
route('POST', '/attendance/upload', () => ({ message: 'Sample file read. Nothing was uploaded.', processedRows: 0, skippedRows: 0 }));
route('PATCH', '/attendance/:id', ({ p, body }) => {
  db.attendance.forEach((rows: Any[]) => rows.forEach((r) => { if (r.id === Number(p[0])) Object.assign(r, { inTime: body.inTime || null, outTime: body.outTime || null, workHours: body.workHours || null, otMins: 0, lateMins: 0 }); }));
  return {};
});

route('GET', '/payroll/compensation', ({ q }) => db.employees
  .filter((e: Employee) => (q.get('tier') === 'EXECUTIVE' ? e.employeeTier !== 'BPO_STAFF' : e.employeeTier === 'BPO_STAFF'))
  .map((e: Employee) => ({ id: e.id, epfNo: e.epfNo, firstName: e.firstName, lastName: e.lastName, employeeTier: e.employeeTier, assignments: e.assignments, salaryPackage: db.packages.get(e.id), payComponents: db.pay.get(e.id) })));
route('POST', '/payroll/compensation/bulk', ({ body }) => {
  body.forEach(({ employeeId, components, ...rest }: Any) => { db.pay.set(employeeId, components); db.packages.set(employeeId, rest); });
  return {};
});
route('GET', '/payroll/components', () => db.components);
route('POST', '/payroll/components', ({ body }) => { db.components.push({ id: db.nextId++, ...body }); return {}; });
route('PATCH', '/payroll/components/:id', ({ p, body }) => { Object.assign(db.components.find((c: Any) => c.id === Number(p[0])), body); return {}; });
route('DELETE', '/payroll/components/:id', ({ p }) => { db.components = db.components.filter((c: Any) => c.id !== Number(p[0])); return {}; });
route('GET', '/payroll/config', () => db.payrollConfig);
route('PATCH', '/payroll/config', ({ body }) => Object.assign(db.payrollConfig, body));
route('GET', '/payroll/tax-slabs', () => db.taxSlabs);
route('(?:POST|PATCH|PUT)', '/payroll/tax-slabs', ({ body }) => { db.taxSlabs = body.slabs ?? body; return {}; });
route('GET', '/payroll/cycle-by-name', ({ q }) => {
  const month = DateTime.fromFormat((q.get('name') ?? '').replace(' Cycle', ''), 'MMMM yyyy');
  return cycleOf(Number(month.toFormat('yyyyLL')));
});
route('GET', '/payroll/cycle/:id', ({ p }) => { const cycle = cycleOf(Number(p[0])); return db.employees.filter((e: Employee) => e.employeeTier === 'BPO_STAFF').map((e: Employee) => payslip(e, cycle)); });
route('PATCH', '/payroll/cycle/:id/publish', ({ p }) => { db.published.add(Number(p[0])); return {}; });
route('GET', '/payroll/employee-slips/:id', ({ p }) => [1, 2, 3, 4, 5].map((n) => payslip(find(p[0]), cycleOf(Number(today().minus({ months: n }).toFormat('yyyyLL'))))));
route('POST', '/payroll/generate', () => ({ message: `Payroll worked out for ${db.employees.length} people.` }));
route('GET', '/payroll/advance-limit/:id', ({ p }) => { const max = Math.round(find(p[0]).basic * 0.5); return { maxLimit: max, availableBalance: max, history: [] }; });
route('GET', '/payroll/advances/pending', () => db.advances);
route('POST', '/payroll/advance', ({ body }) => { db.advances.unshift({ ...advance(db.nextId++, find(body.employeeId), Number(body.amount)), requestDate: body.requestDate ?? today().toISODate() }); return {}; });
route('PATCH', '/payroll/advance/:id/status', ({ p }) => { db.advances = db.advances.filter((a: Any) => a.id !== Number(p[0])); return {}; });
route('GET', '/loan', () => db.loans);
route('POST', '/loan', ({ body }) => {
  const principal = Number(body.principalAmount);
  const months = Number(body.totalMonths) || 12;
  db.loans.unshift({ id: db.nextId++, principalAmount: principal, totalMonths: months, monthsPaid: 0, monthlyInstallment: principal / months, remainingBalance: principal, status: 'PENDING_DOCUMENT', issuedDate: today().toISODate(), employeeId: Number(body.employeeId), employee: name(find(body.employeeId)), pauses: [] });
  return {};
});
route('POST', '/loan/:id/activate', ({ p }) => { db.loans.find((l: Any) => l.id === Number(p[0])).status = 'ACTIVE'; return {}; });
route('POST', '/loan/:id/pause', ({ p, body }) => { const l = db.loans.find((x: Any) => x.id === Number(p[0])); l.status = 'GRACE_PERIOD'; l.pauses.push(body); return {}; });
route('PATCH', '/loan/:id/status', ({ p, body }) => { db.loans.find((l: Any) => l.id === Number(p[0])).status = body.status; return {}; });

const T = '/api/v1/transport';
route('GET', `${T}/settings`, () => ({ ...db.transport }));
route('PUT', `${T}/settings`, ({ body }) => Object.assign(db.transport, body));
route('GET', `${T}/requests`, () => db.requests);
route('GET', `${T}/requests/my`, () => db.requests.filter((r: Any) => r.employeeId === ME).map((r: Any) => ({ ...r, trip: db.trips.find((t: Any) => t.id === r.tripId) ?? null })).reverse());
route('POST', `${T}/requests`, ({ body }) => {
  const e = find(ME);
  const row = { customDepartureTime: null, isOvertime: false, ...body, id: db.nextId++, employeeId: ME, employee: name(e), status: 'PENDING', shift: db.shifts.find((s: Any) => s.id === e.shiftId), locationAddress: body.locationAddress || e.home.name };
  db.requests.push(row);
  return row;
});
route('POST', `${T}/requests/manual`, ({ body }) => {
  const e = find(body.employeeId);
  db.requests.push({ id: db.nextId++, employeeId: e.id, employee: name(e), status: 'PENDING', direction: body.direction, isOvertime: !!body.isOvertime, customDepartureTime: body.customDepartureTime, shift: db.shifts.find((s: Any) => s.id === e.shiftId), locationLat: e.home.lat, locationLng: e.home.lng, locationAddress: body.locationAddress || e.home.name });
  return {};
});
route('GET', `${T}/trips`, () => db.trips);
route('POST', `${T}/trips/generate-clusters`, ({ body }) => planTrips(body.direction));
route('POST', `${T}/trips`, ({ body }) => makeTrip(db.requests.filter((r: Any) => body.requestIds.includes(r.id)), db.vehicles.find((v: Any) => v.id === body.vehicleId), db.drivers.find((d: Any) => d.id === body.driverId)));
route('PATCH', `${T}/trips/:id/status`, ({ p, body }) => { const t = db.trips.find((x: Any) => x.id === Number(p[0])); t.status = body.status; return t; });
route('DELETE', `${T}/trips/:id`, ({ p }) => {
  const t = db.trips.find((x: Any) => x.id === Number(p[0]));
  t?.requests.forEach((r: Any) => { r.status = 'PENDING'; r.tripId = null; });
  db.trips = db.trips.filter((x: Any) => x !== t);
  return {};
});
(['vehicles', 'drivers', 'vendors'] as const).forEach((kind) => {
  route('GET', `${T}/${kind}`, () => db[kind]);
  route('POST', `${T}/${kind}`, ({ body }) => { const row = { id: db.nextId++, maintenanceStatus: 'ACTIVE', complianceStatus: 'COMPLIANT', ...body }; db[kind].push(row); return row; });
  route('DELETE', `${T}/${kind}/:id`, ({ p }) => { db[kind] = db[kind].filter((x: Any) => x.id !== Number(p[0])); return {}; });
});

const json = (value: Any, status = 200) => new Response(JSON.stringify(value ?? {}), { status, headers: { 'Content-Type': 'application/json' } });

// Every request the app makes ends here. Nothing is ever passed on to a network.
export async function answer(input: RequestInfo | URL, init: RequestInit = {}) {
  const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'https://demo.invalid');
  const method = (init.method ?? 'GET').toUpperCase();
  let body: Any = {};
  if (typeof init.body === 'string') {
    try { body = JSON.parse(init.body); } catch { body = {}; }
  } else if (init.body instanceof FormData) body = Object.fromEntries(init.body as Any);
  await new Promise((done) => setTimeout(done, 90));
  for (const [verb, pattern, handler] of on) {
    const match = new RegExp(`^${verb}$`).test(method) && url.pathname.match(pattern);
    if (!match) continue;
    try {
      return json(await handler({ p: match.slice(1).map(decodeURIComponent), q: url.searchParams, body }));
    } catch (error) {
      return json({ message: (error as Error).message }, 400);
    }
  }
  if (method !== 'GET') return json({ message: 'This part is switched off in the demo.' }, 400);
  console.warn(`demo: no sample answer for ${url.pathname}`);
  return json([]);
}

resetData();
