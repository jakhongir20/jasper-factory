export interface Comment {
  id: string;
  author: string;
  role: "worker" | "supervisor" | "system";
  text: string;
  timestamp: string;
}

export interface ApplicationData {
  id: string;
  applicationId: string;
  customerName: string;
  createdDate: string;
  currentStatus: string;
  assignedWorker: string;
  lastUpdate: string;
  comments: Comment[];
}

export const statusFlow = [
  "Assembly",
  "Quality Check",
  "Packaging",
  "Shipping",
  "Completed",
];

export const mockTableData: ApplicationData[] = [
  {
    id: "1",
    applicationId: "APP-2024-001",
    customerName: "Acme Manufacturing",
    createdDate: "2024-11-15",
    currentStatus: "Assembly",
    assignedWorker: "John Smith",
    lastUpdate: "2024-12-01 09:30",
    comments: [
      {
        id: "c1",
        author: "System",
        role: "system",
        text: "Application created",
        timestamp: "2024-11-15 10:00",
      },
    ],
  },
  {
    id: "2",
    applicationId: "APP-2024-003",
    customerName: "Global Solutions Ltd",
    createdDate: "2024-11-20",
    currentStatus: "Assembly",
    assignedWorker: "Emily Davis",
    lastUpdate: "2024-12-01 08:15",
    comments: [
      {
        id: "c2",
        author: "System",
        role: "system",
        text: "Application created",
        timestamp: "2024-11-20 07:30",
      },
    ],
  },
  {
    id: "3",
    applicationId: "APP-2024-006",
    customerName: "Metro Manufacturing",
    createdDate: "2024-11-26",
    currentStatus: "Quality Check",
    assignedWorker: "Jessica Taylor",
    lastUpdate: "2024-12-01 07:45",
    comments: [
      {
        id: "c3",
        author: "System",
        role: "system",
        text: "Application created",
        timestamp: "2024-11-26 09:00",
      },
      {
        id: "c4",
        author: "Jessica Taylor",
        role: "worker",
        text: "Assembly completed, moving to QC",
        timestamp: "2024-12-01 07:45",
      },
    ],
  },
  {
    id: "4",
    applicationId: "APP-2024-009",
    customerName: "Stellar Components",
    createdDate: "2024-11-29",
    currentStatus: "Assembly",
    assignedWorker: "Kevin Martinez",
    lastUpdate: "2024-12-01 06:30",
    comments: [
      {
        id: "c5",
        author: "System",
        role: "system",
        text: "Application created",
        timestamp: "2024-11-29 14:00",
      },
    ],
  },
  {
    id: "5",
    applicationId: "APP-2024-011",
    customerName: "Fusion Fabrication",
    createdDate: "2024-12-01",
    currentStatus: "Packaging",
    assignedWorker: "Brian Thompson",
    lastUpdate: "2024-12-01 09:00",
    comments: [
      {
        id: "c6",
        author: "System",
        role: "system",
        text: "Application created",
        timestamp: "2024-12-01 08:00",
      },
    ],
  },
  {
    id: "6",
    applicationId: "APP-2024-012",
    customerName: "Velocity Manufacturing",
    createdDate: "2024-12-01",
    currentStatus: "Assembly",
    assignedWorker: "Nicole White",
    lastUpdate: "2024-12-01 09:15",
    comments: [
      {
        id: "c7",
        author: "System",
        role: "system",
        text: "Application created",
        timestamp: "2024-12-01 09:15",
      },
    ],
  },
];
