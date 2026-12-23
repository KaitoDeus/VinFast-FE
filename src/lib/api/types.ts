export interface ApiFieldError {
  field: string;
  reason?: string;
  message?: string;
}

export interface ApiPagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  errorCode?: string;
  data: T;
  pagination?: ApiPagination;
  errors?: ApiFieldError[];
  timestamp?: string;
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
  username?: string;
  email: string;
  fullName: string;
  phone?: string;
  serviceCenter?: string;
  role: string;
  avatar?: string;
  avatarUrl?: string;
  active?: boolean;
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
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CLOSED";

export interface WarrantyClaimDto {
  id: number;
  claimNumber?: string;
  status: ClaimStatus;
  failureDescription?: string;
  diagnosisNotes?: string;
  repairDescription?: string;
  rejectionReason?: string;
  serviceCenter?: string;
  mileageAtClaim?: number;
  laborHours?: number;
  laborCost?: number;
  partsCost?: number;
  totalCost?: number;
  submittedAt?: string;
  reviewedAt?: string;
  completedAt?: string;
  createdAt?: string;
  attachmentCount?: number;
  vehicle?: {
    id: number;
    vin?: string;
    model?: string;
    licensePlate?: string;
  };
  submittedBy?: { id: number; username?: string; fullName?: string };
  technician?: { id: number; username?: string; fullName?: string };
  reviewedBy?: { id: number; username?: string; fullName?: string };
}

export interface ClaimAttachmentDto {
  id: number;
  claimId: number;
  fileName: string;
  fileType: string;
  fileSize: number;
  attachmentType: string;
  description?: string;
  uploadedBy?: string;
  uploadedAt?: string;
}

export interface ServiceCampaignDto {
  id: number;
  campaignNumber?: string;
  campaignCode?: string;
  title?: string;
  name?: string;
  description?: string;
  campaignType?: string;
  severityLevel?: string;
  status?: string;
  affectedModels?: string;
  affectedParts?: string;
  remedyDescription?: string;
  estimatedRepairTime?: number;
  totalAffected?: number;
  completedCount?: number;
  startDate?: string;
  endDate?: string;
  createdAt?: string;
}

export interface PartDto {
  id: number;
  partNumber?: string;
  name?: string;
  description?: string;
  category?: string;
  price?: number;
  unitPrice?: number;
  warrantyMonths?: number;
  manufacturer?: string;
  modelCompatibility?: string;
  active?: boolean;
  minStockLevel?: number;
}

export interface InventoryItemDto {
  id: number;
  quantity?: number;
  quantityOnHand?: number;
  quantityReserved?: number;
  quantityOnOrder?: number;
  availableQuantity?: number;
  minThreshold?: number;
  reorderPoint?: number;
  needsReorder?: boolean;
  location?: string;
  serviceCenter?: string;
  part?: PartDto;
}

export interface InventoryListPayload {
  inventory: InventoryItemDto[];
  lowStockItems: InventoryItemDto[];
  activeParts: PartDto[];
}

export interface AllocationDto {
  id: number;
  partId?: number;
  partNumber?: string;
  partName?: string;
  serviceCenter: string;
  quantity: number;
  status: string;
  trackingNumber?: string;
  requestedAt?: string;
  shippedAt?: string;
  receivedAt?: string;
}

export interface WarrantyPolicyDto {
  id: number;
  name: string;
  description?: string;
  durationMonths: number;
  mileageLimit?: number;
  coverageType?: string;
  applicableModels?: string;
  applicableParts?: string;
  deductibleAmount?: number;
  isActive?: boolean;
}

export interface AdminUserDto {
  id: number;
  username: string;
  fullName: string;
  email: string;
  phone?: string;
  serviceCenter?: string;
  avatarUrl?: string;
  active: boolean;
  roles: string[];
  createdAt?: string;
  lastLogin?: string;
}

export interface AuditLogDto {
  id: number;
  username: string;
  action: string;
  resourceType: string;
  resourceId?: number;
  details?: string;
  createdAt?: string;
}

export interface PredictionResultDto {
  partName?: string;
  partId?: number;
  riskScore?: number;
  probability?: number;
  failureProbability?: number;
  recommendation?: string;
  reason?: string;
  severity?: string;
}

export interface VehicleDto {
  id: number;
  formattedId?: string;
  vin: string;
  brand?: string;
  model?: string;
  modelName?: string;
  make?: string;
  carType?: string;
  licensePlate?: string;
  dailyPrice?: string;
  priceValue?: number;
  year?: number;
  color?: string;
  transmission?: string;
  capacity?: string;
  range?: string;
  rangeKm?: number;
  batteryType?: string;
  batteryCapacity?: number;
  batteryFuel?: string;
  batteryFuelPercent?: number;
  topSpeed?: string;
  topSpeedKmh?: number;
  acceleration?: string;
  accelerationSpec?: string;
  image?: string;
  heroImageUrl?: string;
  description?: string;
  unitsCount?: number;
  motorType?: string;
  mileage?: number;
  warrantyStartDate?: string;
  warrantyEndDate?: string;
  underWarranty?: boolean;
  status?: string;
  customerId?: number;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
}

export interface BookingDto {
  id: string;
  numericId: number;
  bookingDate?: string;
  clientName: string;
  clientAvatar?: string;
  carModel: string;
  rentalPlan: string;
  rentalPeriod: string;
  driverName?: string;
  paymentStatus: string;
  status: string;
  totalAmount: number;
  notes?: string;
  vehicleId?: number;
  clientId?: number;
  driverId?: number;
  startDate?: string;
  endDate?: string;
}

export interface BookingKpiDto {
  upcomingBookings: number;
  pendingBookings: number;
  canceledBookings: number;
  completedBookings: number;
  weeklyGrowthPercentage: number;
}

export interface ClientDto {
  id: string;
  numericId: number;
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  totalBookings?: number;
  totalSpent?: string;
  totalSpentValue?: number;
  points?: number;
  status?: string;
  avatarUrl?: string;
  residenceCardNumber?: string;
  driverLicenseNumber?: string;
}

export interface DriverDto {
  id: string;
  numericId: number;
  fullName: string;
  phone?: string;
  assignedCar?: string;
  assignedVehicleId?: number;
  dutyStatus?: string;
  status?: string;
  rating?: number;
  experience?: string;
  experienceYears?: number;
  performanceBadge?: string;
  monthlyWorkHours?: string;
  workHours?: number;
  avatarUrl?: string;
  licenseNumber?: string;
}

export interface CalendarEventDto {
  id: string;
  title: string;
  type: string;
  status: string;
  startDate: string;
  endDate: string;
  startTime?: string;
  endTime?: string;
  vehicleId?: number;
  vehicleName?: string;
  customerName?: string;
  driverName?: string;
  notes?: string;
  color?: string;
}

export interface FinancialOverviewDto {
  totalRevenue: string;
  totalRevenueValue: number;
  totalExpenses: string;
  totalExpensesValue: number;
  netProfit: string;
  netProfitValue: number;
  pendingPayments: string;
  pendingPaymentsValue: number;
  monthlyRevenueChart: Array<{ month: string; revenue: number; expenses: number }>;
  expensesByCategory: Array<{ category: string; amount: number; percentage: number }>;
}

export interface InvoiceDto {
  id: string;
  numericId: number;
  bookingCode?: string;
  clientName: string;
  clientEmail?: string;
  amount: string;
  amountValue: number;
  dueDate?: string;
  paidDate?: string;
  status: string;
  paymentMethod?: string;
  invoiceDate?: string;
}

export interface ExpenseDto {
  id: number;
  title: string;
  category: string;
  amount: string;
  amountValue: number;
  expenseDate?: string;
  recipientName?: string;
  paymentMethod?: string;
  description?: string;
}

export interface TelemetryVehicleDto {
  id: string;
  numericId: number;
  name: string;
  plateNumber?: string;
  coordinates: [number, number];
  speed?: string;
  speedKmh?: number;
  battery?: string;
  batteryPercent?: number;
  status?: string;
  heading?: number;
  driverName?: string;
  clientName?: string;
  engine?: string;
}

export interface ChargingStationDto {
  id: number;
  name: string;
  address: string;
  coordinates: [number, number];
  portsAvailable?: string;
  totalPorts?: number;
  availablePorts?: number;
  power?: string;
  powerKw?: number;
  status?: string;
}

export interface ChatThreadDto {
  id: number;
  contactId: number;
  contactName: string;
  contactEmail?: string;
  contactRole?: string;
  avatarUrl?: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
  online: boolean;
}

export interface ChatMessageDto {
  id: number;
  conversationId: number;
  senderId: number;
  senderName?: string;
  senderAvatar?: string;
  recipientId: number;
  content: string;
  attachmentUrls?: string[];
  timestamp: string;
  isOwn: boolean;
  isRead: boolean;
}
