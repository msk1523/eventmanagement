import React, { useState, useCallback } from 'react'
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  Modal,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
// QRCode temporarily removed due to version conflicts
import { RegistrationsStackParamList, RegistrationWithDetails } from '../../types'
import { StackNavigationProp } from '@react-navigation/stack'
import { apiGet, apiDelete } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'

interface Props {
  navigation: StackNavigationProp<RegistrationsStackParamList, 'RegistrationsList'>
}

export default function MyEventsScreen({ navigation }: Props) {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'upcoming' | 'past'>('upcoming')
  const [selectedTicket, setSelectedTicket] = useState<RegistrationWithDetails | null>(null)
  const [showTicketModal, setShowTicketModal] = useState(false)
  const queryClient = useQueryClient()
  const { user } = useAuth()

  const {
    data: registrations = [],
    isLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: ['userRegistrations'],
    queryFn: () => apiGet<RegistrationWithDetails[]>('/registrations/my-registrations'),
  })

  const cancelRegistrationMutation = useMutation({
    mutationFn: (registrationId: number) => apiDelete(`/registrations/${registrationId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userRegistrations'] })
      Alert.alert('Success', 'Registration cancelled successfully')
    },
    onError: (error: any) => {
      Alert.alert(
        'Error',
        error.response?.data?.detail || 'Failed to cancel registration'
      )
    },
  })

  const filteredRegistrations = registrations.filter((registration) => {
    if (registration.status === 'cancelled') return false
    
    const eventDate = new Date(registration.event_date)
    const now = new Date()
    
    switch (selectedFilter) {
      case 'upcoming':
        return eventDate > now
      case 'past':
        return eventDate <= now
      default:
        return true
    }
  })

  const onRefresh = useCallback(() => {
    refetch()
  }, [refetch])

  const handleCancelRegistration = (registration: RegistrationWithDetails) => {
    const eventDate = new Date(registration.event_date)
    const now = new Date()
    const hoursUntilEvent = (eventDate.getTime() - now.getTime()) / (1000 * 60 * 60)
    
    if (hoursUntilEvent < 24) {
      Alert.alert(
        'Cannot Cancel',
        'Registrations cannot be cancelled less than 24 hours before the event.'
      )
      return
    }

    Alert.alert(
      'Cancel Registration',
      `Are you sure you want to cancel your registration for "${registration.event_title}"?`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => cancelRegistrationMutation.mutate(registration.id),
        },
      ]
    )
  }

  const showTicket = (registration: RegistrationWithDetails) => {
    setSelectedTicket(registration)
    setShowTicketModal(true)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return '#10B981'
      case 'pending':
        return '#F59E0B'
      case 'waitlisted':
        return '#8B5CF6'
      default:
        return '#6B7280'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'checkmark-circle'
      case 'pending':
        return 'time'
      case 'waitlisted':
        return 'hourglass'
      default:
        return 'help-circle'
    }
  }

  const renderRegistrationCard = ({ item: registration }: { item: RegistrationWithDetails }) => {
    const eventDate = new Date(registration.event_date)
    const now = new Date()
    const isUpcoming = eventDate > now
    const statusColor = getStatusColor(registration.status)
    const statusIcon = getStatusIcon(registration.status)

    return (
      <View style={styles.registrationCard}>
        <View style={styles.cardHeader}>
          <View style={styles.eventInfo}>
            <Text style={styles.eventTitle} numberOfLines={2}>
              {registration.event_title}
            </Text>
            <Text style={styles.eventDate}>
              {format(eventDate, 'EEEE, MMMM d, yyyy')}
            </Text>
            <Text style={styles.eventTime}>
              {format(eventDate, 'h:mm a')}
            </Text>
          </View>
          
          <View style={styles.statusContainer}>
            <Ionicons name={statusIcon} size={20} color={statusColor} />
            <Text style={[styles.statusText, { color: statusColor }]}>
              {registration.status.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.registrationInfo}>
          <Text style={styles.registrationId}>
            Registration ID: {registration.id}
          </Text>
          <Text style={styles.registrationDate}>
            Registered on {format(new Date(registration.registration_date), 'MMM d, yyyy')}
          </Text>
        </View>

        {registration.notes && (
          <View style={styles.notesContainer}>
            <Text style={styles.notesLabel}>Notes:</Text>
            <Text style={styles.notesText}>{registration.notes}</Text>
          </View>
        )}

        <View style={styles.cardActions}>
          {registration.status === 'confirmed' && (
            <TouchableOpacity
              style={styles.ticketButton}
              onPress={() => showTicket(registration)}
            >
              <LinearGradient
                colors={['#667eea', '#764ba2']}
                style={styles.buttonGradient}
              >
                <Ionicons name="qr-code" size={16} color="#fff" />
                <Text style={styles.buttonText}>View Ticket</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
          
          {isUpcoming && (
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => handleCancelRegistration(registration)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    )
  }

  const renderFilterChip = (filter: 'all' | 'upcoming' | 'past', label: string) => (
    <TouchableOpacity
      key={filter}
      style={[
        styles.filterChip,
        selectedFilter === filter && styles.filterChipActive,
      ]}
      onPress={() => setSelectedFilter(filter)}
    >
      <Text style={[
        styles.filterChipText,
        selectedFilter === filter && styles.filterChipTextActive,
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  )

  const generateQRData = (registration: RegistrationWithDetails) => {
    return JSON.stringify({
      registrationId: registration.id,
      eventId: registration.event_id,
      userId: registration.user_id,
      eventTitle: registration.event_title,
      userName: registration.user_name,
      status: registration.status,
      timestamp: new Date().toISOString(),
    })
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.errorTitle}>Unable to load registrations</Text>
          <Text style={styles.errorText}>Please check your connection and try again</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Events</Text>
        <Text style={styles.headerSubtitle}>Your registered events and tickets</Text>
      </View>

      {/* Filter Chips */}
      <View style={styles.filtersContainer}>
        <View style={styles.filtersRow}>
          {renderFilterChip('upcoming', 'Upcoming')}
          {renderFilterChip('past', 'Past')}
          {renderFilterChip('all', 'All')}
        </View>
      </View>

      {/* Registrations List */}
      <FlatList
        data={filteredRegistrations}
        renderItem={renderRegistrationCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={64} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>No events found</Text>
            <Text style={styles.emptyText}>
              {selectedFilter === 'upcoming'
                ? 'You have no upcoming events. Browse events to register!'
                : selectedFilter === 'past'
                ? 'No past events to show'
                : 'You haven\'t registered for any events yet'
              }
            </Text>
          </View>
        }
      />

      {/* Ticket Modal */}
      <Modal
        visible={showTicketModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowTicketModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Event Ticket</Text>
            <TouchableOpacity onPress={() => setShowTicketModal(false)}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {selectedTicket && (
            <View style={styles.ticketContainer}>
              <LinearGradient
                colors={['#667eea', '#764ba2']}
                style={styles.ticketGradient}
              >
                {/* Ticket Header */}
                <View style={styles.ticketHeader}>
                  <Text style={styles.ticketEventTitle}>
                    {selectedTicket.event_title}
                  </Text>
                  <Text style={styles.ticketDate}>
                    {format(new Date(selectedTicket.event_date), 'EEEE, MMMM d, yyyy')}
                  </Text>
                  <Text style={styles.ticketTime}>
                    {format(new Date(selectedTicket.event_date), 'h:mm a')}
                  </Text>
                </View>

                {/* Ticket Code */}
                <View style={styles.qrContainer}>
                  <View style={styles.qrBackground}>
                    <Text style={styles.ticketCodeTitle}>TICKET CODE</Text>
                    <Text style={styles.ticketCode}>
                      {selectedTicket.id.toString().padStart(8, '0')}
                    </Text>
                    <Text style={styles.ticketNote}>
                      Show this code at event entrance
                    </Text>
                  </View>
                </View>

                {/* Ticket Info */}
                <View style={styles.ticketInfo}>
                  <View style={styles.ticketRow}>
                    <Text style={styles.ticketLabel}>Name</Text>
                    <Text style={styles.ticketValue}>{selectedTicket.user_name}</Text>
                  </View>
                  
                  <View style={styles.ticketRow}>
                    <Text style={styles.ticketLabel}>Registration ID</Text>
                    <Text style={styles.ticketValue}>#{selectedTicket.id}</Text>
                  </View>
                  
                  <View style={styles.ticketRow}>
                    <Text style={styles.ticketLabel}>Status</Text>
                    <Text style={styles.ticketValue}>
                      {selectedTicket.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                {/* Instructions */}
                <View style={styles.instructionsContainer}>
                  <Text style={styles.instructionsTitle}>Instructions</Text>
                  <Text style={styles.instructionsText}>
                    • Present this QR code at the event entrance
                  </Text>
                  <Text style={styles.instructionsText}>
                    • Arrive 15 minutes before the event starts
                  </Text>
                  <Text style={styles.instructionsText}>
                    • Make sure your phone screen is bright and clean
                  </Text>
                </View>
              </LinearGradient>
            </View>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  filtersContainer: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filtersRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
  },
  filterChip: {
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterChipActive: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  listContainer: {
    padding: 20,
  },
  registrationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  eventInfo: {
    flex: 1,
    marginRight: 12,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  eventDate: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  eventTime: {
    fontSize: 14,
    color: '#6B7280',
  },
  statusContainer: {
    alignItems: 'center',
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 2,
  },
  registrationInfo: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  registrationId: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 2,
  },
  registrationDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  notesContainer: {
    marginBottom: 12,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
    color: '#6B7280',
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketButton: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
    marginRight: 8,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 6,
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 32,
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
  retryButton: {
    backgroundColor: '#667eea',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  ticketContainer: {
    flex: 1,
    padding: 20,
  },
  ticketGradient: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  ticketHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  ticketEventTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  ticketDate: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 4,
  },
  ticketTime: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  qrContainer: {
    marginBottom: 32,
  },
  qrBackground: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
  },
  ticketCodeTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#6B7280',
    marginBottom: 12,
    letterSpacing: 1,
  },
  ticketCode: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F2937',
    fontFamily: 'monospace',
    marginBottom: 12,
    letterSpacing: 2,
  },
  ticketNote: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  ticketInfo: {
    width: '100%',
    marginBottom: 24,
  },
  ticketRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
  },
  ticketLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  ticketValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  instructionsContainer: {
    width: '100%',
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  instructionsText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
})