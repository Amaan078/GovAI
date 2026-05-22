export type Application = {
  id: string;
  name: string;
  description: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low' | 'Pending';
  department: string;
  summary: string;
  createdAt: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  adminNotes?: string;
  email?: string;
  phone?: string;
  location?: string;
  documentUrl?: string;
};

export type Citizen = {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  registeredAt: string;
  status: 'Active' | 'Inactive';
};
