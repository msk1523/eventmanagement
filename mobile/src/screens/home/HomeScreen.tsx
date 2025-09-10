import React from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { MainTabParamList, Event, RegistrationWithDetails } from '../../types'
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs'
import { apiGet } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'

interface Props {
  navigation: BottomTabNavigationProp<MainTabParamList, 'Home'>
}

export default function HomeScreen({ navigation }: Props) {
  const { user } = useAuth()

  const {
    data: upcomingEvents = [],
    isLoading: eventsLoading,
    refetch: refetchEvents,
  } = useQuery({
    queryKey: ['upcomingEvents'],
    queryFn: () => apiGet<Event[]>('/events/'),
    select: (data) => 
      data
        .filter(event => 
          event.status === 'published' && 
          new Date(event.start_datetime) > new Date()
        )
        .sort((a, b) => new Date(a.start_datetime).getTime() - new Date(b.start_datetime).getTime())
        .slice(0, 3), // Show only 3 upcoming events
  })

  const {
    data: myRegistrations = [],
    isLoading: registrationsLoading,
    refetch: refetchRegistrations,
  } = useQuery({
    queryKey: ['recentRegistrations'],
    queryFn: () => apiGet<RegistrationWithDetails[]>('/registrations/my-registrations'),
    select: (data) =>
      data
        .filter(reg => 
          reg.status !== 'cancelled' && 
          new Date(reg.event_date) > new Date()
        )
        .sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime())
        .slice(0, 3), // Show only 3 upcoming registrations
  })

  const isLoading = eventsLoading || registrationsLoading

  const onRefresh = () => {
    refetchEvents()
    refetchRegistrations()
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 17) return 'Good Afternoon'
    return 'Good Evening'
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

  const getEventTypeEmoji = (eventType: string) => {
    const emojis: Record<string, string> = {
      workshop: '🛠️',
      seminar: '📚',
      hackathon: '💻',
      tech_talk: '🗣️',
      festival: '🎉',
      sports: '⚽',
      cultural: '🎭',
      other: '📅',
    }
    return emojis[eventType] || emojis.other
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <LinearGradient colors={['#667eea', '#764ba2']} style={styles.header}>
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>{getGreeting()}!</Text>
              <Text style={styles.userName}>{user?.full_name}</Text>
            </View>
            <TouchableOpacity
              style={styles.notificationButton}
              onPress={() => {/* TODO: Implement notifications */}}
            >
              <Ionicons name="notifications-outline" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Ionicons name="calendar" size={24} color="#667eea" />
            </View>
            <Text style={styles.statNumber}>{myRegistrations.length}</Text>
            <Text style={styles.statLabel}>Upcoming Events</Text>
          </View>
          
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Ionicons name="ticket" size={24} color="#10B981" />
            </View>
            <Text style={styles.statNumber}>
              {myRegistrations.filter(reg => reg.status === 'confirmed').length}
            </Text>
            <Text style={styles.statLabel}>Confirmed</Text>
          </View>
          
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Ionicons name="time" size={24} color="#F59E0B" />
            </View>
            <Text style={styles.statNumber}>
              {myRegistrations.filter(reg => reg.status === 'pending').length}
            </Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>

        {/* My Upcoming Events */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Upcoming Events</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Registrations')}
            >
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          
          {myRegistrations.length > 0 ? (
            <View>
              {myRegistrations.map((registration) => (
                <TouchableOpacity
                  key={registration.id}
                  style={styles.registrationCard}
                  onPress={() => navigation.navigate('Registrations')}
                >
                  <View style={styles.registrationCardContent}>
                    <View style={styles.registrationInfo}>
                      <Text style={styles.registrationTitle} numberOfLines={1}>
                        {registration.event_title}
                      </Text>
                      <Text style={styles.registrationDate}>
                        {format(new Date(registration.event_date), 'MMM d, yyyy • h:mm a')}
                      </Text>
                      <View style={styles.registrationStatus}>
                        <View
                          style={[
                            styles.statusDot,
                            {
                              backgroundColor:
                                registration.status === 'confirmed'
                                  ? '#10B981'
                                  : registration.status === 'pending'
                                  ? '#F59E0B'
                                  : '#8B5CF6',
                            },
                          ]}
                        />
                        <Text style={styles.statusText}>
                          {registration.status.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyStateTitle}>No upcoming events</Text>
              <Text style={styles.emptyStateText}>
                Browse events to register for exciting campus activities!
              </Text>
              <TouchableOpacity
                style={styles.browseButton}
                onPress={() => navigation.navigate('Events')}
              >
                <Text style={styles.browseButtonText}>Browse Events</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Discover Events */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Discover Events</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Events')}
            >
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          
          {upcomingEvents.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.eventsScrollContainer}
            >
              {upcomingEvents.map((event) => (
                <TouchableOpacity
                  key={event.id}
                  style={styles.eventCard}
                  onPress={() => navigation.navigate('Events')}
                >
                  <LinearGradient
                    colors={getEventTypeColor(event.event_type)}
                    style={styles.eventCardGradient}
                  >
                    <View style={styles.eventTypeContainer}>
                      <Text style={styles.eventTypeEmoji}>
                        {getEventTypeEmoji(event.event_type)}
                      </Text>
                      <Text style={styles.eventTypeBadge}>
                        {event.event_type.replace('_', ' ').toUpperCase()}
                      </Text>
                    </View>
                    
                    <Text style={styles.eventTitle} numberOfLines={2}>
                      {event.title}
                    </Text>
                    
                    <View style={styles.eventDetails}>
                      <View style={styles.eventDetailRow}>
                        <Ionicons name="calendar-outline" size={14} color="rgba(255,255,255,0.8)" />
                        <Text style={styles.eventDetailText}>
                          {format(new Date(event.start_datetime), 'MMM d')}
                        </Text>
                      </View>
                      
                      <View style={styles.eventDetailRow}>
                        <Ionicons name="location-outline" size={14} color="rgba(255,255,255,0.8)" />
                        <Text style={styles.eventDetailText} numberOfLines={1}>
                          {event.venue}
                        </Text>
                      </View>
                      
                      {event.is_free ? (
                        <View style={styles.freeTag}>
                          <Text style={styles.freeTagText}>FREE</Text>
                        </View>
                      ) : (
                        <Text style={styles.eventPrice}>₹{event.registration_fee}</Text>
                      )}
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="search-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyStateTitle}>No events available</Text>
              <Text style={styles.emptyStateText}>
                Check back later for new events!
              </Text>
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => navigation.navigate('Events')}
            >
              <View style={styles.quickActionIcon}>
                <Ionicons name="search" size={24} color="#667eea" />
              </View>
              <Text style={styles.quickActionTitle}>Browse Events</Text>
              <Text style={styles.quickActionDescription}>
                Find exciting events to join
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => navigation.navigate('Registrations')}
            >
              <View style={styles.quickActionIcon}>
                <Ionicons name="ticket" size={24} color="#10B981" />
              </View>
              <Text style={styles.quickActionTitle}>My Tickets</Text>
              <Text style={styles.quickActionDescription}>
                View your event tickets
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => navigation.navigate('Profile')}
            >
              <View style={styles.quickActionIcon}>
                <Ionicons name="person" size={24} color="#F59E0B" />
              </View>
              <Text style={styles.quickActionTitle}>Profile</Text>
              <Text style={styles.quickActionDescription}>
                Manage your account
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => {/* TODO: Implement help/support */}}
            >
              <View style={styles.quickActionIcon}>
                <Ionicons name="help-circle" size={24} color="#8B5CF6" />
              </View>
              <Text style={styles.quickActionTitle}>Help</Text>
              <Text style={styles.quickActionDescription}>
                Get support and FAQs
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 4,
  },
  notificationButton: {
    padding: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#fff',
    marginTop: -20,
    marginHorizontal: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  section: {
    marginTop: 32,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  seeAllText: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '500',
  },
  registrationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  registrationCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  registrationInfo: {
    flex: 1,
  },
  registrationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  registrationDate: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  registrationStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginTop: 12,
    marginBottom: 4,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
  },
  browseButton: {
    backgroundColor: '#667eea',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  browseButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  eventsScrollContainer: {
    paddingRight: 20,
  },
  eventCard: {
    width: 200,
    marginRight: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  eventCardGradient: {
    padding: 16,
    height: 180,
    justifyContent: 'space-between',
  },
  eventTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventTypeEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  eventTypeBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginVertical: 8,
  },
  eventDetails: {
    gap: 4,
  },
  eventDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventDetailText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginLeft: 4,
    flex: 1,
  },
  freeTag: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 4,
  },
  freeTagText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  eventPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 4,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  quickActionDescription: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
})