export interface FieldAssignmentMember {
  id: string;
  employeeId: string;
  employeeNumber: string;
  employeeName: string;
  responsibility: string | null;
  status: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface FieldAssignment {
  id: string;
  assignmentNumber: string;
  title: string;
  description: string | null;
  locationId: string;
  locationCode: string;
  locationName: string;
  startDate: string;
  endDate: string;
  priority: string;
  status: string;
  createdByUserId: string | null;
  members: FieldAssignmentMember[];
  createdAt: string;
  updatedAt: string | null;
}

export interface FieldAssignmentQuery {
  search?: string;
  locationId?: string;
  status?: string;
  priority?: string;
  startDateFrom?: string;
  startDateTo?: string;
}

export interface CreateFieldAssignmentRequest {
  assignmentNumber: string;
  title: string;
  description: string | null;
  locationId: string;
  startDate: string;
  endDate: string;
  priority: string;
}

export interface UpdateFieldAssignmentRequest {
  title: string;
  description: string | null;
  locationId: string;
  startDate: string;
  endDate: string;
  priority: string;
}


export interface EmployeeOption {
  id: string;
  employeeNumber: string;
  fullName: string;
  email: string | null;
  phoneNumber: string | null;
  position: string | null;
  department: string | null;
  hireDate: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface AddFieldAssignmentMemberRequest {
  employeeId: string;
  responsibility: string | null;
}
export interface UpdateFieldAssignmentStatusRequest { 
  status: string;
}