export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  errorCode?: string;
  data: T;
  errors?: ApiFieldError[];
  timestamp?: string;
}

export interface ApiPagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
}

export interface SpringPage<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface UserSummary {
  id: number;
  email: string;
  fullName: string;
  role: string;
  avatar?: string;
  roles: string[];
}

export interface LoginResponse {
  accessToken: string;
  token?: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: UserSummary;
}

export interface RegisterResponse {
  userId: number;
  email: string;
  fullName: string;
  role: string;
}

export interface PreOrderCreateRequest {
  fullName: string;
  phone: string;
  email: string;
  color?: string;
  scooterModel?: string;
  content?: string;
  depositAmount?: number;
}

export interface PreOrderResponse {
  id: string;
  preorderId: string;
  numericId?: number;
  accountCreated?: boolean;
  fullName: string;
  phone: string;
  email: string;
  color?: string;
  scooterModel?: string;
  status: string;
  depositAmountFormatted?: string;
  redirectLoginUrl?: string;
  createdAt?: string;
}

export type ClaimStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "COMPLETED";

export interface WarrantyClaimDto {
  id: number;
  claimNumber?: string;
  status: ClaimStatus;
  failureDescription?: string;
  diagnosisNotes?: string;
  rejectionReason?: string;
  serviceCenter?: string;
  mileageAtClaim?: number;
  totalCost?: number;
  createdAt?: string;
  vehicle?: {
    id: number;
    vin?: string;
    model?: string;
    licensePlate?: string;
  };
}

export interface ServiceCampaignDto {
  id: number;
  campaignCode?: string;
  title?: string;
  name?: string;
  description?: string;
  status?: string;
  affectedModels?: string;
  startDate?: string;
  endDate?: string;
}

export interface InventoryItemDto {
  id: number;
  quantity?: number;
  minThreshold?: number;
  location?: string;
  serviceCenter?: string;
  part?: {
    id: number;
    partNumber?: string;
    name?: string;
    category?: string;
    unitPrice?: number;
    active?: boolean;
  };
}
