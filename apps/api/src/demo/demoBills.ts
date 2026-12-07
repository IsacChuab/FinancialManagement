import dayjs from 'dayjs';
import type { BillStatus, BillType } from '@isac-chuab/financial-shared';

type DemoBill = {
  name: string;
  type: BillType;
  amount: number;
  status: BillStatus;
  dueDay?: number;
  currentInstallment?: number;
  totalInstallments?: number;
};

const ORDER_STEP = 10_000;

const DEMO_BILLS: DemoBill[] = [
  { name: 'Rent', type: 'vital', amount: 1450, status: 'paid', dueDay: 5 },
  { name: 'Electricity', type: 'vital', amount: 92.4, status: 'pending', dueDay: 12 },
  { name: 'Internet', type: 'vital', amount: 59.9, status: 'pending', dueDay: 18 },
  { name: 'Gym membership', type: 'vital', amount: 45, status: 'late', dueDay: 2 },
  { name: 'Streaming services', type: 'vital', amount: 27.98, status: 'paid', dueDay: 8 },
  {
    name: 'New laptop',
    type: 'credit',
    amount: 1800,
    status: 'pending',
    dueDay: 15,
    currentInstallment: 4,
    totalInstallments: 12,
  },
  {
    name: 'Sofa',
    type: 'credit',
    amount: 960,
    status: 'paid',
    dueDay: 10,
    currentInstallment: 2,
    totalInstallments: 6,
  },
  {
    name: 'Flight tickets',
    type: 'credit',
    amount: 620,
    status: 'pending',
    dueDay: 22,
    currentInstallment: 1,
    totalInstallments: 4,
  },
  { name: 'Groceries', type: 'debit', amount: 312.75, status: 'paid' },
  { name: 'Dinner with friends', type: 'debit', amount: 84.5, status: 'paid' },
  { name: 'Pharmacy', type: 'debit', amount: 38.2, status: 'paid' },
];

const toDueDate = (dueDay?: number) => {
  if (!dueDay) {
    return undefined;
  }

  return dayjs().startOf('month').date(dueDay).toDate();
};

const toInstallmentValue = (bill: DemoBill) => {
  if (!bill.totalInstallments) {
    return undefined;
  }

  return Math.round((bill.amount / bill.totalInstallments) * 100) / 100;
};

export const buildDemoBills = (userId: string) =>
  DEMO_BILLS.map((bill, index) => ({
    userId,
    name: bill.name,
    type: bill.type,
    amount: bill.amount,
    status: bill.status,
    dueDate: toDueDate(bill.dueDay),
    currentInstallment: bill.currentInstallment,
    totalInstallments: bill.totalInstallments,
    valueInstallment: toInstallmentValue(bill),
    order: (index + 1) * ORDER_STEP,
    isActive: true,
  }));
