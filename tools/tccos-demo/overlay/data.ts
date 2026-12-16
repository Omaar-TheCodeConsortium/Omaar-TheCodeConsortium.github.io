// Sample data for the TCC OS demo. Every person, number and address here is sample data.
// Dates are worked out from today, so the demo never looks out of date.
import { DateTime } from 'luxon';

export const today = () => DateTime.now().startOf('day');
const monday = () => today().startOf('week');

export const CLIENTS = [
  { id: 1, name: 'Head Office', clientType: 'CORE', departments: [[11, 'Operations'], [12, 'People and Payroll'], [13, 'Transport']] },
  { id: 2, name: 'UK Retail Support', clientType: 'BPO_CLIENT', departments: [[21, 'Voice'], [22, 'Live Chat']] },
  { id: 3, name: 'US Telecom Support', clientType: 'BPO_CLIENT', departments: [[31, 'Night Voice'], [32, 'Back Office']] },
  { id: 4, name: 'AU Energy Support', clientType: 'BPO_CLIENT', departments: [[41, 'Billing'], [42, 'Outages']] },
];

export const SHIFTS = [
  { id: 1, name: 'Early 06:00', startTime: '06:00', endTime: '14:00', anchorTimezone: 'Asia/Colombo' },
  { id: 2, name: 'UK Day', startTime: '08:00', endTime: '16:30', anchorTimezone: 'Europe/London' },
  { id: 3, name: 'UK Evening', startTime: '13:00', endTime: '21:00', anchorTimezone: 'Europe/London' },
  { id: 4, name: 'US Night', startTime: '09:00', endTime: '17:00', anchorTimezone: 'US/Eastern' },
  { id: 5, name: 'AU Morning', startTime: '08:30', endTime: '16:30', anchorTimezone: 'Australia/Sydney' },
  { id: 6, name: 'Office Hours', startTime: '08:30', endTime: '17:30', anchorTimezone: 'Asia/Colombo' },
];

export const ROLES = [
  { id: 1, title: 'General Manager', level: 5 },
  { id: 2, title: 'Operations Manager', level: 4 },
  { id: 3, title: 'HR Manager', level: 4 },
  { id: 4, title: 'Team Leader', level: 3 },
  { id: 5, title: 'Payroll Executive', level: 2 },
  { id: 6, title: 'Transport Coordinator', level: 2 },
  { id: 7, title: 'Senior Support Agent', level: 2 },
  { id: 8, title: 'Support Agent', level: 1 },
];

// [first, last, gender, client, department, role, reports to, usual shift, basic pay, home]
type Row = [string, string, 'Male' | 'Female', number, number, number, number | null, number, number, [string, number, number]];
const PEOPLE: Row[] = [
  ['Ruwan', 'Jayasinghe', 'Male', 1, 11, 1, null, 6, 420000, ['Colombo 07', 6.9061, 79.8687]],
  ['Shalini', 'Perera', 'Female', 2, 21, 2, 1, 2, 265000, ['Nugegoda', 6.8721, 79.8883]],
  ['Imran', 'Cader', 'Male', 3, 31, 2, 1, 4, 270000, ['Dehiwala', 6.8511, 79.8659]],
  ['Nadeesha', 'Fernando', 'Female', 1, 12, 3, 1, 6, 250000, ['Rajagiriya', 6.9094, 79.8943]],
  ['Kasun', 'Wickramage', 'Male', 2, 21, 4, 2, 2, 165000, ['Maharagama', 6.8484, 79.9265]],
  ['Tharushi', 'Silva', 'Female', 2, 22, 4, 2, 3, 162000, ['Battaramulla', 6.9022, 79.9177]],
  ['Arjun', 'Selvaraj', 'Male', 3, 31, 4, 3, 4, 170000, ['Wellawatte', 6.8745, 79.8606]],
  ['Melissa', 'de Zoysa', 'Female', 4, 41, 4, 2, 5, 164000, ['Mount Lavinia', 6.8378, 79.8667]],
  ['Dilini', 'Rathnayake', 'Female', 2, 21, 7, 5, 2, 112000, ['Malabe', 6.9041, 79.9547]],
  ['Sahan', 'Gunawardena', 'Male', 2, 21, 8, 5, 2, 84000, ['Kottawa', 6.8412, 79.9654]],
  ['Fathima', 'Rizna', 'Female', 2, 21, 8, 5, 3, 82000, ['Maradana', 6.9289, 79.8669]],
  ['Nuwan', 'Bandara', 'Male', 2, 21, 8, 5, 3, 80000, ['Kadawatha', 7.0013, 79.9536]],
  ['Ishara', 'Dissanayake', 'Female', 2, 22, 7, 6, 2, 108000, ['Kelaniya', 6.9553, 79.9217]],
  ['Pradeep', 'Kumara', 'Male', 2, 22, 8, 6, 3, 81000, ['Wattala', 6.9893, 79.8925]],
  ['Yasmin', 'Haniffa', 'Female', 3, 31, 7, 7, 4, 124000, ['Kolonnawa', 6.9297, 79.8889]],
  ['Chamara', 'Liyanage', 'Male', 3, 31, 8, 7, 4, 96000, ['Homagama', 6.8433, 80.0032]],
  ['Sanduni', 'Alwis', 'Female', 3, 31, 8, 7, 4, 95000, ['Piliyandala', 6.8018, 79.9227]],
  ['Vikram', 'Nadarajah', 'Male', 3, 32, 8, 7, 4, 93000, ['Kotahena', 6.9465, 79.8608]],
  ['Hansani', 'Weerasinghe', 'Female', 4, 41, 7, 8, 5, 110000, ['Boralesgamuwa', 6.8409, 79.9011]],
  ['Roshan', 'Mendis', 'Male', 4, 41, 8, 8, 5, 79000, ['Moratuwa', 6.7735, 79.8825]],
  ['Amaya', 'Gamage', 'Female', 4, 42, 8, 8, 5, 79000, ['Ragama', 7.0303, 79.9167]],
  ['Dinesh', 'Rodrigo', 'Male', 4, 42, 8, 8, 5, 78000, ['Ja-Ela', 7.0744, 79.8919]],
  ['Thisara', 'Peiris', 'Male', 1, 12, 5, 4, 6, 128000, ['Pannipitiya', 6.8467, 79.9489]],
  ['Anjali', 'Wijesuriya', 'Female', 1, 13, 6, 4, 6, 118000, ['Kohuwala', 6.8667, 79.8846]],
];

const clientOf = (id: number) => CLIENTS.find((c) => c.id === id)!;
const roleOf = (id: number) => ROLES.find((r) => r.id === id)!;
const pad = (n: number, size = 3) => String(n).padStart(size, '0');

export function makeEmployees() {
  return PEOPLE.map(([firstName, lastName, gender, clientId, departmentId, roleId, reportsToId, shiftId, basic, home], i) => {
    const id = i + 1;
    const client = clientOf(clientId);
    const department = client.departments.find(([d]) => d === departmentId)!;
    const role = roleOf(roleId);
    const start = today().minus({ months: 6 + ((i * 7) % 40), days: (i * 3) % 20 });
    const probation = id === 14 || id === 22;
    const missing = id === 12 ? ['POLICE_REPORT', 'GRAMA_NILADHARI'] : id === 20 ? ['EDUCATION_CERTIFICATES'] : [];
    return {
      id,
      firstName,
      lastName,
      fullName: `${firstName} ${lastName}`,
      epfNo: `EPF-${1000 + id}`,
      isActive: true,
      gender,
      basic,
      shiftId,
      reportsToId: reportsToId as number | null,
      home: { name: home[0], lat: home[1], lng: home[2] },
      offboarding: id === 18 ? { status: 'SERVING_NOTICE' } : null,
      employmentType: probation ? 'PROBATION' : 'PERMANENT',
      employeeTier: role.level === 5 ? 'EXECUTIVE' : role.level === 4 ? 'MANAGEMENT' : 'BPO_STAFF',
      profilePicture: null,
      isEligibleForLIL: true,
      nicNumber: `SAMPLE-${pad(id)}`,
      emailAddress: `${firstName.toLowerCase()}@example.com`,
      contactNumber: `+94 00 000 0${pad(id)}`,
      emergencyContact: `+94 00 111 0${pad(id)}`,
      bankBranchObj: { branchName: 'Sample Branch', swiftCode: 'SAMPLELX', bank: { name: 'Sample Bank' } },
      accountNumber: `0000 0000 ${pad(id, 4)}`,
      dateOfBirth: `${1984 + (i % 16)}-${pad((i % 12) + 1, 2)}-${pad((i % 27) + 1, 2)}T00:00:00.000Z`,
      maritalStatus: i % 3 === 0 ? 'Married' : 'Single',
      bloodGroup: ['O+', 'A+', 'B+', 'AB+'][i % 4],
      currentAddress: `Sample Road, ${home[0]}`,
      permanentAddress: `Sample Road, ${home[0]}`,
      candidate: null,
      skills: [],
      assignments: [
        {
          id: 500 + id,
          clientId,
          departmentId,
          designationId: roleId,
          client: { id: clientId, name: client.name },
          department: { id: departmentId, name: department[1] as string },
          designation: role,
          startDate: start.toISO(),
          endDate: null as string | null,
          changeType: 'JOINING',
          notes: null as string | null,
          isCurrent: true,
        },
      ],
      documents: ['NIC_COPY', 'BIRTH_CERTIFICATE', 'EDUCATION_CERTIFICATES', 'POLICE_REPORT', 'GRAMA_NILADHARI', 'APPOINTMENT_LETTER'].map((documentType, d) => ({
        id: id * 100 + d,
        documentType,
        status: missing.includes(documentType) ? 'MISSING' : 'VERIFIED',
        filePath: missing.includes(documentType) ? null : 'sample.pdf',
      })),
      disciplinary: [] as any[],
    };
  });
}
export type Employee = ReturnType<typeof makeEmployees>[number];

export function makeLeaves() {
  const w = monday();
  // The next working day drives the story the demo tells, so it always falls in the week on screen.
  const day = (n: number) => w.plus({ days: n }).toISODate()!;
  const row = (id: number, employeeId: number, leaveType: string, from: number, to: number, reason: string, substituteId: number | null, status: string, hoursAgo: number) => ({
    id,
    employeeId,
    leaveType,
    startDate: day(from),
    endDate: day(to),
    totalDays: to - from + 1,
    reason,
    substituteId,
    status,
    appliedOn: DateTime.now().minus({ hours: hoursAgo }).toISO()!,
  });
  return [
    row(1, 9, 'ANNUAL', 3, 4, 'Sister’s wedding in Kandy', 10, 'PENDING', 3),
    row(2, 20, 'CASUAL', 9, 9, 'Moving house', 22, 'PENDING', 20),
    row(3, 15, 'ANNUAL', 14, 18, 'Family trip', 16, 'PENDING', 27),
    row(4, 13, 'SICK', 1, 1, 'Fever', null, 'APPROVED', 60),
    row(5, 17, 'ANNUAL', 2, 4, 'Travelling home', 16, 'APPROVED', 220),
    row(6, 9, 'CASUAL', -20, -20, 'Bank appointment', 11, 'APPROVED', 600),
    row(7, 9, 'ANNUAL', -60, -57, 'Holiday', 10, 'APPROVED', 1700),
    row(8, 4, 'ANNUAL', -33, -32, 'School event', 23, 'APPROVED', 900),
    row(9, 4, 'CASUAL', 11, 11, 'Personal', 23, 'PENDING', 5),
  ];
}

export const COMPONENTS = [
  { id: 1, name: 'Basic Salary', type: 'EARNING', frequency: 'RECURRING', isBasic: true, isEpfEligible: true, isTaxable: true, taxCategory: 'REGULAR_PROFIT', isProrated: true },
  { id: 2, name: 'Fixed Allowance', type: 'EARNING', frequency: 'RECURRING', isBasic: false, isEpfEligible: false, isTaxable: true, taxCategory: 'REGULAR_PROFIT', isProrated: true },
  { id: 3, name: 'Night Allowance', type: 'EARNING', frequency: 'RECURRING', isBasic: false, isEpfEligible: false, isTaxable: true, taxCategory: 'REGULAR_PROFIT', isProrated: false },
  { id: 4, name: 'Attendance Bonus', type: 'EARNING', frequency: 'ONE_OFF', isBasic: false, isEpfEligible: false, isTaxable: true, taxCategory: 'LUMP_SUM', isProrated: false },
  { id: 5, name: 'Meal Deduction', type: 'DEDUCTION', frequency: 'RECURRING', isBasic: false, isEpfEligible: false, isTaxable: false, taxCategory: 'EXEMPT', isProrated: false },
];

export const payOf = (e: Employee) => [
  { payComponentId: 1, amount: e.basic },
  { payComponentId: 2, amount: Math.round((e.basic * 0.18) / 500) * 500 },
  { payComponentId: 3, amount: e.shiftId === 4 ? 18000 : 0 },
  { payComponentId: 4, amount: e.id % 4 === 0 ? 0 : 7500 },
  { payComponentId: 5, amount: e.employeeTier === 'BPO_STAFF' ? 3500 : 0 },
];

export const HOLIDAYS: [string, string, string][] = [
  ['Tamil Thai Pongal Day', '01-15', 'STATUTORY'],
  ['National Day (Independence Day)', '02-04', 'STATUTORY'],
  ['Day prior to Sinhala & Tamil New Year', '04-13', 'STATUTORY'],
  ['Sinhala & Tamil New Year Day', '04-14', 'STATUTORY'],
  ["May Day (International Workers' Day)", '05-01', 'STATUTORY'],
  ['Christmas Day', '12-25', 'STATUTORY'],
];

export const HQ = { lat: 6.9171, lng: 79.8556 };

export const VEHICLES = [
  { id: 1, registrationNo: 'DEMO-101', type: 'VAN', capacity: 8, maintenanceStatus: 'ACTIVE', vendorId: null, vendor: null },
  { id: 2, registrationNo: 'DEMO-102', type: 'VAN', capacity: 8, maintenanceStatus: 'ACTIVE', vendorId: null, vendor: null },
  { id: 3, registrationNo: 'DEMO-103', type: 'MINIBUS', capacity: 14, maintenanceStatus: 'ACTIVE', vendorId: 1, vendor: { id: 1, name: 'Sample Transport Co.' } },
];
export const DRIVERS = [
  { id: 1, name: 'Sunil Perera', licenseNumber: 'SAMPLE-01', contactNumber: '+94 00 222 0001', complianceStatus: 'COMPLIANT' },
  { id: 2, name: 'Mohamed Farook', licenseNumber: 'SAMPLE-02', contactNumber: '+94 00 222 0002', complianceStatus: 'COMPLIANT' },
  { id: 3, name: 'Ajith Fernando', licenseNumber: 'SAMPLE-03', contactNumber: '+94 00 222 0003', complianceStatus: 'COMPLIANT' },
];
