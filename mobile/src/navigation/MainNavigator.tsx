import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Ionicons } from '@expo/vector-icons'
import { MainTabParamList } from '../types'
import HomeScreen from '../screens/home/HomeScreen'
import EventsNavigator from './EventsNavigator'
import RegistrationsNavigator from './RegistrationsNavigator'
import ProfileScreen from '../screens/profile/ProfileScreen'

const Tab = createBottomTabNavigator<MainTabParamList>()

export default function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline'
          } else if (route.name === 'Events') {
            iconName = focused ? 'calendar' : 'calendar-outline'
          } else if (route.name === 'Registrations') {
            iconName = focused ? 'list' : 'list-outline'
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline'
          } else {
            iconName = 'ellipse'
          }

          return <Ionicons name={iconName} size={size} color={color} />
        },
        tabBarActiveTintColor: '#3B82F6',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Events" component={EventsNavigator} />
      <Tab.Screen name="Registrations" component={RegistrationsNavigator} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  )
}