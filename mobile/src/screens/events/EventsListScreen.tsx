import React, { useState, useCallback } from 'react'
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  TextInput,
  Image,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { EventsStackParamList, Event, EventType } from '../../types'
import { StackNavigationProp } from '@react-navigation/stack'
import { apiGet } from '../../services/api'

interface Props {
  navigation: StackNavigationProp<EventsStackParamList, 'EventsList'>
}

const eventTypeColors: Record<EventType, string[]> = {
  workshop: ['#10B981', '#059669'],
  seminar: ['#3B82F6', '#2563EB'],
  hackathon: ['#8B5CF6', '#7C3AED'],
  tech_talk: ['#F59E0B', '#D97706'],
  festival: ['#EC4899', '#DB2777'],
  sports: ['#EF4444', '#DC2626'],
  cultural: ['#F59E0B', '#D97706'],
  other: ['#6B7280', '#4B5563'],
}

const eventTypeEmoji: Record<EventType, string> = {
  workshop: '🛠️',
  seminar: '📚',
  hackathon: '💻',
  tech_talk: '🗣️',
  festival: '🎉',
  sports: '⚽',
  cultural: '🎭',
  other: '📅',
}

export default function EventsListScreen({ navigation }: Props) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFilter, setSelectedFilter] = useState<EventType | 'all'>('all')

  const {
    data: events = [],
    isLoading,
    refetch,
    error,
  } = useQuery({
    queryKey: ['events'],
    queryFn: () => apiGet<Event[]>('/events/'),
  })

  const filteredEvents = events.filter((event) => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.venue.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesFilter = selectedFilter === 'all' || event.event_type === selectedFilter
    
    // Only show published events
    const isPublished = event.status === 'published'
    
    return matchesSearch && matchesFilter && isPublished
  })

  const onRefresh = useCallback(() => {
    refetch()
  }, [refetch])

  const renderEventCard = ({ item: event }: { item: Event }) => {
    const eventColors = eventTypeColors[event.event_type]
    const eventEmoji = eventTypeEmoji[event.event_type]
    const isUpcoming = new Date(event.start_datetime) > new Date()
    const registrationFull = event.max_participants && event.registered_count >= event.max_participants

    return (
      <TouchableOpacity
        style={styles.eventCard}
        onPress={() => navigation.navigate('EventDetails', { eventId: event.id })}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={eventColors}
          style={styles.eventCardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Event Image or Placeholder */}
          <View style={styles.eventImageContainer}>
            {event.image_url ? (
              <Image source={{ uri: event.image_url }} style={styles.eventImage} />
            ) : (
              <View style={styles.eventImagePlaceholder}>
                <Text style={styles.eventEmoji}>{eventEmoji}</Text>
              </View>
            )}
            
            {/* Event Type Badge */}
            <View style={styles.eventTypeBadge}>
              <Text style={styles.eventTypeText}>
                {event.event_type.replace('_', ' ').toUpperCase()}
              </Text>
            </View>

            {/* Registration Status Badge */}
            {registrationFull && (
              <View style={styles.fullBadge}>
                <Text style={styles.fullBadgeText}>FULL</Text>
              </View>
            )}
          </View>

          {/* Event Details */}
          <View style={styles.eventDetails}>
            <Text style={styles.eventTitle} numberOfLines={2}>
              {event.title}
            </Text>
            
            <Text style={styles.eventDescription} numberOfLines={2}>
              {event.description || 'No description available'}
            </Text>

            {/* Event Info */}
            <View style={styles.eventInfo}>
              <View style={styles.infoRow}>
                <Ionicons name="calendar-outline" size={16} color="rgba(255,255,255,0.8)" />
                <Text style={styles.infoText}>
                  {format(new Date(event.start_datetime), 'MMM d, yyyy')}
                </Text>
              </View>
              
              <View style={styles.infoRow}>
                <Ionicons name="time-outline" size={16} color="rgba(255,255,255,0.8)" />
                <Text style={styles.infoText}>
                  {format(new Date(event.start_datetime), 'h:mm a')}
                </Text>
              </View>
              
              <View style={styles.infoRow}>
                <Ionicons name="location-outline" size={16} color="rgba(255,255,255,0.8)" />
                <Text style={styles.infoText} numberOfLines={1}>
                  {event.venue}
                </Text>
              </View>
            </View>

            {/* Registration Info */}
            <View style={styles.registrationInfo}>
              <View style={styles.registrationStats}>
                <Ionicons name="people-outline" size={16} color="rgba(255,255,255,0.8)" />
                <Text style={styles.registrationText}>
                  {event.registered_count}
                  {event.max_participants && ` / ${event.max_participants}`} registered
                </Text>
              </View>
              
              {event.is_free ? (
                <View style={styles.freeBadge}>
                  <Text style={styles.freeBadgeText}>FREE</Text>
                </View>
              ) : (
                <Text style={styles.priceText}>₹{event.registration_fee}</Text>
              )}
            </View>

            {/* Status Indicators */}
            <View style={styles.statusRow}>
              {!isUpcoming && (
                <View style={styles.pastEventBadge}>
                  <Text style={styles.pastEventText}>PAST EVENT</Text>
                </View>
              )}
              
              {isUpcoming && !event.is_registration_open && (
                <View style={styles.closedBadge}>
                  <Text style={styles.closedBadgeText}>REGISTRATION CLOSED</Text>
                </View>
              )}
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    )
  }

  const renderFilterChip = (type: EventType | 'all', label: string, emoji?: string) => (
    <TouchableOpacity
      key={type}
      style={[
        styles.filterChip,
        selectedFilter === type && styles.filterChipActive,
      ]}
      onPress={() => setSelectedFilter(type)}
    >
      <Text style={[
        styles.filterChipText,
        selectedFilter === type && styles.filterChipTextActive,
      ]}>
        {emoji && `${emoji} `}{label}
      </Text>
    </TouchableOpacity>
  )

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.errorTitle}>Unable to load events</Text>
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
        <Text style={styles.headerTitle}>Campus Events</Text>
        <Text style={styles.headerSubtitle}>Discover amazing events around campus</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search events..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter Chips */}
      <View style={styles.filtersContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[
            { type: 'all' as const, label: 'All Events', emoji: '📅' },
            { type: 'workshop' as const, label: 'Workshops', emoji: '🛠️' },
            { type: 'seminar' as const, label: 'Seminars', emoji: '📚' },
            { type: 'hackathon' as const, label: 'Hackathons', emoji: '💻' },
            { type: 'tech_talk' as const, label: 'Tech Talks', emoji: '🗣️' },
            { type: 'festival' as const, label: 'Festivals', emoji: '🎉' },
            { type: 'sports' as const, label: 'Sports', emoji: '⚽' },
            { type: 'cultural' as const, label: 'Cultural', emoji: '🎭' },
          ]}
          renderItem={({ item }) => renderFilterChip(item.type, item.label, item.emoji)}
          keyExtractor={(item) => item.type}
          contentContainerStyle={styles.filtersContent}
        />
      </View>

      {/* Events List */}
      <FlatList
        data={filteredEvents}
        renderItem={renderEventCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.eventsContainer}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={64} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>No events found</Text>
            <Text style={styles.emptyText}>
              {searchQuery || selectedFilter !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Check back later for new events'
              }
            </Text>
          </View>
        }
      />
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
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#1F2937',
  },
  filtersContainer: {
    backgroundColor: '#fff',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filtersContent: {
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
  eventsContainer: {
    padding: 20,
  },
  eventCard: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  eventCardGradient: {
    padding: 16,
  },
  eventImageContainer: {
    height: 120,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 12,
  },
  eventImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  eventImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventEmoji: {
    fontSize: 32,
  },
  eventTypeBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  eventTypeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  fullBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  fullBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  eventDetails: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  eventDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 12,
    lineHeight: 20,
  },
  eventInfo: {
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginLeft: 8,
    flex: 1,
  },
  registrationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  registrationStats: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  registrationText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginLeft: 6,
  },
  freeBadge: {
    backgroundColor: '#10B981',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  freeBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  priceText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pastEventBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  pastEventText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  closedBadge: {
    backgroundColor: '#EF4444',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  closedBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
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
})