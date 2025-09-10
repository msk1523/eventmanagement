// Re-export types from web frontend for consistency
export type UserRole = 'admin' | 'student'

export interface User {
  id: number
  email: string
  full_name: string
  student_id?: string
  role: UserRole
  college?: string
  department?: string
  year_of_study?: number
  phone?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface UserLogin {
  email: string
  password: string
}

export interface AuthToken {
  access_token: string
  token_type: string
  user: User
}

export type EventType = 'workshop' | 'seminar' | 'hackathon' | 'tech_talk' | 'festival' | 'sports' | 'cultural' | 'other'
export type EventStatus = 'draft' | 'published' | 'ongoing' | 'completed' | 'cancelled'

export interface Event {
  id: number
  title: string
  description?: string
  event_type: EventType
  status: EventStatus
  start_datetime: string
  end_datetime: string
  registration_deadline?: string
  venue: string
  location_details?: string
  max_participants?: number
  registration_required: boolean
  is_free: boolean
  registration_fee: number
  organizer: string
  contact_email?: string
  contact_phone?: string
  requirements?: string
  tags?: string
  image_url?: string
  created_by: number
  created_at: string
  updated_at: string
  registered_count: number
  attended_count: number
  is_registration_open: boolean
}

export interface EventSummary {
  id: number
  title: string
  event_type: EventType
  status: EventStatus
  start_datetime: string
  venue: string
  registered_count: number
  max_participants?: number
  is_registration_open: boolean
}

export type RegistrationStatus = 'pending' | 'confirmed' | 'cancelled' | 'waitlisted'

export interface Registration {
  id: number
  user_id: number
  event_id: number
  status: RegistrationStatus
  registration_date: string
  notes?: string
  emergency_contact?: string
  dietary_requirements?: string
  payment_status: boolean
  payment_date?: string
  created_at: string
  updated_at: string
}

export interface RegistrationCreate {
  event_id: number
  notes?: string
  emergency_contact?: string
  dietary_requirements?: string
}

export interface RegistrationWithDetails extends Registration {
  user_name: string
  user_email: string
  user_student_id?: string
  event_title: string
  event_date: string
}

export interface AttendanceCreate {
  event_id: number
  check_in_method?: string
  verification_code?: string
}

export interface Feedback {
  id: number
  user_id: number
  event_id: number
  overall_rating: number
  content_rating?: number
  organization_rating?: number
  venue_rating?: number
  comments?: string
  suggestions?: string
  would_recommend?: boolean
  would_attend_similar?: boolean
  is_anonymous: boolean
  created_at: string
  updated_at: string
}

export interface FeedbackCreate {
  event_id: number
  overall_rating: number
  content_rating?: number
  organization_rating?: number
  venue_rating?: number
  comments?: string
  suggestions?: string
  would_recommend?: boolean
  would_attend_similar?: boolean
  is_anonymous: boolean
}

// Navigation types
export type RootStackParamList = {
  Auth: undefined
  Main: undefined
}

export type AuthStackParamList = {
  Welcome: undefined
  Login: undefined
  Register: undefined
}

export type MainTabParamList = {
  Home: undefined
  Events: undefined
  Registrations: undefined
  Profile: undefined
}

export type EventsStackParamList = {
  EventsList: undefined
  EventDetails: { eventId: number }
}

export type RegistrationsStackParamList = {
  RegistrationsList: undefined
}