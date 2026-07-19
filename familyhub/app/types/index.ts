export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface Family {
  id: string;
  name: string;
  app_name: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export type UserRole = 'parent' | 'child';

export interface FamilyMember {
  id: string;
  family_id: string;
  user_id: string | null;
  name: string;
  email: string | null;
  role: UserRole;
  profile_picture_url: string | null;
  date_of_birth: string | null;
  created_at: string;
  updated_at: string;
}

export type EventCategory = 'school' | 'homework' | 'quran_class' | 'medical' | 'family' | 'household' | 'bills' | 'shopping' | 'work' | 'appointment' | 'activity' | 'other';

export interface Event {
  id: string;
  family_id: string;
  title: string;
  description: string | null;
  start_date: string;
  start_time: string | null;
  end_date: string;
  end_time: string | null;
  all_day: boolean;
  category: EventCategory;
  location: string | null;
  recurrence: string | null;
  reminder_settings: string | null;
  attachments: string | null;
  links: string | null;
  notes: string | null;
  status: 'tentative' | 'confirmed';
  color: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface EventAttendee {
  id: string;
  event_id: string;
  family_member_id: string;
  attendance_status: 'yes' | 'no' | 'maybe';
}

export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';
export type TaskStatus = 'not_started' | 'in_progress' | 'waiting' | 'submitted' | 'completed' | 'overdue' | 'cancelled';

export interface Task {
  id: string;
  family_id: string;
  title: string;
  description: string | null;
  instructions: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  start_date: string | null;
  due_date: string;
  due_time: string | null;
  completion_window: string | null;
  recurring: boolean;
  recurrence_pattern: string | null;
  requires_approval: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface TaskAssignee {
  id: string;
  task_id: string;
  family_member_id: string;
  assigned_date: string;
}

export interface Subtask {
  id: string;
  task_id: string;
  title: string;
  completed: boolean;
  assigned_to: string | null;
}

export interface TaskComment {
  id: string;
  task_id: string;
  author_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface TaskAttachment {
  id: string;
  task_id: string;
  file_url: string;
  file_name: string;
  file_type: string;
  uploaded_by: string;
  uploaded_at: string;
}

export type HomeworkStatus = 'not_started' | 'in_progress' | 'need_help' | 'ready_for_review' | 'submitted' | 'completed' | 'graded' | 'overdue';

export interface HomeworkAssignment {
  id: string;
  family_id: string;
  student_id: string;
  school: string | null;
  subject: string;
  teacher: string | null;
  title: string;
  instructions: string | null;
  assigned_date: string;
  due_date: string;
  due_time: string | null;
  priority: TaskPriority;
  estimated_completion_time: number | null;
  status: HomeworkStatus;
  grade_or_score: string | null;
  parent_approval: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface HomeworkAttachment {
  id: string;
  homework_id: string;
  file_url: string;
  file_name: string;
  file_type: string;
  uploaded_by: string;
  uploaded_at: string;
}

export type GroceryStatus = 'requested' | 'approved' | 'assigned' | 'in_cart' | 'purchased' | 'unavailable' | 'cancelled';

export interface GroceryItem {
  id: string;
  family_id: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
  preferred_brand: string | null;
  store: string | null;
  estimated_price: number | null;
  actual_price: number | null;
  priority: 'low' | 'medium' | 'high';
  assigned_shopper: string | null;
  requested_by: string;
  needed_by_date: string | null;
  notes: string | null;
  product_image_url: string | null;
  product_link: string | null;
  status: GroceryStatus;
  purchase_date: string | null;
  receipt_url: string | null;
  created_at: string;
  updated_at: string;
}

export type BillStatus = 'draft' | 'requested' | 'acknowledged' | 'scheduled' | 'partially_paid' | 'paid' | 'overdue' | 'declined' | 'cancelled';

export interface Bill {
  id: string;
  family_id: string;
  title: string;
  description: string | null;
  amount: number;
  currency: string;
  category: string;
  requested_by: string;
  assigned_payer: string;
  service_provider: string | null;
  account_reference: string | null;
  due_date: string;
  recurrence: string | null;
  priority: TaskPriority;
  payment_instructions: string | null;
  payment_link: string | null;
  status: BillStatus;
  created_at: string;
  updated_at: string;
}

export interface BillPayment {
  id: string;
  bill_id: string;
  amount_paid: number;
  payment_date: string;
  proof_of_payment_url: string | null;
  notes: string | null;
  recorded_by: string;
  created_at: string;
}

export interface Reward {
  id: string;
  family_id: string;
  name: string;
  description: string | null;
  point_cost: number;
  image_url: string | null;
  available: boolean;
  requires_approval: boolean;
  quantity_limit: number | null;
  expiration_date: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export type RedemptionStatus = 'requested' | 'approved' | 'declined' | 'delivered' | 'cancelled';

export interface RewardRedemption {
  id: string;
  family_id: string;
  reward_id: string;
  requested_by: string;
  status: RedemptionStatus;
  requested_date: string;
  approved_by: string | null;
  approval_date: string | null;
  approval_notes: string | null;
  delivered_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface PointTransaction {
  id: string;
  family_id: string;
  family_member_id: string;
  amount: number;
  transaction_type: 'earned' | 'redeemed' | 'adjusted' | 'reversed';
  reference_type: string | null;
  reference_id: string | null;
  reason: string | null;
  created_by: string;
  created_at: string;
}

export interface Reminder {
  id: string;
  family_id: string;
  reference_type: 'event' | 'task' | 'homework' | 'bill';
  reference_id: string;
  reminder_time: string;
  is_custom: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  family_id: string;
  recipient_id: string;
  title: string;
  message: string;
  type: string;
  reference_type: string | null;
  reference_id: string | null;
  read: boolean;
  read_at: string | null;
  action_url: string | null;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  family_id: string;
  actor_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  changes: string | null;
  created_at: string;
}
