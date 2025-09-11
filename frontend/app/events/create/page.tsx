'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-hot-toast'
import Layout from '@/components/layout/Layout'
import { EventCreate, EventType } from '@/lib/types'
import { apiPost } from '@/lib/api/client'
import { CalendarIcon, MapPinIcon, UserGroupIcon, ClockIcon } from '@heroicons/react/24/outline'

const eventCreateSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  event_type: z.enum(['workshop', 'seminar', 'hackathon', 'tech_talk', 'festival', 'sports', 'cultural', 'other']),
  status: z.enum(['draft', 'published', 'cancelled']).default('published'),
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

type EventFormData = z.infer<typeof eventCreateSchema>

export default function CreateEventPage() {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<EventFormData>({
    resolver: zodResolver(eventCreateSchema),
    defaultValues: {
      registration_required: true,
      is_free: true,
      registration_fee: 0,
      event_type: 'workshop' as EventType,
      status: 'published' as const
    }
  })

  const isFree = watch('is_free')
  const registrationRequired = watch('registration_required')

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

      await apiPost('/events/', eventData)
      toast.success('Event created successfully!')
      router.push('/dashboard')
    } catch (error: any) {
      console.error('Failed to create event:', error)
      // Ensure we never render objects as text
      let errorMessage = 'Failed to create event'
      
      if (error.response?.data?.detail) {
        const detail = error.response.data.detail
        if (Array.isArray(detail)) {
          errorMessage = detail.map(err => err.msg || err.message).join(', ')
        } else if (typeof detail === 'string') {
          errorMessage = detail
        }
      }
      
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  // Generate datetime-local format for inputs
  const getMinDateTime = () => {
    const now = new Date()
    now.setHours(now.getHours() + 1) // At least 1 hour from now
    return now.toISOString().slice(0, 16)
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Create New Event</h1>
              <p className="mt-2 text-gray-600">
                Fill in the details below to create a new campus event
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.back()}
              className="text-gray-500 hover:text-gray-700"
            >
              ← Back
            </button>
          </div>
        </div>

        {/* Form */}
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
              </div>
            </div>

            {/* Date and Time */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <ClockIcon className="h-5 w-5 mr-2" />
                Date and Time
              </h2>
              
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="start_datetime" className="block text-sm font-medium text-gray-700">
                    Start Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    {...register('start_datetime')}
                    min={getMinDateTime()}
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
                    min={getMinDateTime()}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                  />
                  {errors.end_datetime && (
                    <p className="mt-1 text-sm text-red-600">{errors.end_datetime.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="registration_deadline" className="block text-sm font-medium text-gray-700">
                    Registration Deadline (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    {...register('registration_deadline')}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    Leave empty to allow registration until event starts
                  </p>
                  {errors.registration_deadline && (
                    <p className="mt-1 text-sm text-red-600">{errors.registration_deadline.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <MapPinIcon className="h-5 w-5 mr-2" />
                Location
              </h2>
              
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="venue" className="block text-sm font-medium text-gray-700">
                    Venue *
                  </label>
                  <input
                    type="text"
                    {...register('venue')}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                    placeholder="e.g., Computer Lab A, Main Auditorium"
                  />
                  {errors.venue && (
                    <p className="mt-1 text-sm text-red-600">{errors.venue.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="location_details" className="block text-sm font-medium text-gray-700">
                    Location Details
                  </label>
                  <input
                    type="text"
                    {...register('location_details')}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                    placeholder="e.g., Building 3, Floor 2, Room 201"
                  />
                </div>
              </div>
            </div>

            {/* Registration Settings */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <UserGroupIcon className="h-5 w-5 mr-2" />
                Registration Settings
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    {...register('registration_required')}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label htmlFor="registration_required" className="ml-2 block text-sm text-gray-900">
                    Registration required
                  </label>
                </div>

                {registrationRequired && (
                  <div>
                    <label htmlFor="max_participants" className="block text-sm font-medium text-gray-700">
                      Maximum Participants (Optional)
                    </label>
                    <input
                      type="number"
                      {...register('max_participants', { valueAsNumber: true })}
                      min="1"
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                      placeholder="e.g., 50"
                    />
                    <p className="mt-1 text-sm text-gray-500">
                      Leave empty for unlimited capacity
                    </p>
                  </div>
                )}

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    {...register('is_free')}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label htmlFor="is_free" className="ml-2 block text-sm text-gray-900">
                    Free event
                  </label>
                </div>

                {!isFree && (
                  <div>
                    <label htmlFor="registration_fee" className="block text-sm font-medium text-gray-700">
                      Registration Fee (₹)
                    </label>
                    <input
                      type="number"
                      {...register('registration_fee', { valueAsNumber: true })}
                      min="0"
                      step="0.01"
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                      placeholder="0.00"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Additional Information */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Additional Information</h2>
              
              <div className="space-y-4">
                <div>
                  <label htmlFor="requirements" className="block text-sm font-medium text-gray-700">
                    Requirements (What to bring)
                  </label>
                  <textarea
                    {...register('requirements')}
                    rows={3}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                    placeholder="e.g., Laptop, notebook, pen, basic programming knowledge"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact_email" className="block text-sm font-medium text-gray-700">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      {...register('contact_email')}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                      placeholder="organizer@university.edu"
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
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="tags" className="block text-sm font-medium text-gray-700">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    {...register('tags')}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                    placeholder="e.g., programming, python, beginners, hands-on"
                  />
                </div>

                <div>
                  <label htmlFor="image_url" className="block text-sm font-medium text-gray-700">
                    Event Image URL (Optional)
                  </label>
                  <input
                    type="url"
                    {...register('image_url')}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                    placeholder="https://example.com/event-image.jpg"
                  />
                  {errors.image_url && (
                    <p className="mt-1 text-sm text-red-600">{errors.image_url.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-3 pt-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin -ml-1 mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    Create Event
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}