export interface Member {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  memberNumber: string
  joinDate: string
  status: "active" | "inactive"
  savingsBalance: number
  loanBalance: number
  sharesBalance: number
  receiptNumber?: string
}

export interface Transaction {
  id: string
  memberId: string
  type: "deposit" | "withdrawal" | "loan_payment" | "share_purchase" | "loan_application"
  amount: number
  date: string
  status: "completed" | "pending" | "reversed"
  description: string
  receiptNumber?: string
}

export interface Staff {
  id: string
  firstName: string
  lastName: string
  email: string
  role: "admin" | "staff"
  status: "active" | "inactive"
  joinDate: string
}

export interface Loan {
  id: string
  memberId: string
  amount: number
  interestRate: number
  term: number
  monthlyPayment: number
  remainingBalance: number
  status: "active" | "completed" | "overdue"
  startDate: string
  endDate: string
}

export const mockMembers: Member[] = [
  {
    id: "1",
    firstName: "John",
    lastName: "Smith",
    email: "john.smith@email.com",
    phone: "(555) 123-4567",
    memberNumber: "MEM-10001",
    joinDate: "2023-01-15",
    status: "active",
    savingsBalance: 15420.5,
    loanBalance: 8500.0,
    sharesBalance: 5000.0,
  },
  {
    id: "2",
    firstName: "Sarah",
    lastName: "Johnson",
    email: "sarah.j@email.com",
    phone: "(555) 234-5678",
    memberNumber: "MEM-10002",
    joinDate: "2023-02-20",
    status: "active",
    savingsBalance: 22350.75,
    loanBalance: 0,
    sharesBalance: 10000.0,
  },
  {
    id: "3",
    firstName: "Michael",
    lastName: "Brown",
    email: "m.brown@email.com",
    phone: "(555) 345-6789",
    memberNumber: "MEM-10003",
    joinDate: "2023-03-10",
    status: "active",
    savingsBalance: 8975.25,
    loanBalance: 15000.0,
    sharesBalance: 2500.0,
  },
  {
    id: "4",
    firstName: "Emily",
    lastName: "Davis",
    email: "emily.davis@email.com",
    phone: "(555) 456-7890",
    memberNumber: "MEM-10004",
    joinDate: "2023-04-05",
    status: "active",
    savingsBalance: 31200.0,
    loanBalance: 12000.0,
    sharesBalance: 15000.0,
  },
  {
    id: "5",
    firstName: "Robert",
    lastName: "Wilson",
    email: "r.wilson@email.com",
    phone: "(555) 567-8901",
    memberNumber: "MEM-10005",
    joinDate: "2023-05-12",
    status: "inactive",
    savingsBalance: 5600.0,
    loanBalance: 0,
    sharesBalance: 1000.0,
  },
]

export const mockTransactions: Transaction[] = [
  {
    id: "TXN-001",
    memberId: "1",
    type: "deposit",
    amount: 500.0,
    date: "2024-12-15",
    status: "completed",
    description: "Monthly savings deposit",
  },
  {
    id: "TXN-002",
    memberId: "2",
    type: "withdrawal",
    amount: 200.0,
    date: "2024-12-14",
    status: "completed",
    description: "ATM withdrawal",
  },
  {
    id: "TXN-003",
    memberId: "3",
    type: "loan_payment",
    amount: 450.0,
    date: "2024-12-13",
    status: "completed",
    description: "Monthly loan payment",
  },
  {
    id: "TXN-004",
    memberId: "4",
    type: "share_purchase",
    amount: 1000.0,
    date: "2024-12-12",
    status: "pending",
    description: "Additional share purchase",
  },
  {
    id: "TXN-005",
    memberId: "1",
    type: "deposit",
    amount: 1500.0,
    date: "2024-12-11",
    status: "completed",
    description: "Payroll deposit",
  },
]

export const mockStaff: Staff[] = [
  {
    id: "STF-001",
    firstName: "Solomon",
    lastName: "Danso",
    email: "solomon.danso@apexfcu.com",
    role: "admin",
    status: "active",
    joinDate: "2022-01-10",
  },
  {
    id: "STF-002",
    firstName: "David",
    lastName: "Chen",
    email: "david.chen@apexfcu.com",
    role: "staff",
    status: "active",
    joinDate: "2022-06-15",
  },
  {
    id: "STF-003",
    firstName: "Maria",
    lastName: "Garcia",
    email: "maria.garcia@apexfcu.com",
    role: "staff",
    status: "active",
    joinDate: "2023-02-20",
  },
]

export const mockLoans: Loan[] = [
  {
    id: "LN-001",
    memberId: "1",
    amount: 10000.0,
    interestRate: 5.5,
    term: 24,
    monthlyPayment: 450.0,
    remainingBalance: 8500.0,
    status: "active",
    startDate: "2024-01-01",
    endDate: "2026-01-01",
  },
  {
    id: "LN-002",
    memberId: "3",
    amount: 20000.0,
    interestRate: 6.0,
    term: 36,
    monthlyPayment: 608.44,
    remainingBalance: 15000.0,
    status: "active",
    startDate: "2023-06-01",
    endDate: "2026-06-01",
  },
  {
    id: "LN-003",
    memberId: "4",
    amount: 15000.0,
    interestRate: 5.0,
    term: 48,
    monthlyPayment: 345.44,
    remainingBalance: 12000.0,
    status: "active",
    startDate: "2023-09-01",
    endDate: "2027-09-01",
  },
]
