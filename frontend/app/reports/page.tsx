'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import Layout from '@/components/layout/Layout'
import { apiGet } from '@/lib/api/client'
import { useAuth } from '@/lib/auth/AuthContext'
import { 
  ChartBarIcon,
  DocumentArrowDownIcon,
  CalendarIcon,
  MapPinIcon,
  UserGroupIcon,
  ClockIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  TrophyIcon,
  AcademicCapIcon,
  CheckCircleIcon,
  XCircleIcon,
  StarIcon
} from '@heroicons/react/24/outline'
import { format } from 'date-fns'

interface EventReport {
  event_id: number
  title: string
  event_type: string
  start_datetime: string
  venue: string
  total_registrations: number
  total_attendance: number
  attendance_rate: number
}

interface ParticipantData {
  id: number
  user_name: string
  user_email: string
  user_student_id: string | null
  status: string
  registration_date: string
  payment_status: boolean
  notes: string | null
  emergency_contact: string | null
  dietary_requirements: string | null
}

interface EventAttendanceSummary {
  event: {
    id: number
    title: string
    date: string
    venue: string
    type: string
  }
  summary: {
    total_registered: number
    total_attended: number
    attendance_rate: number
    no_show_count: number
  }
  feedback: {
    total_responses: number
    average_rating: number
    response_rate: number
  }
  attendance_by_department: Array<{
    department: string
    count: number
  }>
}

export default function ReportsPage() {
  const { user: currentUser } = useAuth()
  const router = useRouter()
  const [eventReports, setEventReports] = useState<EventReport[]>([])
  const [selectedEvent, setSelectedEvent] = useState<EventReport | null>(null)
  const [participants, setParticipants] = useState<ParticipantData[]>([])
  const [eventSummary, setEventSummary] = useState<EventAttendanceSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [participantsLoading, setParticipantsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showParticipants, setShowParticipants] = useState(false)

  // Check if current user is admin
  useEffect(() => {
    if (currentUser && currentUser.role !== 'admin') {
      toast.error('Access denied. Admin privileges required.')
      router.push('/dashboard')
      return
    }
  }, [currentUser, router])

  useEffect(() => {
    if (currentUser?.role === 'admin') {
      fetchEventReports()
    }
  }, [currentUser])

  const fetchEventReports = async () => {
    try {
      setLoading(true)
      const data = await apiGet<EventReport[]>('/reports/event-popularity?limit=50')
      setEventReports(data)
    } catch (error) {
      console.error('Failed to fetch event reports:', error)
      toast.error('Failed to load event reports')
    } finally {
      setLoading(false)
    }
  }

  const fetchEventParticipants = async (eventId: number) => {
    try {
      setParticipantsLoading(true)
      const [participantsData, summaryData] = await Promise.all([
        apiGet<ParticipantData[]>(`/registrations/event/${eventId}`),
        apiGet<EventAttendanceSummary>(`/reports/attendance-summary/${eventId}`)
      ])
      setParticipants(participantsData)
      setEventSummary(summaryData)
    } catch (error) {
      console.error('Failed to fetch participants:', error)
      toast.error('Failed to load participant data')
    } finally {
      setParticipantsLoading(false)
    }
  }

  const handleViewParticipants = async (event: EventReport) => {
    setSelectedEvent(event)
    setShowParticipants(true)
    await fetchEventParticipants(event.event_id)
  }

  const downloadCSV = () => {
    if (!selectedEvent || participants.length === 0) {
      toast.error('No participant data to download')
      return
    }

    const filteredParticipants = getFilteredParticipants()
    
    // Prepare CSV headers
    const headers = [
      'Name',
      'Email',
      'Student ID',
      'Status',
      'Registration Date',
      'Payment Status',
      'Emergency Contact',
      'Dietary Requirements',
      'Notes'
    ]

    // Prepare CSV data
    const csvData = filteredParticipants.map(participant => [
      participant.user_name,
      participant.user_email,
      participant.user_student_id || '',
      participant.status,
      format(new Date(participant.registration_date), 'yyyy-MM-dd HH:mm'),
      participant.payment_status ? 'Paid' : 'Unpaid',
      participant.emergency_contact || '',
      participant.dietary_requirements || '',
      participant.notes || ''
    ])

    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(field => `"${field}"`).join(','))
    ].join('\n')

    // Create and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `${selectedEvent.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_participants.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    toast.success('CSV file downloaded successfully!')
  }

  const getFilteredParticipants = () => {
    let filtered = [...participants]

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(p => p.status.toLowerCase() === statusFilter)
    }

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(p => 
        p.user_name.toLowerCase().includes(term) ||
        p.user_email.toLowerCase().includes(term) ||
        (p.user_student_id && p.user_student_id.toLowerCase().includes(term))
      )
    }

    return filtered
  }

  const getEventTypeColor = (type: string) => {
    const colors = {
      'workshop': 'bg-blue-100 text-blue-800 border-blue-200',
      'seminar': 'bg-green-100 text-green-800 border-green-200',
      'hackathon': 'bg-purple-100 text-purple-800 border-purple-200',
      'tech_talk': 'bg-orange-100 text-orange-800 border-orange-200',
      'festival': 'bg-pink-100 text-pink-800 border-pink-200',
      'sports': 'bg-red-100 text-red-800 border-red-200',
      'cultural': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'other': 'bg-gray-100 text-gray-800 border-gray-200'
    }
    return colors[type as keyof typeof colors] || colors['other']
  }

  const getAttendanceRateColor = (rate: number) => {
    if (rate >= 80) return 'text-green-600'
    if (rate >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getStatusBadgeColor = (status: string) => {
    const colors = {
      'confirmed': 'bg-green-100 text-green-800 border-green-200',
      'waitlisted': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'cancelled': 'bg-red-100 text-red-800 border-red-200'
    }
    return colors[status.toLowerCase() as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200'
  }

  if (loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-48 mb-8"></div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white shadow rounded-lg p-6">
                  <div className="h-6 bg-gray-200 rounded mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  if (currentUser?.role !== 'admin') {
    return null // Will redirect in useEffect
  }

  const filteredParticipants = showParticipants ? getFilteredParticipants() : []

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!showParticipants ? (
          <>
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                    <ChartBarIcon className="h-8 w-8 mr-3" />
                    Event Reports & Analytics
                  </h1>
                  <p className="mt-2 text-gray-600">
                    Comprehensive analytics and participant data for all events
                  </p>
                </div>
                <div className="text-sm text-gray-500">
                  {eventReports.length} events analyzed
                </div>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <CalendarIcon className="h-6 w-6 text-blue-400" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          Total Events
                        </dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {eventReports.length}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <UserGroupIcon className="h-6 w-6 text-green-400" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          Total Registrations
                        </dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {eventReports.reduce((sum, event) => sum + event.total_registrations, 0)}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <CheckCircleIcon className="h-6 w-6 text-purple-400" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          Total Attendance
                        </dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {eventReports.reduce((sum, event) => sum + event.total_attendance, 0)}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <TrophyIcon className="h-6 w-6 text-yellow-400" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          Avg Attendance Rate
                        </dt>
                        <dd className="text-lg font-medium text-gray-900">
                          {eventReports.length > 0 
                            ? Math.round(eventReports.reduce((sum, event) => sum + event.attendance_rate, 0) / eventReports.length)
                            : 0}%
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Event Reports Grid */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">Event Performance Reports</h2>
                <p className="text-sm text-gray-500">Click on any event to view detailed participant information</p>
              </div>

              {eventReports.length === 0 ? (
                <div className="text-center py-12">
                  <ChartBarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No reports available</h3>
                  <p className="text-gray-600">
                    Create some events to see analytics and reports here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Event Details
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Registration Stats
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Attendance
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Performance
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {eventReports.map((event) => (
                        <tr key={event.event_id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {event.title}
                              </div>
                              <div className="flex items-center mt-1 space-x-2">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getEventTypeColor(event.event_type)}`}>
                                  {event.event_type.replace('_', ' ').toUpperCase()}
                                </span>
                              </div>
                              <div className="text-sm text-gray-500 mt-1 flex items-center">
                                <CalendarIcon className="h-4 w-4 mr-1" />
                                {format(new Date(event.start_datetime), 'MMM d, yyyy')}
                              </div>
                              <div className="text-sm text-gray-500 flex items-center">
                                <MapPinIcon className="h-4 w-4 mr-1" />
                                {event.venue}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div className="flex items-center">
                                <UserGroupIcon className="h-4 w-4 mr-1 text-gray-400" />
                                <span className="font-medium">{event.total_registrations}</span>
                                <span className="ml-1 text-gray-500">registered</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div className="flex items-center">
                                <CheckCircleIcon className="h-4 w-4 mr-1 text-gray-400" />
                                <span className="font-medium">{event.total_attendance}</span>
                                <span className="ml-1 text-gray-500">attended</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-1">
                                <div className={`text-sm font-medium ${getAttendanceRateColor(event.attendance_rate)}`}>
                                  {event.attendance_rate}% attendance
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                                  <div 
                                    className={`h-2 rounded-full ${
                                      event.attendance_rate >= 80 ? 'bg-green-500' :
                                      event.attendance_rate >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                    }`}
                                    style={{ width: `${Math.min(event.attendance_rate, 100)}%` }}
                                  ></div>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleViewParticipants(event)}
                              className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                              <EyeIcon className="h-4 w-4 mr-1" />
                              View Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Participants View */}
            <div className="mb-6">
              <button
                onClick={() => {
                  setShowParticipants(false)
                  setSelectedEvent(null)
                  setParticipants([])
                  setEventSummary(null)
                }}
                className="text-indigo-600 hover:text-indigo-500 text-sm font-medium"
              >
                ← Back to Reports
              </button>
            </div>

            {selectedEvent && (
              <>
                {/* Event Header */}
                <div className="bg-white shadow rounded-lg mb-6">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="text-2xl font-bold text-gray-900">{selectedEvent.title}</h1>
                        <div className="flex items-center mt-2 space-x-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getEventTypeColor(selectedEvent.event_type)}`}>
                            {selectedEvent.event_type.replace('_', ' ').toUpperCase()}
                          </span>
                          <div className="text-sm text-gray-500 flex items-center">
                            <CalendarIcon className="h-4 w-4 mr-1" />
                            {format(new Date(selectedEvent.start_datetime), 'MMMM d, yyyy h:mm a')}
                          </div>
                          <div className="text-sm text-gray-500 flex items-center">
                            <MapPinIcon className="h-4 w-4 mr-1" />
                            {selectedEvent.venue}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={downloadCSV}
                        disabled={participants.length === 0}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                        Export CSV
                      </button>
                    </div>
                  </div>

                  {/* Event Summary Stats */}
                  {eventSummary && (
                    <div className="px-6 py-4">
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-indigo-600">
                            {eventSummary.summary.total_registered}
                          </div>
                          <div className="text-sm text-gray-500">Total Registered</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">
                            {eventSummary.summary.total_attended}
                          </div>
                          <div className="text-sm text-gray-500">Total Attended</div>
                        </div>
                        <div className="text-center">
                          <div className={`text-2xl font-bold ${getAttendanceRateColor(eventSummary.summary.attendance_rate)}`}>
                            {eventSummary.summary.attendance_rate}%
                          </div>
                          <div className="text-sm text-gray-500">Attendance Rate</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-yellow-600 flex items-center justify-center">
                            <StarIcon className="h-6 w-6 mr-1" />
                            {eventSummary.feedback.average_rating}
                          </div>
                          <div className="text-sm text-gray-500">
                            Avg Rating ({eventSummary.feedback.total_responses} reviews)
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Filters */}
                <div className="bg-white shadow rounded-lg mb-6">
                  <div className="px-6 py-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                      {/* Search */}
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          type="text"
                          placeholder="Search participants..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      </div>

                      {/* Status Filter */}
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                          <FunnelIcon className="h-5 w-5 text-gray-400 mr-2" />
                          <span className="text-sm font-medium text-gray-700">Status:</span>
                        </div>
                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                        >
                          <option value="all">All Status</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="waitlisted">Waitlisted</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Participants List */}
                <div className="bg-white shadow rounded-lg">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-medium text-gray-900">
                        Participants ({filteredParticipants.length})
                      </h2>
                      <div className="text-sm text-gray-500">
                        Showing {filteredParticipants.length} of {participants.length} participants
                      </div>
                    </div>
                  </div>

                  {participantsLoading ? (
                    <div className="p-6">
                      <div className="animate-pulse space-y-4">
                        {[...Array(5)].map((_, i) => (
                          <div key={i} className="flex items-center space-x-4">
                            <div className="h-10 w-10 bg-gray-200 rounded-full"></div>
                            <div className="flex-1">
                              <div className="h-4 bg-gray-200 rounded w-48 mb-2"></div>
                              <div className="h-3 bg-gray-200 rounded w-32"></div>
                            </div>
                            <div className="h-6 bg-gray-200 rounded w-16"></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : filteredParticipants.length === 0 ? (
                    <div className="text-center py-12">
                      <UserGroupIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No participants found</h3>
                      <p className="text-gray-600">
                        {searchTerm || statusFilter !== 'all' 
                          ? "Try adjusting your search terms or filters."
                          : "No one has registered for this event yet."
                        }
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Participant
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Registration Date
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Payment
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Additional Info
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {filteredParticipants.map((participant) => (
                            <tr key={participant.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="flex-shrink-0 h-10 w-10">
                                    <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 flex items-center justify-center">
                                      <span className="text-sm font-medium text-white">
                                        {participant.user_name.charAt(0).toUpperCase()}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="ml-4">
                                    <div className="text-sm font-medium text-gray-900">
                                      {participant.user_name}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                      {participant.user_email}
                                    </div>
                                    {participant.user_student_id && (
                                      <div className="text-sm text-gray-500">
                                        ID: {participant.user_student_id}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadgeColor(participant.status)}`}>
                                  {participant.status.charAt(0).toUpperCase() + participant.status.slice(1)}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {format(new Date(participant.registration_date), 'MMM d, yyyy h:mm a')}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  participant.payment_status 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-gray-100 text-gray-800'
                                }`}>
                                  {participant.payment_status ? 'Paid' : 'Unpaid'}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">
                                <div className="space-y-1">
                                  {participant.emergency_contact && (
                                    <div>
                                      <span className="font-medium">Emergency:</span> {participant.emergency_contact}
                                    </div>
                                  )}
                                  {participant.dietary_requirements && (
                                    <div>
                                      <span className="font-medium">Dietary:</span> {participant.dietary_requirements}
                                    </div>
                                  )}
                                  {participant.notes && (
                                    <div>
                                      <span className="font-medium">Notes:</span> {participant.notes}
                                    </div>
                                  )}
                                  {!participant.emergency_contact && !participant.dietary_requirements && !participant.notes && (
                                    <span className="text-gray-400">No additional info</span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </Layout>
  )
}