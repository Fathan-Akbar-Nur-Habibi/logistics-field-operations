export interface Employee {
  id: string;
  employeeNumber: string;
  fullName: string;
  email: string | null;
  phoneNumber: string | null;
  position: string;
  department: string;
  hireDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface EmployeeQuery {
  search?: string;
  department?: string;
  position?: string;
  isActive?: boolean;
}
export interface CreateEmployeeRequest {
  employeeNumber: string;
  fullName: string;
  email?: string | null;
  phoneNumber?: string | null;
  position: string;
  department: string;
  hireDate: string;
  isActive: boolean;
}
export interface UpdateEmployeeRequest {
  fullName: string;
  email: string | null;
  phoneNumber: string | null;
  position: string;
  department: string;
  hireDate: string;
  isActive: boolean;
}