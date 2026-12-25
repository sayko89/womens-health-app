// src/navigation/AppNavigator.js

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import HomeScreen from '../screens/HomeScreen';
import EducationScreen from '../screens/EducationScreen';
import ExerciseScreen from '../screens/ExerciseScreen';
import UploadScreen from '../screens/UploadScreen';
import TimerScreen from '../screens/TimerScreen';
import ProfileScreen from '../screens/ProfileScreen';
import CycleScreen from '../screens/CycleScreen';
import TriageScreen from '../screens/TriageScreen';
import { useI18n } from '../i18n';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabIcon({ icon, focused }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: focused ? 24 : 20, opacity: focused ? 1 : 0.5 }}>{icon}</Text>
    </View>
  );
}

function MainTabs() {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingBottom: 8 + insets.bottom,
          paddingTop: 6,
          height: 68 + insets.bottom,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textLight,
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: t('Ana Sayfa'),
          tabBarIcon: ({ focused }) => <TabIcon icon="🏠" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Education"
        component={EducationScreen}
        options={{
          title: t('Eğitim'),
          tabBarIcon: ({ focused }) => <TabIcon icon="📚" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Exercise"
        component={ExerciseScreen}
        options={{
          title: t('Egzersiz'),
          tabBarIcon: ({ focused }) => <TabIcon icon="🏃‍♀️" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Upload"
        component={UploadScreen}
        options={{
          title: t('Test Yükle'),
          tabBarIcon: ({ focused }) => <TabIcon icon="🧪" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Timer"
        component={TimerScreen}
        options={{
          title: t('Hatırlatıcı'),
          tabBarIcon: ({ focused }) => <TabIcon icon="⏱️" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { t } = useI18n();
  return (
    <NavigationContainer documentTitle={{ formatter: (options) => `${options?.title ?? t('Ana Sayfa')} · Women's Health App` }}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" component={MainTabs} options={{ title: t('Ana Sayfa') }} />
        <Stack.Screen
          name="Cycle"
          component={CycleScreen}
          options={{
            headerShown: true,
            title: t('Döngü Takibi'),
            headerTintColor: colors.primary,
            headerStyle: { backgroundColor: colors.background },
          }}
        />
        <Stack.Screen
          name="Triage"
          component={TriageScreen}
          options={{
            headerShown: true,
            title: t('Hangi Bölüm?'),
            headerTintColor: colors.primary,
            headerStyle: { backgroundColor: colors.background },
          }}
        />
        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            headerShown: true,
            title: t('Profil'),
            headerTintColor: colors.primary,
            headerStyle: { backgroundColor: colors.background },
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
