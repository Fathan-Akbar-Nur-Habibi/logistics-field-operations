export interface CrewSchedule {
  id: string;

  employeeId: string;
  employeeNumber: string;
  employeeName: string;

  shiftId: string;
  shiftCode: string;
  shiftName: string;
  startTime: string;
  endTime: string;

  locationId: string;
  locationCode: string;
  locationName: string;

  workDate: string;
  status: string;
  notes: string | null;

  createdAt: string;
  updatedAt: string | null;
}

export interface CreateCrewScheduleRequest {
  employeeId: string;
  shiftId: string;
  locationId: string;
  workDate: string;
  notes?: string | null;
}

export interface CrewShiftOption {
  id: string;
  code: string;
  name: string;
  startTime: string;
  endTime: string;
  description: string | null;
  isActive: boolean;
}

export interface UpdateCrewScheduleRequest {
  employeeId: string;
  shiftId: string;
  locationId: string;
  workDate: string;
  status: string;
  notes?: string | null;
}
