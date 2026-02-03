# 🧠 ROOT FIRESTORE STRUCTURE (FINAL)

```
/users
/roles
/permissions
/auditLogs
/systemConfig

/academics
  /students
  /teachers
  /departments
  /programs
  /courses
  /sections
  /enrollments
  /attendance
  /grades
  /transcripts
  /classLeaders

/admissions
  /applications
  /documents
  /offers

/exams
  /examSchedules
  /examResults

/research
  /projects
  /grants
  /publications
  /ethics
  /reviews

/hr
  /employees
  /positions
  /contracts
  /leaves
  /payroll
  /performance
  /training

/finance
  /feeStructures
  /studentFees
  /payments
  /scholarships
  /budgets
  /vendors
  /expenses

/library
  /books
  /copies
  /borrowings
  /fines

/assets
  /buildings
  /rooms
  /equipment
  /maintenance
  /inventory

/hostel
  /hostels
  /rooms
  /allocations
  /complaints
  /fees
  /visitors

/transport
  /vehicles
  /routes
  /stops
  /assignments
  /fuelLogs
  /incidents

/announcements
/notifications
```

---

# 🔐 ACCESS & IDENTITY

### `/users/{uid}`

```ts
export interface User {
  uid: string;
  email: string;
  fullName: string;
  roles: string[]; // ADMIN, STUDENT, HR, FINANCE...
  profileImage?: string;
  isActive: boolean;
  isApproved: boolean;
  createdAt: any;
}
```

### `/roles/{roleId}`

```ts
export interface Role {
  id: string;
  name: string;
  description: string;
}
```

### `/permissions/{permissionId}`

```ts
export interface Permission {
  id: string;
  key: string; // e.g. "student.read"
  description: string;
}
```

---

# 🎓 ACADEMICS (CORE)

### Students

```ts
export interface Student {
  id: string;
  userId: string;
  studentNumber: string;
  programId: string;
  departmentId: string;
  admissionYear: number;
  status: "active" | "suspended" | "graduated";
  gpa: number;
}
```

### Teachers

```ts
export interface Teacher {
  id: string;
  userId: string;
  departmentId: string;
  rank: "Lecturer" | "Assistant Professor" | "Associate Professor" | "Professor";
  hireDate: any;
}
```

### Departments

```ts
export interface Department {
  id: string;
  name: string;
  faculty: string;
  headId?: string;
}
```

### Programs

```ts
export interface Program {
  id: string;
  name: string;
  degree: "Diploma" | "Bachelors" | "Masters" | "PhD";
  departmentId: string;
  durationYears: number;
}
```

### Courses

```ts
export interface Course {
  id: string;
  code: string;
  title: string;
  creditHours: number;
  departmentId: string;
}
```

### Sections (Course Offering)

```ts
export interface Section {
  id: string;
  courseId: string;
  semester: string;
  year: number;
  teacherId: string;
  roomId?: string;
}
```

### Enrollment

```ts
export interface Enrollment {
  id: string;
  studentId: string;
  sectionId: string;
  status: "enrolled" | "dropped" | "completed";
}
```

### Attendance

```ts
export interface Attendance {
  id: string;
  enrollmentId: string;
  date: any;
  status: "present" | "absent" | "late";
}
```

### Grades

```ts
export interface Grade {
  id: string;
  enrollmentId: string;
  score: number;
  letterGrade: string;
  gradePoint: number;
}
```

### Transcript

```ts
export interface Transcript {
  id: string;
  studentId: string;
  issuedAt: any;
  cumulativeGpa: number;
}
```

### Class Leader

```ts
export interface ClassLeader {
  id: string;
  studentId: string;
  sectionId: string;
  assignedBy: string;
  assignedAt: any;
}
```

---

# 📝 ADMISSIONS

```ts
export interface AdmissionApplication {
  id: string;
  applicantName: string;
  programId: string;
  status: "pending" | "accepted" | "rejected";
  submittedAt: any;
}
```

---

# 🧪 EXAMS

```ts
export interface ExamSchedule {
  id: string;
  sectionId: string;
  date: any;
  roomId: string;
}
```

```ts
export interface ExamResult {
  id: string;
  studentId: string;
  sectionId: string;
  score: number;
}
```

---

# 🔬 RESEARCH MANAGEMENT

```ts
export interface ResearchProject {
  id: string;
  title: string;
  departmentId: string;
  principalInvestigatorId: string;
  budget: number;
  status: "ongoing" | "completed";
}
```

```ts
export interface Publication {
  id: string;
  projectId: string;
  title: string;
  journal: string;
  year: number;
}
```

```ts
export interface Grant {
  id: string;
  sponsor: string;
  amount: number;
  status: "applied" | "approved" | "rejected";
}
```

---

# 🧑‍💼 HR MANAGEMENT

```ts
export interface Employee {
  id: string;
  userId: string;
  departmentId: string;
  positionId: string;
  employmentType: "permanent" | "contract";
}
```

```ts
export interface Position {
  id: string;
  title: string;
  salaryGrade: string;
}
```

```ts
export interface Leave {
  id: string;
  employeeId: string;
  type: string;
  startDate: any;
  endDate: any;
  status: "pending" | "approved" | "rejected";
}
```

```ts
export interface Payroll {
  id: string;
  employeeId: string;
  month: string;
  basicSalary: number;
  allowances: number;
  deductions: number;
  netPay: number;
}
```

---

# 💰 FINANCE

```ts
export interface FeeStructure {
  id: string;
  programId: string;
  semester: string;
  amount: number;
}
```

```ts
export interface StudentFee {
  id: string;
  studentId: string;
  semester: string;
  amount: number;
  paid: boolean;
}
```

```ts
export interface Payment {
  id: string;
  payerId: string;
  amount: number;
  method: "cash" | "bank" | "mobile";
  paidAt: any;
}
```

```ts
export interface Budget {
  id: string;
  departmentId: string;
  fiscalYear: string;
  allocated: number;
}
```

---

# 📚 LIBRARY

```ts
export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
}
```

```ts
export interface Borrowing {
  id: string;
  bookId: string;
  userId: string;
  dueDate: any;
  returned: boolean;
}
```

---

# 🏢 ASSET MANAGEMENT

```ts
export interface Building {
  id: string;
  name: string;
  campus: string;
  floors: number;
  status: "active" | "under_renovation" | "closed";
}
```

```ts
export interface Room {
  id: string;
  buildingId: string;
  roomNumber: string;
  type: "classroom" | "lab" | "office" | "auditorium";
  capacity: number;
}
```

```ts
export interface Equipment {
  id: string;
  name: string;
  category: string;
  cost: number;
  status: "working" | "faulty" | "disposed";
}
```

```ts
export interface Maintenance {
  id: string;
  assetId: string;
  description: string;
  maintenanceDate: any;
  cost: number;
}
```

---

# 🏠 HOSTEL

```ts
export interface Hostel {
  id: string;
  name: string;
  gender: "male" | "female" | "mixed";
  capacity: number;
}
```

```ts
export interface HostelRoom {
  id: string;
  hostelId: string;
  roomNumber: string;
  capacity: number;
}
```

```ts
export interface HostelAllocation {
  id: string;
  studentId: string;
  hostelRoomId: string;
  bedNumber: number;
}
```

---

# 🚌 TRANSPORT

```ts
export interface Vehicle {
  id: string;
  plateNumber: string;
  capacity: number;
  status: "active" | "maintenance" | "retired";
}
```

```ts
export interface Route {
  id: string;
  name: string;
  vehicleId: string;
}
```

```ts
export interface TransportAssignment {
  id: string;
  userId: string;
  routeId: string;
}
```

```ts
export interface FuelLog {
  id: string;
  vehicleId: string;
  liters: number;
  cost: number;
}
```

---

# 📢 SYSTEM

```ts
export interface Announcement {
  id: string;
  title: string;
  content: string;
  createdAt: any;
}
```

```ts
export interface Notification {
  id: string;
  userId: string;
  content: string;
  isRead: boolean;
}
```

```ts
export interface AuditLog {
  id: string;
  actorId: string;
  action: string;
  timestamp: any;
}
```