'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import Layout from '@/components/layout/Layout'
import { Event, User } from '@/lib/types'
import { apiGet, apiPost, apiDelete } from '@/lib/api/client'
import { useAuth } from '@/lib/auth/AuthContext'
import { 
  CalendarIcon, 
  MapPinIcon, 
  UserGroupIcon, 
  ClockIcon,
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  UserPlusIcon,
  XMarkIcon
} from '@heroicons/react/24/outline'
import { format } from 'date-fns'

export default function EventDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [userRegistration, setUserRegistration] = useState<any>(null)

  const eventId = params.id as string

  useEffect(() => {
    if (eventId) {
      fetchEventDetails()
      if (user?.role === 'student') {
        checkRegistrationStatus()
      }
    }
  }, [eventId, user])

  const fetchEventDetails = async () => {
    try {
      setLoading(true)
      const data = await apiGet<Event>(`/events/${eventId}`)
      setEvent(data)
    } catch (error) {
      console.error('Failed to fetch event details:', error)
      toast.error('Failed to load event details')
      router.push('/events')
    } finally {
      setLoading(false)
    }
  }

  const checkRegistrationStatus = async () => {
    try {
      const registrations = await apiGet<any[]>('/registrations/')
      const registration = registrations.find(reg => reg.event_id === parseInt(eventId))
      setUserRegistration(registration)
    } catch (error) {
      console.error('Failed to check registration status:', error)
    }
  }

  const handleRegister = async () => {
    if (!user || !event) return

    try {
      setRegistering(true)
      await apiPost('/registrations/', {
        event_id: parseInt(eventId),
        special_requirements: ''
      })
      toast.success('Successfully registered for the event!')
      checkRegistrationStatus()
      fetchEventDetails() // Refresh to update registration count
    } catch (error: any) {
      console.error('Registration failed:', error)
      // Error is handled by API client
    } finally {
      setRegistering(false)
    }
  }

  const handleCancelRegistration = async () => {
    if (!userRegistration) return

    try {
      setCancelling(true)
      await apiDelete(`/registrations/${userRegistration.id}`)
      toast.success('Registration cancelled successfully')
      setUserRegistration(null)
      fetchEventDetails() // Refresh to update registration count
    } catch (error: any) {
      console.error('Failed to cancel registration:', error)
      // Error is handled by API client
    } finally {
      setCancelling(false)
    }
  }

  const handleEdit = () => {
    router.push(`/events/${eventId}/edit`)
  }

  const handleDelete = async () => {
    if (!event) return
    
    if (!confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return
    }

    try {
      await apiDelete(`/events/${eventId}`)
      toast.success('Event deleted successfully')
      router.push('/events')
    } catch (error: any) {
      console.error('Failed to delete event:', error)
      toast.error('Failed to delete event')
    }
  }


  const getEventTypeColor = (type: string) => {
    const colors = {
      'workshop': 'bg-blue-100 text-blue-800',
      'seminar': 'bg-green-100 text-green-800',
      'hackathon': 'bg-purple-100 text-purple-800',
      'tech_talk': 'bg-orange-100 text-orange-800',
      'festival': 'bg-pink-100 text-pink-800',
      'sports': 'bg-red-100 text-red-800',
      'cultural': 'bg-yellow-100 text-yellow-800',
      'other': 'bg-gray-100 text-gray-800'
    }
    return colors[type as keyof typeof colors] || colors['other']
  }

  const formatEventType = (type: string) => {
    return type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
  }

  const isEventUpcoming = (startDate: string) => {
    return new Date(startDate) > new Date()
  }

  const canRegister = () => {
    if (!event || !user || user.role !== 'student') return false
    if (!event.registration_required) return false
    if (userRegistration) return false
    if (!isEventUpcoming(event.start_datetime)) return false
    if (event.max_participants && (event.registered_count || 0) >= event.max_participants) return false
    return true
  }

  if (loading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="bg-white shadow rounded-lg p-6">
              <div className="h-6 bg-gray-200 rounded mb-4"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  if (!event) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900">Event not found</h2>
            <p className="mt-2 text-gray-600">The event you're looking for doesn't exist.</p>
            <button
              onClick={() => router.push('/events')}
              className="mt-4 btn-primary"
            >
              Back to Events
            </button>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center text-gray-500 hover:text-gray-700 mb-4"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-1" />
            Back
          </button>
          
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${getEventTypeColor(event.event_type)}`}>
                  {formatEventType(event.event_type)}
                </span>
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                  event.status === 'published' ? 'bg-green-100 text-green-800' : 
                  event.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {event.status?.charAt(0).toUpperCase() + event.status?.slice(1)}
                </span>
              </div>
              
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{event.title}</h1>
              <p className="text-lg text-gray-600">Organized by {event.organizer}</p>
            </div>

            {/* Admin Actions */}
            {user?.role === 'admin' && (
              <div className="flex space-x-2 ml-4">
                <button
                  onClick={handleEdit}
                  className="p-2 text-gray-400 hover:text-gray-600"
                  title="Edit Event"
                >
                  <PencilIcon className="h-5 w-5" />
                </button>
                <button
                  onClick={handleDelete}
                  className="p-2 text-red-400 hover:text-red-600"
                  title="Delete Event"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Event Image */}
            {event.image_url && (
              <div className="rounded-lg overflow-hidden">
                <img
                  src={event.image_url}
                  alt={event.title}
                  className="w-full h-64 object-cover"
                />
              </div>
            )}

            {/* Description */}
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">About This Event</h2>
              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-wrap">
                  {event.description || 'No description provided.'}
                </p>
              </div>
            </div>

            {/* Requirements */}
            {event.requirements && (
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">What to Bring</h2>
                <p className="text-gray-700 whitespace-pre-wrap">{event.requirements}</p>
              </div>
            )}

            {/* Tags */}
            {event.tags && (
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Tags</h2>
                <div className="flex flex-wrap gap-2">
                  {event.tags.split(',').map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                    >
                      #{tag.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Registration Status & Action */}
            {user?.role === 'student' && event.registration_required && (
              <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Registration</h3>
                
                {userRegistration ? (
                  <div className="space-y-4">
                    <div className="bg-green-50 border border-green-200 rounded-md p-4">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <UserPlusIcon className="h-5 w-5 text-green-400" />
                        </div>
                        <div className="ml-3">
                          <h3 className="text-sm font-medium text-green-800">
                            You're registered!
                          </h3>
                          <p className="text-sm text-green-700 mt-1">
                            Status: {userRegistration.status}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <button
                      onClick={handleCancelRegistration}
                      disabled={cancelling}
                      className="w-full btn-secondary flex items-center justify-center disabled:opacity-50"
                    >
                      {cancelling ? (
                        <>
                          <div className="animate-spin -ml-1 mr-2 h-4 w-4 border-2 border-gray-500 border-t-transparent rounded-full"></div>
                          Cancelling...
                        </>
                      ) : (
                        <>
                          <XMarkIcon className="h-4 w-4 mr-2" />
                          Cancel Registration
                        </>
                      )}
                    </button>
                  </div>
                ) : canRegister() ? (
                  <button
                    onClick={handleRegister}
                    disabled={registering}
                    className="w-full btn-primary disabled:opacity-50"
                  >
                    {registering ? (
                      <>
                        <div className="animate-spin -ml-1 mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                        Registering...
                      </>
                    ) : (
                      <>
                        <UserPlusIcon className="h-4 w-4 mr-2" />
                        Register for Event
                      </>
                    )}
                  </button>
                ) : (
                  <div className="text-center">
                    <p className="text-gray-500 text-sm">
                      {!isEventUpcoming(event.start_datetime) 
                        ? 'Event has already started'
                        : event.max_participants && (event.registered_count || 0) >= event.max_participants
                        ? 'Event is full'
                        : 'Registration not available'
                      }
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Event Details */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Event Details</h3>
              
              <div className="space-y-4">
                <div className="flex items-start">
                  <ClockIcon className="h-5 w-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Date & Time</p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(event.start_datetime), 'EEEE, MMMM d, yyyy')}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(event.start_datetime), 'h:mm a')} - {format(new Date(event.end_datetime), 'h:mm a')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <MapPinIcon className="h-5 w-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Location</p>
                    <p className="text-sm text-gray-500">{event.venue}</p>
                    {event.location_details && (
                      <p className="text-sm text-gray-500">{event.location_details}</p>
                    )}
                  </div>
                </div>

                {event.registration_required && (
                  <div className="flex items-start">
                    <UserGroupIcon className="h-5 w-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Capacity</p>
                      <p className="text-sm text-gray-500">
                        {event.registered_count || 0}
                        {event.max_participants ? ` / ${event.max_participants}` : ''} registered
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-start">
                  <CalendarIcon className="h-5 w-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Registration</p>
                    <p className="text-sm text-gray-500">
                      {event.registration_required ? 'Required' : 'Not required'}
                    </p>
                    {event.registration_deadline && (
                      <p className="text-sm text-gray-500">
                        Deadline: {format(new Date(event.registration_deadline), 'MMM d, yyyy h:mm a')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">Price</span>
                    <span className={`text-sm font-medium ${event.is_free ? 'text-green-600' : 'text-orange-600'}`}>
                      {event.is_free ? 'Free' : `₹${event.registration_fee || 0}`}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            {(event.contact_email || event.contact_phone) && (
              <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact</h3>
                <div className="space-y-2">
                  {event.contact_email && (
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Email:</span>{' '}
                      <a href={`mailto:${event.contact_email}`} className="text-blue-600 hover:underline">
                        {event.contact_email}
                      </a>
                    </p>
                  )}
                  {event.contact_phone && (
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Phone:</span>{' '}
                      <a href={`tel:${event.contact_phone}`} className="text-blue-600 hover:underline">
                        {event.contact_phone}
                      </a>
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}