import React, { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  Linking,
  TextInput,
  Modal,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { EventsStackParamList, Event, RegistrationCreate } from '../../types'
import { StackNavigationProp } from '@react-navigation/stack'
import { RouteProp } from '@react-navigation/native'
import { apiGet, apiPost } from '../../services/api'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

interface Props {
  navigation: StackNavigationProp<EventsStackParamList, 'EventDetails'>
  route: RouteProp<EventsStackParamList, 'EventDetails'>
}

const registrationSchema = z.object({
  notes: z.string().optional(),
  emergency_contact: z.string().optional(),
  dietary_requirements: z.string().optional(),
})

type RegistrationFormData = z.infer<typeof registrationSchema>

export default function EventDetailsScreen({ navigation, route }: Props) {
  const { eventId } = route.params
  const [showRegistrationModal, setShowRegistrationModal] = useState(false)
  const queryClient = useQueryClient()

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
  })

  // Fetch event details
  const {
    data: event,
    isLoading: eventLoading,
    error: eventError,
  } = useQuery({
    queryKey: ['event', eventId],
    queryFn: () => apiGet<Event>(`/events/${eventId}`),
  })

  // Check if user is already registered
  const {
    data: userRegistrations = [],
    isLoading: registrationsLoading,
  } = useQuery({
    queryKey: ['userRegistrations'],
    queryFn: () => apiGet('/registrations/my-registrations'),
  })

  // Registration mutation
  const registerMutation = useMutation({
    mutationFn: (data: RegistrationCreate) => apiPost('/registrations/', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userRegistrations'] })
      queryClient.invalidateQueries({ queryKey: ['event', eventId] })
      setShowRegistrationModal(false)
      reset()
      Alert.alert(
        'Registration Successful! 🎉',
        'You have been registered for this event. Check your registered events for your digital ticket.',
        [{ text: 'OK' }]
      )
    },
    onError: (error: any) => {
      Alert.alert(
        'Registration Failed',
        error.response?.data?.detail || 'Failed to register for event. Please try again.'
      )
    },
  })

  const isRegistered = userRegistrations.some(
    (reg: any) => reg.event_id === eventId && reg.status !== 'cancelled'
  )

  const onRegister = (data: RegistrationFormData) => {
    if (!event) return
    
    const registrationData: RegistrationCreate = {
      event_id: eventId,
      notes: data.notes || undefined,
      emergency_contact: data.emergency_contact || undefined,
      dietary_requirements: data.dietary_requirements || undefined,
    }
    
    registerMutation.mutate(registrationData)
  }

  const handleContactPress = (type: 'email' | 'phone', value: string) => {
    const url = type === 'email' ? `mailto:${value}` : `tel:${value}`
    Linking.openURL(url)
  }

  const canRegister = () => {
    if (!event) return false
    if (isRegistered) return false
    if (!event.registration_required) return false
    if (!event.is_registration_open) return false
    if (event.max_participants && event.registered_count >= event.max_participants) return false
    if (new Date(event.start_datetime) <= new Date()) return false
    return true
  }

  const getEventTypeColor = (eventType: string) => {
    const colors: Record<string, string[]> = {
      workshop: ['#10B981', '#059669'],
      seminar: ['#3B82F6', '#2563EB'],
      hackathon: ['#8B5CF6', '#7C3AED'],
      tech_talk: ['#F59E0B', '#D97706'],
      festival: ['#EC4899', '#DB2777'],
      sports: ['#EF4444', '#DC2626'],
      cultural: ['#F59E0B', '#D97706'],
      other: ['#6B7280', '#4B5563'],
    }
    return colors[eventType] || colors.other
  }

  if (eventLoading || registrationsLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading event details...</Text>
        </View>
      </SafeAreaView>
    )
  }

  if (eventError || !event) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.errorTitle}>Event not found</Text>
          <Text style={styles.errorText}>This event may have been removed or is no longer available.</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  const eventColors = getEventTypeColor(event.event_type)
  const isUpcoming = new Date(event.start_datetime) > new Date()

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBackButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Event Details</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Event Image */}
        <View style={styles.imageContainer}>
          {event.image_url ? (
            <Image source={{ uri: event.image_url }} style={styles.eventImage} />
          ) : (
            <LinearGradient colors={eventColors} style={styles.eventImagePlaceholder}>
              <Text style={styles.eventTypeEmoji}>
                {event.event_type === 'workshop' && '🛠️'}
                {event.event_type === 'seminar' && '📚'}
                {event.event_type === 'hackathon' && '💻'}
                {event.event_type === 'tech_talk' && '🗣️'}
                {event.event_type === 'festival' && '🎉'}
                {event.event_type === 'sports' && '⚽'}
                {event.event_type === 'cultural' && '🎭'}
                {event.event_type === 'other' && '📅'}
              </Text>
            </LinearGradient>
          )}
          
          {/* Event Type Badge */}
          <View style={styles.eventTypeBadge}>
            <LinearGradient colors={eventColors} style={styles.badgeGradient}>
              <Text style={styles.eventTypeText}>
                {event.event_type.replace('_', ' ').toUpperCase()}
              </Text>
            </LinearGradient>
          </View>

          {/* Registration Status Badge */}
          {isRegistered && (
            <View style={styles.registeredBadge}>
              <Text style={styles.registeredBadgeText}>✓ REGISTERED</Text>
            </View>
          )}
        </View>

        {/* Event Content */}
        <View style={styles.content}>
          {/* Title and Basic Info */}
          <View style={styles.titleSection}>
            <Text style={styles.eventTitle}>{event.title}</Text>
            <Text style={styles.organizer}>Organized by {event.organizer}</Text>
          </View>

          {/* Date and Time */}
          <View style={styles.infoSection}>
            <View style={styles.infoRow}>
              <Ionicons name="calendar" size={20} color="#667eea" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Date & Time</Text>
                <Text style={styles.infoValue}>
                  {format(new Date(event.start_datetime), 'EEEE, MMMM d, yyyy')}
                </Text>
                <Text style={styles.infoSubValue}>
                  {format(new Date(event.start_datetime), 'h:mm a')} - {format(new Date(event.end_datetime), 'h:mm a')}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="location" size={20} color="#667eea" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Venue</Text>
                <Text style={styles.infoValue}>{event.venue}</Text>
                {event.location_details && (
                  <Text style={styles.infoSubValue}>{event.location_details}</Text>
                )}
              </View>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="people" size={20} color="#667eea" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Registration</Text>
                <Text style={styles.infoValue}>
                  {event.registered_count}
                  {event.max_participants && ` / ${event.max_participants}`} registered
                </Text>
                {event.registration_deadline && (
                  <Text style={styles.infoSubValue}>
                    Deadline: {format(new Date(event.registration_deadline), 'MMM d, yyyy h:mm a')}
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="cash" size={20} color="#667eea" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Price</Text>
                <Text style={[styles.infoValue, event.is_free && styles.freeText]}>
                  {event.is_free ? 'Free Event' : `₹${event.registration_fee}`}
                </Text>
              </View>
            </View>
          </View>

          {/* Description */}
          {event.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About This Event</Text>
              <Text style={styles.description}>{event.description}</Text>
            </View>
          )}

          {/* Requirements */}
          {event.requirements && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>What to Bring</Text>
              <Text style={styles.description}>{event.requirements}</Text>
            </View>
          )}

          {/* Tags */}
          {event.tags && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tags</Text>
              <View style={styles.tagsContainer}>
                {event.tags.split(',').map((tag, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>#{tag.trim()}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Contact Information */}
          {(event.contact_email || event.contact_phone) && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Contact Information</Text>
              {event.contact_email && (
                <TouchableOpacity
                  style={styles.contactRow}
                  onPress={() => handleContactPress('email', event.contact_email!)}
                >
                  <Ionicons name="mail" size={20} color="#667eea" />
                  <Text style={styles.contactText}>{event.contact_email}</Text>
                </TouchableOpacity>
              )}
              {event.contact_phone && (
                <TouchableOpacity
                  style={styles.contactRow}
                  onPress={() => handleContactPress('phone', event.contact_phone!)}
                >
                  <Ionicons name="call" size={20} color="#667eea" />
                  <Text style={styles.contactText}>{event.contact_phone}</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Registration Button */}
      {isUpcoming && event.registration_required && (
        <View style={styles.footer}>
          {isRegistered ? (
            <View style={styles.registeredContainer}>
              <Ionicons name="checkmark-circle" size={24} color="#10B981" />
              <Text style={styles.registeredText}>You're registered for this event!</Text>
            </View>
          ) : canRegister() ? (
            <TouchableOpacity
              style={styles.registerButton}
              onPress={() => setShowRegistrationModal(true)}
            >
              <LinearGradient colors={eventColors} style={styles.registerButtonGradient}>
                <Text style={styles.registerButtonText}>Register for Event</Text>
              </LinearGradient>
            </TouchableOpacity>
          ) : (
            <View style={styles.unavailableContainer}>
              <Text style={styles.unavailableText}>
                {event.max_participants && event.registered_count >= event.max_participants
                  ? 'Event is full'
                  : !event.is_registration_open
                  ? 'Registration closed'
                  : 'Registration not available'
                }
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Registration Modal */}
      <Modal
        visible={showRegistrationModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowRegistrationModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Event Registration</Text>
            <TouchableOpacity
              onPress={() => setShowRegistrationModal(false)}
            >
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.modalEventInfo}>
              <Text style={styles.modalEventTitle}>{event.title}</Text>
              <Text style={styles.modalEventDate}>
                {format(new Date(event.start_datetime), 'MMM d, yyyy h:mm a')}
              </Text>
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formSectionTitle}>Additional Information (Optional)</Text>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Special Notes</Text>
                <Controller
                  control={control}
                  name="notes"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={styles.textInput}
                      placeholder="Any special requirements or notes..."
                      placeholderTextColor="#9CA3AF"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      multiline
                      numberOfLines={3}
                    />
                  )}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Emergency Contact</Text>
                <Controller
                  control={control}
                  name="emergency_contact"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={styles.textInput}
                      placeholder="Emergency contact number..."
                      placeholderTextColor="#9CA3AF"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      keyboardType="phone-pad"
                    />
                  )}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Dietary Requirements</Text>
                <Controller
                  control={control}
                  name="dietary_requirements"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={styles.textInput}
                      placeholder="Any dietary restrictions or allergies..."
                      placeholderTextColor="#9CA3AF"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      multiline
                      numberOfLines={2}
                    />
                  )}
                />
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowRegistrationModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleSubmit(onRegister)}
              disabled={registerMutation.isPending}
            >
              <LinearGradient colors={eventColors} style={styles.confirmButtonGradient}>
                <Text style={styles.confirmButtonText}>
                  {registerMutation.isPending ? 'Registering...' : 'Confirm Registration'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerBackButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    height: 240,
    position: 'relative',
  },
  eventImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  eventImagePlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventTypeEmoji: {
    fontSize: 48,
  },
  eventTypeBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    borderRadius: 8,
    overflow: 'hidden',
  },
  badgeGradient: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  eventTypeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
  },
  registeredBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#10B981',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  registeredBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    padding: 20,
  },
  titleSection: {
    marginBottom: 24,
  },
  eventTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  organizer: {
    fontSize: 16,
    color: '#6B7280',
  },
  infoSection: {
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  infoContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: '#1F2937',
    marginBottom: 2,
  },
  infoSubValue: {
    fontSize: 14,
    color: '#6B7280',
  },
  freeText: {
    color: '#10B981',
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 14,
    color: '#374151',
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  contactText: {
    fontSize: 16,
    color: '#667eea',
    marginLeft: 12,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  registeredContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  registeredText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10B981',
    marginLeft: 8,
  },
  registerButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  registerButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  registerButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  unavailableContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  unavailableText: {
    fontSize: 16,
    color: '#6B7280',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#667eea',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalEventInfo: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  modalEventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  modalEventDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  formSection: {
    marginBottom: 24,
  },
  formSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1F2937',
    textAlignVertical: 'top',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginRight: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  confirmButton: {
    flex: 2,
    borderRadius: 8,
    overflow: 'hidden',
    marginLeft: 8,
  },
  confirmButtonGradient: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
})