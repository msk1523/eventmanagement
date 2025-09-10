import React from 'react'
import { createStackNavigator } from '@react-navigation/stack'
import MyEventsScreen from '../screens/registrations/MyEventsScreen'
import { RegistrationsStackParamList } from '../types'

const Stack = createStackNavigator<RegistrationsStackParamList>()

export default function RegistrationsNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen 
        name="RegistrationsList" 
        component={MyEventsScreen}
      />
    </Stack.Navigator>
  )
}