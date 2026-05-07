/**
 * TypeScript type definitions
 */

// User types
export interface User {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    full_name: string;
    role: 'mahalla' | 'tuman' | 'admin' | 'citizen';
    role_display: string;
    phone?: string;
    passport_series?: string;
    passport_number?: string;
    pinfl?: string;
    region?: number;
    region_name?: string;
    district?: number;
    district_name?: string;
    mahalla?: number;
    mahalla_name?: string;
    position?: string;
    is_active?: boolean;
    is_staff?: boolean;
    is_superuser?: boolean;
    created_at?: string;
    updated_at?: string;
}

// Family types
export interface Family {
    id: number;
    head_full_name: string;
    head_phone: string;
    head_pinfl?: string;
    address: string;
    region_name: string;
    district_name: string;
    mahalla_name: string;
    members_count: number;
    children_count: number;
    disabled_count: number;
    income_level: string;
    income_level_display: string;
    housing_type: string;
    housing_type_display: string;
    is_single_parent: boolean;
    is_verified: boolean;
    is_active: boolean;
    created_at: string;
}

// Application types
export interface Application {
    id: number;
    reference_number: string;
    applicant_name: string;
    applicant_phone: string;
    family: number;
    family_name: string;
    mahalla_name: string;
    application_type: string;
    type_display: string;
    status: ApplicationStatus;
    status_display: string;
    description?: string;
    is_urgent: boolean;
    priority_level: number;
    created_by_name: string;
    created_at: string;
}

export type ApplicationStatus =
    | 'new'
    | 'checking'
    | 'approving'
    | 'assigned'
    | 'delivered'
    | 'closed'
    | 'rejected';

// Scoring types
export interface ScoringResult {
    id: number;
    family: number;
    family_name: string;
    total_score: number;
    percentage: number;
    category: 'critical' | 'high' | 'medium' | 'low' | 'none';
    category_display: string;
    is_approved: boolean;
    calculated_at: string;
}

// Assistance types
export interface AssistanceType {
    id: number;
    name: string;
    category: string;
    category_display: string;
    description?: string;
    fixed_amount?: number;
    is_active: boolean;
}

export interface AssistanceRecord {
    id: number;
    family: number;
    family_name: string;
    assistance_type: number;
    assistance_type_name: string;
    status: 'planned' | 'in_progress' | 'delivered' | 'cancelled';
    status_display: string;
    amount?: number;
    planned_date?: string;
    delivered_date?: string;
    created_at: string;
}

// Complaint types
export interface Complaint {
    id: number;
    reference_number: string;
    complainant_name: string;
    category: string;
    category_display: string;
    subject: string;
    status: 'new' | 'in_review' | 'responded' | 'resolved' | 'rejected';
    status_display: string;
    created_at: string;
}

// Location types
export interface Region {
    id: number;
    name: string;
    code: string;
}

export interface District {
    id: number;
    name: string;
    code: string;
    region: number;
    region_name: string;
}

export interface Mahalla {
    id: number;
    name: string;
    code: string;
    district: number;
    district_name: string;
}

// API Response types
export interface PaginatedResponse<T> {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
}

// Statistics types
export interface DashboardStats {
    families: {
        total: number;
        verified: number;
        unverified: number;
    };
    applications: {
        total: number;
        new: number;
        in_progress: number;
        completed: number;
    };
    assistance: {
        total_records: number;
        total_amount: number;
        families_helped: number;
    };
    complaints: {
        total: number;
        unresolved: number;
    };
}
