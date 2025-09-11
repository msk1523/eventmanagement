'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-hot-toast'
import Layout from '@/components/layout/Layout'
import { EventCreate, EventType, Event } from '@/lib/types'
import { apiGet, apiPut } from '@/lib/api/client'
import { CalendarIcon, MapPinIcon, UserGroupIcon, ClockIcon } from '@heroicons/react/24/outline'

const eventEditSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  event_type: z.enum(['workshop', 'seminar', 'hackathon', 'tech_talk', 'festival', 'sports', 'cultural', 'other']),
  status: z.enum(['draft', 'published', 'cancelled']),
  start_datetime: z.string().min(1, 'Start date and time is required'),
  end_datetime: z.string().min(1, 'End date and time is required'),
  registration_deadline: z.string().optional(),
  venue: z.string().min(3, 'Venue is required'),
  location_details: z.string().optional(),
  max_participants: z.number().positive().optional(),
  registration_required: z.boolean(),
  is_free: z.boolean(),
  registration_fee: z.number().min(0).default(0),
  organizer: z.string().min(2, 'Organizer name is required'),
  contact_email: z.string().email().optional().or(z.literal('')),
  contact_phone: z.string().optional(),
  requirements: z.string().optional(),
  tags: z.string().optional(),
  image_url: z.string().url().optional().or(z.literal(''))
}).refine((data) => {
  const start = new Date(data.start_datetime)
  const end = new Date(data.end_datetime)
  return end > start
}, {
  message: "End time must be after start time",
  path: ["end_datetime"]
}).refine((data) => {
  if (!data.registration_deadline) return true
  const deadline = new Date(data.registration_deadline)
  const start = new Date(data.start_datetime)
  return deadline <= start
}, {
  message: "Registration deadline must be before event start time",
  path: ["registration_deadline"]
})

type EventFormData = z.infer<typeof eventEditSchema>

export default function EditEventPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingEvent, setIsLoadingEvent] = useState(true)
  const router = useRouter()
  const params = useParams()
  const eventId = params.id as string

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EventFormData>({
    resolver: zodResolver(eventEditSchema),
  })

  const isFree = watch('is_free')
  const registrationRequired = watch('registration_required')

  // Load event data
  useEffect(() => {
    const loadEvent = async () => {
      try {
        setIsLoadingEvent(true)
        const event: Event = await apiGet(`/events/${eventId}`)
        
        // Populate form with existing data
        setValue('title', event.title)
        setValue('description', event.description || '')
        setValue('event_type', event.event_type)
        setValue('status', event.status as 'draft' | 'published' | 'cancelled')
        setValue('start_datetime', new Date(event.start_datetime).toISOString().slice(0, 16))
        setValue('end_datetime', new Date(event.end_datetime).toISOString().slice(0, 16))
        setValue('registration_deadline', event.registration_deadline ? new Date(event.registration_deadline).toISOString().slice(0, 16) : '')
        setValue('venue', event.venue)
        setValue('location_details', event.location_details || '')
        setValue('max_participants', event.max_participants || undefined)
        setValue('registration_required', event.registration_required)
        setValue('is_free', event.is_free)
        setValue('registration_fee', event.registration_fee)
        setValue('organizer', event.organizer)
        setValue('contact_email', event.contact_email || '')
        setValue('contact_phone', event.contact_phone || '')
        setValue('requirements', event.requirements || '')
        setValue('tags', event.tags || '')
        setValue('image_url', event.image_url || '')
      } catch (error: any) {
        console.error('Failed to load event:', error)
        toast.error('Failed to load event details')
        router.push('/events')
      } finally {
        setIsLoadingEvent(false)
      }
    }

    if (eventId) {
      loadEvent()
    }
  }, [eventId, setValue, router])

  const onSubmit = async (data: EventFormData) => {
    try {
      setIsLoading(true)
      
      // Convert string dates to ISO format
      const eventData: EventCreate = {
        ...data,
        start_datetime: new Date(data.start_datetime).toISOString(),
        end_datetime: new Date(data.end_datetime).toISOString(),
        registration_deadline: data.registration_deadline 
          ? new Date(data.registration_deadline).toISOString() 
          : undefined,
        max_participants: data.max_participants || undefined,
        contact_email: data.contact_email || undefined,
        contact_phone: data.contact_phone || undefined,
        requirements: data.requirements || undefined,
        tags: data.tags || undefined,
        image_url: data.image_url || undefined,
        registration_fee: isFree ? 0 : (data.registration_fee || 0)
      }

      await apiPut(`/events/${eventId}`, eventData)
      toast.success('Event updated successfully!')
      // Use replace so the edit page is not kept in the history stack
      router.replace(`/events/${eventId}`)
    } catch (error: any) {
      console.error('Failed to update event:', error)
      toast.error(error.response?.data?.detail || 'Failed to update event')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoadingEvent) {
    return (
      <Layout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading event details...</p>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Edit Event</h1>
            <p className="mt-2 text-gray-600">Update the event details below</p>
          </div>

          <div className="bg-white shadow rounded-lg">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 p-6">
              {/* Basic Information */}
              <div className="border-b border-gray-200 pb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
                
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                      Event Title *
                    </label>
                    <input
                      type="text"
                      {...register('title')}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                      placeholder="e.g., Python Programming Workshop"
                    />
                    {errors.title && (
                      <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                      Description
                    </label>
                    <textarea
                      {...register('description')}
                      rows={4}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                      placeholder="Describe what this event is about, what attendees will learn or do..."
                    />
                    {errors.description && (
                      <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="event_type" className="block text-sm font-medium text-gray-700">
                      Event Type *
                    </label>
                    <select
                      {...register('event_type')}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="workshop">Workshop</option>
                      <option value="seminar">Seminar</option>
                      <option value="hackathon">Hackathon</option>
                      <option value="tech_talk">Tech Talk</option>
                      <option value="festival">Festival</option>
                      <option value="sports">Sports</option>
                      <option value="cultural">Cultural</option>
                      <option value="other">Other</option>
                    </select>
                    {errors.event_type && (
                      <p className="mt-1 text-sm text-red-600">{errors.event_type.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                      Status *
                    </label>
                    <select
                      {...register('status')}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="published">Published (Open for Registration)</option>
                      <option value="draft">Draft (Not Public)</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    {errors.status && (
                      <p className="mt-1 text-sm text-red-600">{errors.status.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="organizer" className="block text-sm font-medium text-gray-700">
                      Organizer *
                    </label>
                    <input
                      type="text"
                      {...register('organizer')}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                      placeholder="e.g., Computer Science Department"
                    />
                    {errors.organizer && (
                      <p className="mt-1 text-sm text-red-600">{errors.organizer.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="venue" className="block text-sm font-medium text-gray-700">
                      Venue *
                    </label>
                    <input
                      type="text"
                      {...register('venue')}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                      placeholder="e.g., Main Auditorium"
                    />
                    {errors.venue && (
                      <p className="mt-1 text-sm text-red-600">{errors.venue.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Date & Time */}
              <div className="border-b border-gray-200 pb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Date & Time</h2>
                
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="start_datetime" className="block text-sm font-medium text-gray-700">
                      Start Date & Time *
                    </label>
                    <input
                      type="datetime-local"
                      {...register('start_datetime')}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                    />
                    {errors.start_datetime && (
                      <p className="mt-1 text-sm text-red-600">{errors.start_datetime.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="end_datetime" className="block text-sm font-medium text-gray-700">
                      End Date & Time *
                    </label>
                    <input
                      type="datetime-local"
                      {...register('end_datetime')}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                    />
                    {errors.end_datetime && (
                      <p className="mt-1 text-sm text-red-600">{errors.end_datetime.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="registration_deadline" className="block text-sm font-medium text-gray-700">
                      Registration Deadline
                    </label>
                    <input
                      type="datetime-local"
                      {...register('registration_deadline')}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                    />
                    {errors.registration_deadline && (
                      <p className="mt-1 text-sm text-red-600">{errors.registration_deadline.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Registration Settings */}
              <div className="border-b border-gray-200 pb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Registration Settings</h2>
                
                <div className="space-y-6">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      {...register('registration_required')}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-900">
                      Registration Required
                    </label>
                  </div>

                  {registrationRequired && (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label htmlFor="max_participants" className="block text-sm font-medium text-gray-700">
                          Maximum Participants
                        </label>
                        <input
                          type="number"
                          {...register('max_participants', { valueAsNumber: true })}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                          placeholder="Leave empty for unlimited"
                        />
                        {errors.max_participants && (
                          <p className="mt-1 text-sm text-red-600">{errors.max_participants.message}</p>
                        )}
                      </div>

                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          {...register('is_free')}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <label className="ml-2 block text-sm text-gray-900">
                          Free Event
                        </label>
                      </div>

                      {!isFree && (
                        <div>
                          <label htmlFor="registration_fee" className="block text-sm font-medium text-gray-700">
                            Registration Fee (₹)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            {...register('registration_fee', { valueAsNumber: true })}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                          />
                          {errors.registration_fee && (
                            <p className="mt-1 text-sm text-red-600">{errors.registration_fee.message}</p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Contact Information */}
              <div className="border-b border-gray-200 pb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h2>
                
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact_email" className="block text-sm font-medium text-gray-700">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      {...register('contact_email')}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                      placeholder="contact@example.com"
                    />
                    {errors.contact_email && (
                      <p className="mt-1 text-sm text-red-600">{errors.contact_email.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact_phone" className="block text-sm font-medium text-gray-700">
                      Contact Phone
                    </label>
                    <input
                      type="tel"
                      {...register('contact_phone')}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                      placeholder="+91 9876543210"
                    />
                    {errors.contact_phone && (
                      <p className="mt-1 text-sm text-red-600">{errors.contact_phone.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div className="pb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Additional Information</h2>
                
                <div className="space-y-6">
                  <div>
                    <label htmlFor="requirements" className="block text-sm font-medium text-gray-700">
                      Requirements
                    </label>
                    <textarea
                      {...register('requirements')}
                      rows={3}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                      placeholder="Any prerequisites or requirements for attendees..."
                    />
                    {errors.requirements && (
                      <p className="mt-1 text-sm text-red-600">{errors.requirements.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="tags" className="block text-sm font-medium text-gray-700">
                      Tags
                    </label>
                    <input
                      type="text"
                      {...register('tags')}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                      placeholder="python, programming, workshop (comma-separated)"
                    />
                    {errors.tags && (
                      <p className="mt-1 text-sm text-red-600">{errors.tags.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="image_url" className="block text-sm font-medium text-gray-700">
                      Image URL
                    </label>
                    <input
                      type="url"
                      {...register('image_url')}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                      placeholder="https://example.com/image.jpg"
                    />
                    {errors.image_url && (
                      <p className="mt-1 text-sm text-red-600">{errors.image_url.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Updating...' : 'Update Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  )
}