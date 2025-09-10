import React from 'react'
import { createStackNavigator } from '@react-navigation/stack'
import EventsListScreen from '../screens/events/EventsListScreen'
import EventDetailsScreen from '../screens/events/EventDetailsScreen'
import { EventsStackParamList } from '../types'

const Stack = createStackNavigator<EventsStackParamList>()

export default function EventsNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen 
        name="EventsList" 
        component={EventsListScreen}
      />
      <Stack.Screen 
        name="EventDetails" 
        component={EventDetailsScreen}
      />
    </Stack.Navigator>
  )
}