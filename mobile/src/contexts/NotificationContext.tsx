import React, { createContext, useContext, useEffect, useRef } from 'react'
import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'
import Constants from 'expo-constants'

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

interface NotificationContextType {
  registerForPushNotifications: () => Promise<string | undefined>
  scheduleEventReminder: (eventTitle: string, eventTime: Date) => Promise<void>
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const notificationListener = useRef<Notifications.Subscription>()
  const responseListener = useRef<Notifications.Subscription>()

  useEffect(() => {
    // Request permissions and register for notifications
    registerForPushNotifications()

    // This listener is fired whenever a notification is received while the app is foregrounded
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification)
    })

    // This listener is fired whenever a user taps on or interacts with a notification
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification response:', response)
    })

    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current)
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current)
      }
    }
  }, [])

  const registerForPushNotifications = async (): Promise<string | undefined> => {
    let token
    
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      })
    }

    if (Constants.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync()
      let finalStatus = existingStatus
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync()
        finalStatus = status
      }
      
      if (finalStatus !== 'granted') {
        alert('Failed to get push token for push notification!')
        return
      }
      
      token = (await Notifications.getExpoPushTokenAsync()).data
    } else {
      alert('Must use physical device for Push Notifications')
    }

    return token
  }

  const scheduleEventReminder = async (eventTitle: string, eventTime: Date) => {
    // Schedule notification 1 hour before event
    const reminderTime = new Date(eventTime.getTime() - 60 * 60 * 1000)
    
    if (reminderTime > new Date()) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Event Reminder',
          body: `Don't forget: ${eventTitle} starts in 1 hour!`,
          sound: 'default',
        },
        trigger: reminderTime,
      })
    }

    // Schedule notification 15 minutes before event
    const finalReminderTime = new Date(eventTime.getTime() - 15 * 60 * 1000)
    
    if (finalReminderTime > new Date()) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Event Starting Soon',
          body: `${eventTitle} starts in 15 minutes!`,
          sound: 'default',
        },
        trigger: finalReminderTime,
      })
    }
  }

  const value: NotificationContextType = {
    registerForPushNotifications,
    scheduleEventReminder,
  }

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => {
  const context = useContext(NotificationContext)
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}