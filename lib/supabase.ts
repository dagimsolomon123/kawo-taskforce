<<<<<<< HEAD
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types matching your database
export interface TaskRow {
  id: string
  description: string
  assigned_to: 'Dagim' | 'Yeabsira'
  assigned_by: 'Dagim' | 'Yeabsira'
  priority: 'High' | 'Medium' | 'Low'
  category: string
  status: 'To Do' | 'In Progress' | 'Done'
  due_date: string
  week_id: string
  created_at: string
}

export interface WeekSummaryRow {
  id: string
  week_id: string
  start_date: string
  end_date: string
  dagim_total: number
  dagim_done: number
  yeabsira_total: number
  yeabsira_done: number
  acknowledged: boolean
  created_at: string
=======
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types matching your database
export interface TaskRow {
  id: string
  description: string
  assigned_to: 'Dagim' | 'Yeabsira'
  assigned_by: 'Dagim' | 'Yeabsira'
  priority: 'High' | 'Medium' | 'Low'
  category: string
  status: 'To Do' | 'In Progress' | 'Done'
  due_date: string
  week_id: string
  created_at: string
}

export interface WeekSummaryRow {
  id: string
  week_id: string
  start_date: string
  end_date: string
  dagim_total: number
  dagim_done: number
  yeabsira_total: number
  yeabsira_done: number
  acknowledged: boolean
  created_at: string
}

export interface TimeLogRow {
  id: string
  user_name: 'Dagim' | 'Yeabsira'
  wake_up_time: string
  clock_in_time: string
  clock_out_time: string
  duration_minutes: number
  task_id: string | null
  report: string
  created_at: string
}

export interface TimeLog {
  id: string
  userName: 'Dagim' | 'Yeabsira'
  wakeUpTime: string
  clockInTime: string
  clockOutTime: string
  durationMinutes: number
  taskId: string | null
  report: string
  createdAt: string
>>>>>>> 05c2699 (kawo 2.0@)
}