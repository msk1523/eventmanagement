'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-hot-toast'
import Layout from '@/components/layout/Layout'
import { User } from '@/lib/types'
import { apiGet, apiPut } from '@/lib/api/client'
import { useAuth } from '@/lib/auth/AuthContext'
import { 
  UserCircleIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon,
  KeyIcon,
  EyeIcon,
  EyeSlashIcon,
  AcademicCapIcon,
  EnvelopeIcon,
  PhoneIcon,
  CalendarIcon,
  ShieldCheckIcon,
  IdentificationIcon
} from '@heroicons/react/24/outline'
import { format } from 'date-fns'

const profileUpdateSchema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  student_id: z.string().optional(),
  college: z.string().optional(),
  department: z.string().optional(),
  year_of_study: z.number().min(1).max(4).optional().nullable(),
  phone: z.string().optional(),
})

const passwordChangeSchema = z.object({
  current_password: z.string().min(1, 'Current password is required'),
  new_password: z.string().min(6, 'New password must be at least 6 characters'),
  confirm_password: z.string().min(1, 'Please confirm your new password'),
}).refine((data) => data.new_password === data.confirm_password, {
  message: "Passwords don't match",
  path: ["confirm_password"],
})

type ProfileFormData = z.infer<typeof profileUpdateSchema>
type PasswordFormData = z.infer<typeof passwordChangeSchema>

interface UserWithDetails extends User {
  created_at: string
  updated_at: string
}

export default function ProfilePage() {
  const { user: currentUser, refreshUser } = useAuth()
  const router = useRouter()
  const [userDetails, setUserDetails] = useState<UserWithDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [editingProfile, setEditingProfile] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [updating, setUpdating] = useState(false)

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors },
    reset: resetProfile,
    watch
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileUpdateSchema),
  })

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors },
    reset: resetPassword,
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordChangeSchema),
  })

  const watchYearOfStudy = watch('year_of_study')

  useEffect(() => {
    if (currentUser) {
      fetchUserDetails()
    }
  }, [currentUser])

  const fetchUserDetails = async () => {
    try {
      setLoading(true)
      const data = await apiGet<UserWithDetails>('/users/me')
      setUserDetails(data)
      resetProfile({
        full_name: data.full_name,
        email: data.email,
        student_id: data.student_id || undefined,
        college: data.college || undefined,
        department: data.department || undefined,
        year_of_study: data.year_of_study || undefined,
        phone: data.phone || undefined,
      })
    } catch (error) {
      console.error('Failed to fetch user details:', error)
      toast.error('Failed to load profile details')
    } finally {
      setLoading(false)
    }
  }

  const handleProfileUpdate = async (data: ProfileFormData) => {
    try {
      setUpdating(true)
      const updateData = {
        ...data,
        year_of_study: data.year_of_study || undefined,
        student_id: data.student_id || undefined,
        college: data.college || undefined,
        department: data.department || undefined,
        phone: data.phone || undefined,
      }
      
      const updatedUser = await apiPut<UserWithDetails>('/users/me', updateData)
      setUserDetails(updatedUser)
      setEditingProfile(false)
      toast.success('Profile updated successfully!')
      
      // Refresh user context
      await refreshUser()
    } catch (error) {
      console.error('Failed to update profile:', error)
      // Error handled by API client
    } finally {
      setUpdating(false)
    }
  }

  const handlePasswordChange = async (data: PasswordFormData) => {
    try {
      setUpdating(true)
      await apiPut('/users/me/password', {
        current_password: data.current_password,
        new_password: data.new_password,
      })
      
      setChangingPassword(false)
      resetPassword()
      toast.success('Password updated successfully!')
    } catch (error) {
      console.error('Failed to change password:', error)
      // Error handled by API client
    } finally {
      setUpdating(false)
    }
  }

  const handleCancelEdit = () => {
    setEditingProfile(false)
    if (userDetails) {
      resetProfile({
        full_name: userDetails.full_name,
        email: userDetails.email,
        student_id: userDetails.student_id || undefined,
        college: userDetails.college || undefined,
        department: userDetails.department || undefined,
        year_of_study: userDetails.year_of_study || undefined,
        phone: userDetails.phone || undefined,
      })
    }
  }

  const handleCancelPasswordChange = () => {
    setChangingPassword(false)
    resetPassword()
    setShowCurrentPassword(false)
    setShowNewPassword(false)
    setShowConfirmPassword(false)
  }

  const getRoleIcon = (role: string) => {
    return role === 'admin' ? ShieldCheckIcon : AcademicCapIcon
  }

  const getRoleBadgeColor = (role: string) => {
    return role === 'admin' 
      ? 'bg-purple-100 text-purple-800 border-purple-200' 
      : 'bg-blue-100 text-blue-800 border-blue-200'
  }

  if (loading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="flex items-center space-x-4 mb-8">
              <div className="h-20 w-20 bg-gray-200 rounded-full"></div>
              <div>
                <div className="h-8 bg-gray-200 rounded w-48 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-32"></div>
              </div>
            </div>
            <div className="bg-white shadow rounded-lg p-6">
              <div className="space-y-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="flex justify-between">
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                    <div className="h-4 bg-gray-200 rounded w-48"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  if (!currentUser || !userDetails) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900">Profile not found</h2>
            <p className="mt-2 text-gray-600">Please log in to view your profile.</p>
          </div>
        </div>
      </Layout>
    )
  }

  const RoleIcon = getRoleIcon(userDetails.role)

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-6">
            <div className="relative">
              <div className="h-20 w-20 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {userDetails.full_name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="absolute -bottom-1 -right-1">
                <div className={`w-6 h-6 rounded-full border-2 border-white flex items-center justify-center ${
                  userDetails.role === 'admin' ? 'bg-purple-500' : 'bg-blue-500'
                }`}>
                  <RoleIcon className="h-3 w-3 text-white" />
                </div>
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{userDetails.full_name}</h1>
              <div className="flex items-center mt-2 space-x-3">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium border ${getRoleBadgeColor(userDetails.role)}`}>
                  <RoleIcon className="h-4 w-4 mr-1" />
                  {userDetails.role.charAt(0).toUpperCase() + userDetails.role.slice(1)}
                </span>
                <span className="text-sm text-gray-500">
                  Member since {format(new Date(userDetails.created_at), 'MMMM yyyy')}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Profile Information */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-medium text-gray-900">Profile Information</h2>
                  {!editingProfile ? (
                    <button
                      onClick={() => setEditingProfile(true)}
                      className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded text-indigo-700 bg-indigo-100 hover:bg-indigo-200"
                    >
                      <PencilIcon className="h-4 w-4 mr-1" />
                      Edit
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={handleCancelEdit}
                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded text-gray-700 bg-white hover:bg-gray-50"
                      >
                        <XMarkIcon className="h-4 w-4 mr-1" />
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="px-6 py-6">
                {!editingProfile ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-500">Full Name</label>
                        <div className="mt-1 flex items-center">
                          <UserCircleIcon className="h-5 w-5 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">{userDetails.full_name}</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-500">Email</label>
                        <div className="mt-1 flex items-center">
                          <EnvelopeIcon className="h-5 w-5 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">{userDetails.email}</span>
                        </div>
                      </div>

                      {userDetails.student_id && (
                        <div>
                          <label className="block text-sm font-medium text-gray-500">Student ID</label>
                          <div className="mt-1 flex items-center">
                            <IdentificationIcon className="h-5 w-5 text-gray-400 mr-2" />
                            <span className="text-sm text-gray-900">{userDetails.student_id}</span>
                          </div>
                        </div>
                      )}

                      {userDetails.phone && (
                        <div>
                          <label className="block text-sm font-medium text-gray-500">Phone</label>
                          <div className="mt-1 flex items-center">
                            <PhoneIcon className="h-5 w-5 text-gray-400 mr-2" />
                            <span className="text-sm text-gray-900">{userDetails.phone}</span>
                          </div>
                        </div>
                      )}

                      {userDetails.role === 'student' && (
                        <>
                          {userDetails.college && (
                            <div>
                              <label className="block text-sm font-medium text-gray-500">College</label>
                              <div className="mt-1 flex items-center">
                                <AcademicCapIcon className="h-5 w-5 text-gray-400 mr-2" />
                                <span className="text-sm text-gray-900">{userDetails.college}</span>
                              </div>
                            </div>
                          )}

                          {userDetails.department && (
                            <div>
                              <label className="block text-sm font-medium text-gray-500">Department</label>
                              <div className="mt-1 text-sm text-gray-900">{userDetails.department}</div>
                            </div>
                          )}

                          {userDetails.year_of_study && (
                            <div>
                              <label className="block text-sm font-medium text-gray-500">Year of Study</label>
                              <div className="mt-1 text-sm text-gray-900">Year {userDetails.year_of_study}</div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitProfile(handleProfileUpdate)} className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Full Name *</label>
                        <input
                          type="text"
                          {...registerProfile('full_name')}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        {profileErrors.full_name && (
                          <p className="mt-1 text-sm text-red-600">{profileErrors.full_name.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Email *</label>
                        <input
                          type="email"
                          {...registerProfile('email')}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        {profileErrors.email && (
                          <p className="mt-1 text-sm text-red-600">{profileErrors.email.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Student ID</label>
                        <input
                          type="text"
                          {...registerProfile('student_id')}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        {profileErrors.student_id && (
                          <p className="mt-1 text-sm text-red-600">{profileErrors.student_id.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Phone</label>
                        <input
                          type="tel"
                          {...registerProfile('phone')}
                          className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        {profileErrors.phone && (
                          <p className="mt-1 text-sm text-red-600">{profileErrors.phone.message}</p>
                        )}
                      </div>

                      {userDetails.role === 'student' && (
                        <>
                          <div>
                            <label className="block text-sm font-medium text-gray-700">College</label>
                            <input
                              type="text"
                              {...registerProfile('college')}
                              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                            />
                            {profileErrors.college && (
                              <p className="mt-1 text-sm text-red-600">{profileErrors.college.message}</p>
                            )}
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700">Department</label>
                            <input
                              type="text"
                              {...registerProfile('department')}
                              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                            />
                            {profileErrors.department && (
                              <p className="mt-1 text-sm text-red-600">{profileErrors.department.message}</p>
                            )}
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Year of Study</label>
                            <select
                              {...registerProfile('year_of_study', { valueAsNumber: true })}
                              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                            >
                              <option value="">Select Year</option>
                              <option value={1}>1st Year</option>
                              <option value={2}>2nd Year</option>
                              <option value={3}>3rd Year</option>
                              <option value={4}>4th Year</option>
                            </select>
                            {profileErrors.year_of_study && (
                              <p className="mt-1 text-sm text-red-600">{profileErrors.year_of_study.message}</p>
                            )}
                          </div>
                        </>
                      )}
                    </div>

                    <div className="flex justify-end space-x-3">
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={updating}
                        className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                      >
                        {updating ? (
                          <>
                            <div className="animate-spin -ml-1 mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full inline-block"></div>
                            Saving...
                          </>
                        ) : (
                          <>
                            <CheckIcon className="h-4 w-4 mr-1 inline" />
                            Save Changes
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Account Settings */}
          <div className="space-y-6">
            {/* Account Info */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Account Info</h3>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500">Member Since</label>
                  <div className="mt-1 flex items-center">
                    <CalendarIcon className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-900">
                      {format(new Date(userDetails.created_at), 'MMMM d, yyyy')}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Last Updated</label>
                  <div className="mt-1 flex items-center">
                    <CalendarIcon className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-900">
                      {format(new Date(userDetails.updated_at), 'MMMM d, yyyy')}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Account Status</label>
                  <div className="mt-1">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <CheckIcon className="h-3 w-3 mr-1" />
                      Active
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Password Change */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Security</h3>
                  {!changingPassword && (
                    <button
                      onClick={() => setChangingPassword(true)}
                      className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded text-indigo-700 bg-indigo-100 hover:bg-indigo-200"
                    >
                      <KeyIcon className="h-4 w-4 mr-1" />
                      Change Password
                    </button>
                  )}
                </div>
              </div>

              <div className="px-6 py-4">
                {!changingPassword ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Password</label>
                    <div className="mt-1 text-sm text-gray-900">••••••••••••</div>
                    <p className="mt-1 text-xs text-gray-500">
                      Last changed {format(new Date(userDetails.updated_at), 'MMMM d, yyyy')}
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitPassword(handlePasswordChange)} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Current Password</label>
                      <div className="mt-1 relative">
                        <input
                          type={showCurrentPassword ? 'text' : 'password'}
                          {...registerPassword('current_password')}
                          className="block w-full pr-10 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        >
                          {showCurrentPassword ? (
                            <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                          ) : (
                            <EyeIcon className="h-5 w-5 text-gray-400" />
                          )}
                        </button>
                      </div>
                      {passwordErrors.current_password && (
                        <p className="mt-1 text-sm text-red-600">{passwordErrors.current_password.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">New Password</label>
                      <div className="mt-1 relative">
                        <input
                          type={showNewPassword ? 'text' : 'password'}
                          {...registerPassword('new_password')}
                          className="block w-full pr-10 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                        >
                          {showNewPassword ? (
                            <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                          ) : (
                            <EyeIcon className="h-5 w-5 text-gray-400" />
                          )}
                        </button>
                      </div>
                      {passwordErrors.new_password && (
                        <p className="mt-1 text-sm text-red-600">{passwordErrors.new_password.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Confirm New Password</label>
                      <div className="mt-1 relative">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          {...registerPassword('confirm_password')}
                          className="block w-full pr-10 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? (
                            <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                          ) : (
                            <EyeIcon className="h-5 w-5 text-gray-400" />
                          )}
                        </button>
                      </div>
                      {passwordErrors.confirm_password && (
                        <p className="mt-1 text-sm text-red-600">{passwordErrors.confirm_password.message}</p>
                      )}
                    </div>

                    <div className="flex justify-end space-x-3">
                      <button
                        type="button"
                        onClick={handleCancelPasswordChange}
                        className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={updating}
                        className="px-3 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                      >
                        {updating ? (
                          <>
                            <div className="animate-spin -ml-1 mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full inline-block"></div>
                            Updating...
                          </>
                        ) : (
                          'Update Password'
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}