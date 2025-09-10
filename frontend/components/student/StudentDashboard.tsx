'use client'

import { useQuery } from '@tanstack/react-query'
import {
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  UserGroupIcon,
  StarIcon,
  QrCodeIcon,
} from '@heroicons/react/24/outline'
import { apiGet } from '@/lib/api/client'
import { EventSummary, RegistrationWithDetails } from '@/lib/types'
import Layout from '@/components/layout/Layout'
import Link from 'next/link'
import { format, isAfter, isBefore, addDays } from 'date-fns'

export default function StudentDashboard() {
  const { data: upcomingEvents, isLoading: eventsLoading } = useQuery({
    queryKey: ['upcoming-events'],
    queryFn: () => apiGet<EventSummary[]>('/events?upcoming_only=true&limit=6'),
  })

  const { data: myRegistrations, isLoading: registrationsLoading } = useQuery({
    queryKey: ['my-registrations'],
    queryFn: () => apiGet<RegistrationWithDetails[]>('/registrations/my-registrations'),
  })

  const { data: myEvents, isLoading: myEventsLoading } = useQuery({
    queryKey: ['my-events'],
    queryFn: () => apiGet<EventSummary[]>('/events/my-events'),
  })

  // Filter events happening today or tomorrow
  const todaysEvents = myRegistrations?.filter(reg => {
    const eventDate = new Date(reg.event_date)
    const today = new Date()
    const tomorrow = addDays(today, 1)
    return (
      format(eventDate, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd') ||
      format(eventDate, 'yyyy-MM-dd') === format(tomorrow, 'yyyy-MM-dd')
    )
  }) || []

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl">
            Student Dashboard
          </h2>
          <p className="text-gray-600 mt-1">
            Discover events, manage registrations, and track your participation
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CalendarIcon className="h-6 w-6 text-primary-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Registered Events
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {myRegistrations?.length || 0}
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
                  <ClockIcon className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Today's Events
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {todaysEvents.length}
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
                  <UserGroupIcon className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Available Events
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {upcomingEvents?.length || 0}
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
                  <StarIcon className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Completed Events
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {myRegistrations?.filter(reg => 
                        isBefore(new Date(reg.event_date), new Date())
                      ).length || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Today's Events Alert */}
        {todaysEvents.length > 0 && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-8">
            <div className="flex">
              <div className="flex-shrink-0">
                <ClockIcon className="h-5 w-5 text-yellow-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  <span className="font-medium">
                    You have {todaysEvents.length} event{todaysEvents.length !== 1 ? 's' : ''} coming up!
                  </span>{' '}
                  Don't forget to check in using the QR code or event page.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* My Registrations */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  My Upcoming Events
                </h3>
                <Link
                  href="/my-registrations"
                  className="text-sm font-medium text-primary-600 hover:text-primary-500"
                >
                  View all
                </Link>
              </div>
            </div>
            <div className="px-6 py-4">
              {registrationsLoading ? (
                <div className="animate-pulse space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded"></div>
                  ))}
                </div>
              ) : myRegistrations && myRegistrations.length > 0 ? (
                <div className="space-y-4">
                  {myRegistrations
                    .filter(reg => isAfter(new Date(reg.event_date), new Date()))
                    .slice(0, 5)
                    .map((registration) => (
                    <div key={registration.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="text-sm font-medium text-gray-900">
                            {registration.event_title}
                          </h4>
                          <p className="text-sm text-gray-500 mt-1">
                            {format(new Date(registration.event_date), 'MMM d, yyyy HH:mm')}
                          </p>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-2 ${
                            registration.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                            registration.status === 'waitlisted' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {registration.status}
                          </span>
                        </div>
                        <Link
                          href={`/events/${registration.event_id}`}
                          className="ml-4 text-primary-600 hover:text-primary-500"
                        >
                          <QrCodeIcon className="h-5 w-5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No registrations</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Start by registering for events below.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Available Events */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Available Events
                </h3>
                <Link
                  href="/events"
                  className="text-sm font-medium text-primary-600 hover:text-primary-500"
                >
                  Browse all
                </Link>
              </div>
            </div>
            <div className="px-6 py-4">
              {eventsLoading ? (
                <div className="animate-pulse space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded"></div>
                  ))}
                </div>
              ) : upcomingEvents && upcomingEvents.length > 0 ? (
                <div className="space-y-4">
                  {upcomingEvents.slice(0, 5).map((event) => (
                    <div key={event.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="text-sm font-medium text-gray-900">
                            {event.title}
                          </h4>
                          <p className="text-sm text-gray-500 mt-1">
                            {format(new Date(event.start_datetime), 'MMM d, yyyy HH:mm')}
                          </p>
                          <div className="flex items-center mt-2 text-xs text-gray-500">
                            <MapPinIcon className="h-4 w-4 mr-1" />
                            {event.venue}
                            <span className="mx-2">•</span>
                            <UserGroupIcon className="h-4 w-4 mr-1" />
                            {event.registered_count}
                            {event.max_participants && ` / ${event.max_participants}`} registered
                          </div>
                        </div>
                        <div className="ml-4 flex flex-col items-end">
                          <span className={`badge ${
                            event.event_type === 'workshop' ? 'badge-blue' :
                            event.event_type === 'seminar' ? 'badge-green' :
                            event.event_type === 'hackathon' ? 'badge-red' :
                            'badge-gray'
                          }`}>
                            {event.event_type}
                          </span>
                          {event.is_registration_open && (
                            <Link
                              href={`/events/${event.id}`}
                              className="mt-2 text-sm font-medium text-primary-600 hover:text-primary-500"
                            >
                              Register
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No events available</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Check back later for new events.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/events"
              className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-primary-500 rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <div>
                <span className="rounded-lg inline-flex p-3 bg-primary-50 text-primary-600 ring-4 ring-white">
                  <CalendarIcon className="h-6 w-6" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Browse Events
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Discover upcoming campus events and workshops.
                </p>
              </div>
            </Link>

            <Link
              href="/my-registrations"
              className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-primary-500 rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <div>
                <span className="rounded-lg inline-flex p-3 bg-green-50 text-green-600 ring-4 ring-white">
                  <UserGroupIcon className="h-6 w-6" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-medium text-gray-900">
                  My Registrations
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  View and manage your event registrations.
                </p>
              </div>
            </Link>

            <Link
              href="/profile"
              className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-primary-500 rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <div>
                <span className="rounded-lg inline-flex p-3 bg-blue-50 text-blue-600 ring-4 ring-white">
                  <StarIcon className="h-6 w-6" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-medium text-gray-900">
                  My Profile
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Update your information and preferences.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  )
}